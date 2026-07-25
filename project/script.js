let events = JSON.parse(localStorage.getItem("events")) || [];
let statusChartInstance = null;
let typeChartInstance = null;

// Format tiền tệ VND
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
};

// Format ngày giờ đẹp
const formatDateTime = (dateString) => {
    if(!dateString) return "";
    const d = new Date(dateString);
    return d.toLocaleString('vi-VN', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'});
};

// Lấy class màu cho Badge
const getTypeBadge = (type) => {
    if(type === 'Ăn uống') return 'badge-type-food';
    if(type === 'Ngắm cảnh') return 'badge-type-sight';
    if(type === 'Bonding') return 'badge-type-bond';
    return 'badge-type-other';
};

const getStatusBadge = (status) => {
    if(status === 'Đang diễn ra') return 'badge-status-ongoing';
    if(status === 'Đã xong') return 'badge-status-done';
    return 'badge-status-upcoming';
};

// Sidebar Navigation
document.querySelectorAll(".sidebar li").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".sidebar li").forEach(li => li.classList.remove("active"));
    item.classList.add("active");
    const target = item.getAttribute('data-target');
    ["overview", "itinerary", "expenses"].forEach(id => {
        document.getElementById(id).style.display = (id === target) ? "block" : "none";
    });
  });
});

// Modal logic
const modal = document.getElementById("modal");
const form = document.getElementById("eventForm");
document.getElementById("openModal").onclick = () => { 
    resetForm(); 
    document.getElementById("modalTitle").innerText = "Thêm sự kiện mới";
    modal.style.display="block"; 
};
document.getElementById("closeModal").onclick = () => modal.style.display="none";
window.onclick = (e) => { if (e.target==modal) modal.style.display="none"; };

// Render Lịch trình
function renderEvents() {
  const list = document.getElementById("eventList");
  list.innerHTML = "";
  
  // Sắp xếp sự kiện theo thời gian bắt đầu
  events.sort((a,b) => new Date(a.startTime) - new Date(b.startTime));

  events.forEach((event, index) => {
    const isOngoing = event.status === "Đang diễn ra";
    const div = document.createElement("div");
    div.className = "event-item " + (isOngoing ? "ongoing-border" : "");
    div.innerHTML = `
      <div class="event-actions">
        <span onclick="editEvent(${index})" title="Chỉnh sửa"><i class="fa-solid fa-pen-to-square"></i></span>
        <span onclick="deleteEvent(${index})" title="Xóa"><i class="fa-solid fa-trash-can"></i></span>
      </div>
      <div class="event-header">
        <span class="badge ${getTypeBadge(event.type)}">${event.type}</span>
        <span class="badge ${getStatusBadge(event.status)}">${event.status}</span>
      </div>
      <div class="event-title">${event.title}</div>
      <div class="event-meta"><i class="fa-regular fa-clock"></i> ${formatDateTime(event.startTime)} - ${formatDateTime(event.endTime)}</div>
      ${event.location ? `<div class="event-meta"><i class="fa-solid fa-location-dot"></i> ${event.location}</div>` : ''}
      ${event.description ? `<div class="event-desc">${event.description}</div>` : ''}
    `;
    list.appendChild(div);
  });
  updateStatistics();
  saveData();
}

// Thêm / chỉnh sửa
form.addEventListener("submit", function(e) {
  e.preventDefault();
  const title = document.getElementById("title").value;
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;
  const location = document.getElementById("location").value;
  const type = document.getElementById("type").value;
  const description = document.getElementById("description").value;
  const cost = document.getElementById("cost").value;

  if (new Date(endTime) <= new Date(startTime)) { 
      alert("Giờ kết thúc phải sau giờ bắt đầu!"); return; 
  }

  const editIndex = form.dataset.editIndex;
  if (editIndex !== undefined && editIndex !== "") {
    events[editIndex] = { ...events[editIndex], title, startTime, endTime, location, type, description, cost };
  } else {
    events.push({ title, description, startTime, endTime, location, type, cost, status: "Sắp tới" });
  }

  updateStatusRealtime();
  modal.style.display = "none";
});

function resetForm() {
  form.reset();
  form.dataset.editIndex = "";
}

function deleteEvent(index) { 
    if(confirm("Bạn có chắc chắn muốn xóa sự kiện này?")) {
        events.splice(index, 1); 
        renderEvents(); 
    }
}

function editEvent(index) {
  const ev = events[index];
  document.getElementById("modalTitle").innerText = "Chỉnh sửa sự kiện";
  document.getElementById("title").value = ev.title;
  document.getElementById("startTime").value = ev.startTime;
  document.getElementById("endTime").value = ev.endTime;
  document.getElementById("location").value = ev.location;
  document.getElementById("type").value = ev.type;
  document.getElementById("description").value = ev.description;
  document.getElementById("cost").value = ev.cost || "";
  form.dataset.editIndex = index;
  modal.style.display = "block";
}

// Cập nhật trạng thái
function updateStatusRealtime() {
  const now = new Date();
  events.forEach(ev => {
    const start = new Date(ev.startTime);
    const end = new Date(ev.endTime);
    if (now >= start && now < end) ev.status = "Đang diễn ra";
    else if (now >= end) ev.status = "Đã xong";
    else ev.status = "Sắp tới";
  });
  renderEvents();
}

// Render Dashboard, Biểu đồ & Chi phí
function updateStatistics() {
  let totalCost = 0;
  let ongoingCount = 0;
  
  const byStatus = { "Sắp tới": 0, "Đang diễn ra": 0, "Đã xong": 0 };
  const byType = {};
  
  let ongoingHtml = "";
  let expenseHtml = "";

  events.forEach(ev => {
    totalCost += Number(ev.cost) || 0;
    
    // Gom dữ liệu cho biểu đồ
    byStatus[ev.status] = (byStatus[ev.status] || 0) + 1;
    byType[ev.type] = (byType[ev.type] || 0) + 1;
    
    // Xử lý sự kiện đang diễn ra
    if(ev.status === "Đang diễn ra") {
        ongoingCount++;
        const formatTimeOnly = (d) => new Date(d).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'});
        ongoingHtml += `
            <div class="ongoing-item">
                <div class="ongoing-info">
                    <span class="title">${ev.title}</span>
                    <span class="location">${ev.location || "Chưa xác định địa điểm"}</span>
                </div>
                <div class="ongoing-time">${formatTimeOnly(ev.startTime)} - ${formatTimeOnly(ev.endTime)}</div>
            </div>
        `;
    }

    // Xử lý danh sách chi phí
    if(ev.cost && ev.cost > 0) {
        expenseHtml += `
            <div class="expense-item">
                <div class="expense-info">
                    <div class="exp-title">${ev.title}</div>
                    <div class="exp-date">${formatDateTime(ev.startTime)}</div>
                </div>
                <div class="expense-amount">${formatCurrency(ev.cost)}</div>
            </div>
        `;
    }
  });

  // Render Dashboard Cards
  const dashContainer = document.getElementById("dashboardCards");
  dashContainer.innerHTML = `
    <div class="dash-card">
        <div class="dash-icon" style="background:#e8f0fe; color:#1a73e8;"><i class="fa-regular fa-calendar"></i></div>
        <div class="dash-info">
            <span class="dash-title">Tổng sự kiện</span>
            <span class="dash-value">${events.length}</span>
        </div>
    </div>
    <div class="dash-card">
        <div class="dash-icon" style="background:#fff4e5; color:#f2994a;"><i class="fa-solid fa-money-bill-wave"></i></div>
        <div class="dash-info">
            <span class="dash-title">Tổng chi phí</span>
            <span class="dash-value">${formatCurrency(totalCost)}</span>
        </div>
    </div>
    <div class="dash-card active-card">
        <div class="dash-icon" style="background:rgba(255,255,255,0.2); color:#fff;"><i class="fa-regular fa-clock"></i></div>
        <div class="dash-info">
            <span class="dash-title">Đang diễn ra</span>
            <span class="dash-value">${ongoingCount} sự kiện</span>
        </div>
    </div>
  `;

  // Render phần Đang diễn ra
  document.getElementById("currentOngoing").innerHTML = ongoingHtml || "<div style='color:#707eae; padding: 10px 0;'>Không có sự kiện nào đang diễn ra.</div>";

  // Tab Chi phí
  document.getElementById("expenseTotal").innerText = formatCurrency(totalCost);
  document.getElementById("expenseDetailList").innerHTML = expenseHtml || "<div style='color:#707eae; text-align:center; padding: 20px;'>Chưa có khoản chi nào được ghi nhận.</div>";

  // Vẽ biểu đồ
  renderCharts(byStatus, byType);
}

// Hàm vẽ biểu đồ với Chart.js
function renderCharts(byStatus, byType) {
    const ctxStatus = document.getElementById('statusChart');
    const ctxType = document.getElementById('typeChart');

    if (!ctxStatus || !ctxType) return;

    if (statusChartInstance) statusChartInstance.destroy();
    if (typeChartInstance) typeChartInstance.destroy();

    // 1. Vẽ Biểu đồ Cột (Thống kê theo trạng thái)
    statusChartInstance = new Chart(ctxStatus, {
        type: 'bar',
        data: {
            labels: ['Sắp tới', 'Đang diễn ra', 'Đã xong', 'Hủy'],
            datasets: [{
                data: [byStatus['Sắp tới'], byStatus['Đang diễn ra'], byStatus['Đã xong'], byStatus['Hủy'] || 0],
                backgroundColor: '#4285F4', 
                barThickness: 30,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { stepSize: 1 } },
                x: { grid: { display: false } } 
            }
        }
    });

    // 2. Vẽ Biểu đồ Tròn (Loại hoạt động)
    const typeLabels = Object.keys(byType);
    const typeData = Object.values(byType);
    
    const typeColors = typeLabels.map(type => {
        if(type === 'Ăn uống') return '#34A853'; 
        if(type === 'Khác') return '#4285F4'; 
        if(type === 'Ngắm cảnh') return '#00BCD4'; 
        if(type === 'Bonding') return '#9C27B0'; 
        return '#BDBDBD';
    });

    typeChartInstance = new Chart(ctxType, {
        type: 'doughnut',
        data: {
            labels: typeLabels,
            datasets: [{
                data: typeData,
                backgroundColor: typeColors,
                borderWidth: 2,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%', 
            plugins: {
                legend: { 
                    position: 'bottom', 
                    labels: { usePointStyle: true, boxWidth: 8, padding: 20 } 
                }
            }
        }
    });
}

function saveData() { localStorage.setItem("events", JSON.stringify(events)); }

function updateClock() {
  const now = new Date();
  document.getElementById("clock").innerText = formatDateTime(now);
}

// Khởi động
updateStatusRealtime();
setInterval(updateStatusRealtime, 60000);
setInterval(updateClock, 1000);
updateClock();