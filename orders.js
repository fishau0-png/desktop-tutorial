// Pengelolaan peminjaman dashboard.
function renderOrders() {
  const body = document.getElementById('order-rows');
  if (!body) return;
  const search = document.getElementById('order-search').value.trim().toLocaleLowerCase('id');
  const statusFilter = document.getElementById('status-filter').value;
  const visible = orders.filter((order) =>
    (statusFilter === 'semua' || order.status === statusFilter) &&
    [order.code, order.name, order.fasilitas].some((value) => value.toLocaleLowerCase('id').includes(search))
  );
  body.replaceChildren();
  if (!visible.length) {
    const row = document.createElement('tr');
    const cell = makeCell(row, 'td', 'Tidak ada peminjaman yang cocok. Ubah kata kunci atau filter.');
    cell.colSpan = 6;
    cell.className = 'text-center text-secondary py-4';
    body.append(row);
  }
  visible.forEach((order) => {
    const row = document.createElement('tr');
    makeCell(row, 'th', order.code);
    makeCell(row, 'td', order.name);
    makeCell(row, 'td', order.fasilitas);
    makeCell(row, 'td', String(order.qty));
    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `status-badge ${badgeClass(order.status)} d-block mb-1`;
    badge.textContent = order.status;
    statusCell.append(badge);
    const statusSelect = document.createElement('select');
    statusSelect.className = 'form-select form-select-sm';
    statusSelect.dataset.code = order.code;
    statusSelect.setAttribute('aria-label', `Status peminjaman ${order.code}`);
    statuses.forEach((status) => {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      option.selected = order.status === status;
      statusSelect.append(option);
    });
    statusCell.append(statusSelect);
    row.append(statusCell);
    const actionCell = document.createElement('td');
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'btn btn-sm btn-outline-danger';
    deleteButton.textContent = 'Hapus';
    deleteButton.dataset.code = order.code;
    deleteButton.dataset.bsToggle = 'modal';
    deleteButton.dataset.bsTarget = '#deleteModal';
    deleteButton.setAttribute('aria-label', `Hapus peminjaman ${order.code}`);
    actionCell.append(deleteButton);
    row.append(actionCell);
    body.append(row);
  });
  setText('results-count', `${visible.length} dari ${orders.length} peminjaman ditampilkan`);
}

function setupDataPage() {
  const body = document.getElementById('order-rows');
  if (!body) return;
  document.getElementById('order-search').addEventListener('input', renderOrders);
  document.getElementById('status-filter').addEventListener('change', renderOrders);
  body.addEventListener('change', (event) => {
    if (!event.target.matches('select[data-code]')) return;
    const order = orders.find((item) => item.code === event.target.dataset.code);
    if (!order) return;
    order.status = event.target.value;
    persistOrders();
    renderOrders();
    showToast(`Status ${order.code} diubah menjadi ${order.status}.`);
  });

  const addForm = document.getElementById('add-form');
  const addAlert = document.getElementById('add-alert');
  document.getElementById('addModal').addEventListener('shown.bs.modal', () => document.getElementById('new-code').focus());
  addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    addAlert.hidden = true;
    const invalid = [...addForm.elements].find((field) => field.willValidate && !field.checkValidity());
    if (invalid) {
      addAlert.textContent = `Periksa kolom ${invalid.labels?.[0]?.textContent.replace('*', '').trim() || 'yang wajib diisi'}.`;
      addAlert.hidden = false;
      invalid.focus();
      return;
    }
    const form = new FormData(addForm);
    const code = String(form.get('kode')).trim().toUpperCase();
    if (orders.some((order) => order.code.toUpperCase() === code)) {
      addAlert.textContent = `Kode ${code} sudah ada. Gunakan kode lain.`;
      addAlert.hidden = false;
      document.getElementById('new-code').focus();
      return;
    }
    const facility = form.get('fasilitas');
    let conditions = {};
    try {
      conditions = JSON.parse(localStorage.getItem('labif02-fasilitas-v1')) || {};
    } catch { /* Gunakan status awal inventaris. */ }
    if (conditions[facility] === false && form.get('status') !== 'Dikembalikan') {
      addAlert.textContent = 'Fasilitas sedang dalam perawatan. Pilih fasilitas lain.';
      addAlert.hidden = false;
      return;
    }
    const capacity = {'Lab Pemrograman': 1, 'Lab Jaringan': 1, 'Ruang Diskusi': 1, 'Laptop praktikum': 12, 'Monitor eksternal': 6};
    if (Number(form.get('jumlah')) > capacity[facility]) {
      addAlert.textContent = 'Jumlah melebihi kapasitas. Maksimal ' + capacity[facility] + ' unit.';
      addAlert.hidden = false;
      return;
    }
    orders.push({ code, name: String(form.get('nama')).trim(), fasilitas: String(form.get('fasilitas')), qty: Number(form.get('jumlah')), status: String(form.get('status')) });
    persistOrders();
    document.getElementById('order-search').value = '';
    document.getElementById('status-filter').value = 'semua';
    renderOrders();
    bootstrap.Modal.getInstance(document.getElementById('addModal')).hide();
    addForm.reset();
    showToast(`Peminjaman ${code} berhasil ditambahkan.`);
  });

  let deleteCode = null;
  const deleteModal = document.getElementById('deleteModal');
  deleteModal.addEventListener('show.bs.modal', (event) => {
    // relatedTarget adalah tombol Hapus yang membuka modal.
    deleteCode = event.relatedTarget?.dataset.code ?? null;
    setText('delete-code', deleteCode || '');
  });
  document.getElementById('confirm-delete').addEventListener('click', () => {
    if (!deleteCode) return;
    orders = orders.filter((order) => order.code !== deleteCode);
    persistOrders();
    renderOrders();
    bootstrap.Modal.getInstance(deleteModal).hide();
    showToast(`Peminjaman ${deleteCode} berhasil dihapus.`);
    deleteCode = null;
  });
  renderOrders();
}

setupDataPage();
