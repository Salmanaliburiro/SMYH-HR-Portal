function getCurrentUser() {
  const raw = localStorage.getItem('smyh_user');
  if (!raw) {
    window.location.href = 'index.html';
    return null;
  }
  return JSON.parse(raw);
}

function logout() {
  localStorage.removeItem('smyh_user');
  window.location.href = 'index.html';
}

// Modern Toast Popup System
function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerText = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function renderTopbar(pageTitle) {
  const user = getCurrentUser();
  if (!user) return;
  document.getElementById('pageTitle').innerText = pageTitle;
  document.getElementById('topbarUser').innerHTML = `
    <div>
      <strong>${user.name}</strong>
      <div style="font-size:12px; color:#94a3b8;">${user.email}</div>
    </div>
    <span class="role-tag">${user.role} • ${user.department}</span>
  `;

  const privacyBox = document.getElementById('privacyBanner');
  if (privacyBox) {
    const isAuthority = ['CEO', 'CFO', 'Director', 'Manager'].includes(user.role);
    privacyBox.innerText = isAuthority
      ? `🔒 Authority Access (${user.role}): Viewing company-wide records across all 4 departments.`
      : `🛡️ Strict Privacy Active (CLO 4): You can only view your personal records (${user.name}).`;
  }
}

async function fetchPortalData() {
  const user = getCurrentUser();
  const res = await fetch(`/api/data/${user.id}`);
  return await res.json();
}

function exportTableToCSV(tableId, filename) {
  const rows = document.querySelectorAll(`#${tableId} tr`);
  let csv = [];
  rows.forEach(row => {
    const cols = row.querySelectorAll('th, td');
    let rowData = [];
    cols.forEach(col => rowData.push(`"${col.innerText.replace(/"/g, '""')}"`));
    csv.push(rowData.join(','));
  });
  const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  showToast(`Downloaded ${filename}`, 'success');
}