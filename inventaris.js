const STORAGE_KEY = 'tkj_inventaris_fayyadh_v2';
const LEGACY_STORAGE_KEY = 'tkj_inventaris_fayyadh_v1';
const JSON_PATH = 'inventaris.json?v=5';

const DEFAULT_DEVICES = [
  { id: 'INV-001', nama: 'Catalyst 2960-X 24 Port Switch', kategori: 'Switch', merk: 'Cisco', rak: 'Rak A-01', kondisi: 'Baik' },
  { id: 'INV-002', nama: 'RB4011iGS+RM Gigabit Router', kategori: 'Router', merk: 'MikroTik', rak: 'Rak A-02', kondisi: 'Baik' },
  { id: 'INV-003', nama: 'ISR 4321 Integrated Services Router', kategori: 'Router', merk: 'Cisco', rak: 'Rak B-01', kondisi: 'Baik' },
  { id: 'INV-004', nama: 'UniFi AP AC Pro Dual-Band', kategori: 'Access Point', merk: 'Ubiquiti', rak: 'Meja 02', kondisi: 'Baik' },
  { id: 'INV-005', nama: 'hAP ac2 Wireless Router', kategori: 'Router', merk: 'MikroTik', rak: 'Meja 04', kondisi: 'Maintenance' },
  { id: 'INV-006', nama: 'PowerEdge R240 Rack Server', kategori: 'Server', merk: 'Dell', rak: 'Rak Server-01', kondisi: 'Baik' },
  { id: 'INV-007', nama: 'Tang Crimping RJ45 / RJ11', kategori: 'Perkakas TKJ', merk: 'Krisbow', rak: 'Lemari Alat-01', kondisi: 'Baik' },
  { id: 'INV-008', nama: 'LAN Cable Tester Digital', kategori: 'Perkakas TKJ', merk: 'Fluke Networks', rak: 'Lemari Alat-02', kondisi: 'Rusak' },
  { id: 'INV-009', nama: 'TL-SG1024D 24-Port Gigabit Switch', kategori: 'Switch', merk: 'TP-Link', rak: 'Meja 06', kondisi: 'Maintenance' },
  { id: 'INV-010', nama: 'CCR1009-7G-1C-1S+ Cloud Core Router', kategori: 'Router', merk: 'MikroTik', rak: 'Rak A-03', kondisi: 'Baik' },
  { id: 'INV-011', nama: 'Catalyst 9200L 48-Port PoE+ Switch', kategori: 'Switch', merk: 'Cisco', rak: 'Rak B-02', kondisi: 'Baik' },
  { id: 'INV-012', nama: 'ProLiant DL360 Gen10 Rack Server', kategori: 'Server', merk: 'HPE', rak: 'Rak Server-02', kondisi: 'Baik' },
  { id: 'INV-013', nama: 'EAP245 Wireless Gigabit Ceiling AP', kategori: 'Access Point', merk: 'TP-Link Omada', rak: 'Meja 05', kondisi: 'Baik' },
  { id: 'INV-014', nama: 'OptiPlex 7090 Tower Workstation', kategori: 'Komputer / PC', merk: 'Dell', rak: 'Meja 01', kondisi: 'Baik' },
  { id: 'INV-015', nama: 'Optical Power Meter & Visual Fault Locator', kategori: 'Perkakas TKJ', merk: 'Joinwit', rak: 'Lemari Alat-03', kondisi: 'Rusak' }
];

let devices = [];
let pendingDeleteId = null;
let lastAddedId = null;
let toastTimer = null;

const el = {
  statTotal: document.getElementById('statTotal'),
  statBaik: document.getElementById('statBaik'),
  statMaintenance: document.getElementById('statMaintenance'),
  statRusak: document.getElementById('statRusak'),
  searchInput: document.getElementById('searchInput'),
  filterKategori: document.getElementById('filterKategori'),
  filterKondisi: document.getElementById('filterKondisi'),
  resultCount: document.getElementById('resultCount'),
  deviceGrid: document.getElementById('deviceGrid'),
  emptyState: document.getElementById('emptyState'),
  btnOpenAdd: document.getElementById('btnOpenAdd'),
  btnOpenExtract: document.getElementById('btnOpenExtract'),
  btnHeroExtract: document.getElementById('btnHeroExtract'),
  inputImportJson: document.getElementById('inputImportJson'),
  btnResetData: document.getElementById('btnResetData'),
  extractModal: document.getElementById('extractModal'),
  btnCloseExtract: document.getElementById('btnCloseExtract'),
  extractScope: document.getElementById('extractScope'),
  extractCountLabel: document.getElementById('extractCountLabel'),
  extractTableBody: document.getElementById('extractTableBody'),
  btnExportExcel: document.getElementById('btnExportExcel'),
  btnPrintTable: document.getElementById('btnPrintTable'),
  btnExportCsv: document.getElementById('btnExportCsv'),
  btnExportJson: document.getElementById('btnExportJson'),
  deviceModal: document.getElementById('deviceModal'),
  modalTitle: document.getElementById('modalTitle'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnCancelModal: document.getElementById('btnCancelModal'),
  deviceForm: document.getElementById('deviceForm'),
  deviceId: document.getElementById('deviceId'),
  fieldNama: document.getElementById('fieldNama'),
  fieldKategori: document.getElementById('fieldKategori'),
  fieldMerk: document.getElementById('fieldMerk'),
  fieldRak: document.getElementById('fieldRak'),
  fieldKondisi: document.getElementById('fieldKondisi'),
  deleteModal: document.getElementById('deleteModal'),
  deleteDeviceName: document.getElementById('deleteDeviceName'),
  btnCloseDelete: document.getElementById('btnCloseDelete'),
  btnCancelDelete: document.getElementById('btnCancelDelete'),
  btnConfirmDelete: document.getElementById('btnConfirmDelete'),
  resetModal: document.getElementById('resetModal'),
  btnCloseReset: document.getElementById('btnCloseReset'),
  btnCancelReset: document.getElementById('btnCancelReset'),
  btnConfirmReset: document.getElementById('btnConfirmReset'),
  btnEmptyReset: document.getElementById('btnEmptyReset'),
  btnClearFilter: document.getElementById('btnClearFilter'),
  emptyTitle: document.getElementById('emptyTitle'),
  emptyDesc: document.getElementById('emptyDesc'),
  statCards: document.querySelectorAll('.stat-card[data-stat-kondisi]'),
  pageLoader: document.getElementById('pageLoader'),
  toast: document.getElementById('toast'),
  mobileNav: document.getElementById('mobileNav'),
  btnToggleMobileNav: document.getElementById('btnToggleMobileNav'),
  navItems: document.querySelectorAll('.nav-item[data-nav-filter]')
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add('hidden');
  }, 2800);
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
}

async function fetchInitialJson() {
  try {
    const response = await fetch(JSON_PATH, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch {
    // Fallback ke 15 perangkat default jika fetch terblokir (misal file://)
  }
  return DEFAULT_DEVICES.map((item) => ({ ...item }));
}

function animateCountUp(element, targetValue, duration = 650) {
  if (!element) return;
  const end = Number(targetValue) || 0;
  if (end === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = end;
    return;
  }
  const startTime = performance.now();
  function tick(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(end * eased);
    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      element.textContent = end;
    }
  }
  requestAnimationFrame(tick);
}

function finishPageLoader(startTime) {
  if (!el.pageLoader) return;
  const subtitleEl = el.pageLoader.querySelector('.loader-subtitle');
  if (subtitleEl) {
    setTimeout(() => {
      subtitleEl.textContent = 'Memuat daftar perangkat dari inventaris.json...';
    }, 850);
    setTimeout(() => {
      subtitleEl.textContent = 'Menyiapkan dashboard Lab TKJ • Fayyadh...';
    }, 1750);
  }

  const elapsed = performance.now() - startTime;
  const waitMs = Math.max(0, 2500 - elapsed);

  setTimeout(() => {
    el.pageLoader.classList.add('loader-done');
    document.body.classList.add('app-entering');

    const total = devices.length;
    const baik = devices.filter((d) => d.kondisi === 'Baik').length;
    const maintenance = devices.filter((d) => d.kondisi === 'Maintenance').length;
    const rusak = devices.filter((d) => d.kondisi === 'Rusak').length;

    animateCountUp(el.statTotal, total, 1300);
    animateCountUp(el.statBaik, baik, 1350);
    animateCountUp(el.statMaintenance, maintenance, 1350);
    animateCountUp(el.statRusak, rusak, 1350);

    setTimeout(() => {
      document.body.classList.remove('app-entering');
    }, 2200);
  }, waitMs);
}

async function initData() {
  const startTime = performance.now();
  localStorage.removeItem(LEGACY_STORAGE_KEY);
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) {
        devices = parsed;
        render();
        finishPageLoader(startTime);
        return;
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  devices = await fetchInitialJson();
  saveToStorage();
  render();
  finishPageLoader(startTime);
}

function getFilteredDevices() {
  const query = el.searchInput.value.trim().toLowerCase();
  const kategori = el.filterKategori.value;
  const kondisi = el.filterKondisi.value;

  return devices.filter((item) => {
    const matchQuery =
      !query ||
      item.nama.toLowerCase().includes(query) ||
      item.merk.toLowerCase().includes(query) ||
      item.rak.toLowerCase().includes(query) ||
      item.id.toLowerCase().includes(query);

    const matchKategori = kategori === 'all' || item.kategori === kategori;
    const matchKondisi = kondisi === 'all' || item.kondisi === kondisi;
    return matchQuery && matchKategori && matchKondisi;
  });
}

function getExtractDataset() {
  return el.extractScope.value === 'filtered' ? getFilteredDevices() : devices;
}

function getBadgeClass(kondisi) {
  if (kondisi === 'Baik') return 'badge-baik';
  if (kondisi === 'Maintenance') return 'badge-maintenance';
  return 'badge-rusak';
}

function renderStats() {
  const total = devices.length;
  const baik = devices.filter((d) => d.kondisi === 'Baik').length;
  const maintenance = devices.filter((d) => d.kondisi === 'Maintenance').length;
  const rusak = devices.filter((d) => d.kondisi === 'Rusak').length;

  el.statTotal.textContent = total;
  el.statBaik.textContent = baik;
  el.statMaintenance.textContent = maintenance;
  el.statRusak.textContent = rusak;
}

function renderGrid() {
  const filtered = getFilteredDevices();
  el.resultCount.textContent = `${filtered.length} dari ${devices.length} perangkat`;

  if (filtered.length === 0) {
    el.deviceGrid.innerHTML = '';
    const isFiltering =
      el.searchInput.value.trim() !== '' ||
      el.filterKategori.value !== 'all' ||
      el.filterKondisi.value !== 'all';

    if (isFiltering) {
      if (el.emptyTitle) el.emptyTitle.textContent = 'Perangkat Tidak Ditemukan';
      if (el.emptyDesc) {
        el.emptyDesc.textContent = 'Tidak ada perangkat yang cocok dengan kata kunci atau filter aktif saat ini.';
      }
      if (el.btnClearFilter) el.btnClearFilter.classList.remove('hidden');
      if (el.btnEmptyReset) el.btnEmptyReset.classList.add('hidden');
    } else {
      if (el.emptyTitle) el.emptyTitle.textContent = 'Daftar Inventaris Kosong';
      if (el.emptyDesc) {
        el.emptyDesc.textContent = 'Tambahkan perangkat baru atau reset kembali ke 15 data awal.';
      }
      if (el.btnClearFilter) el.btnClearFilter.classList.add('hidden');
      if (el.btnEmptyReset) el.btnEmptyReset.classList.remove('hidden');
    }

    el.emptyState.classList.remove('hidden');
    return;
  }

  el.emptyState.classList.add('hidden');
  el.deviceGrid.innerHTML = filtered
    .map(
      (item, idx) => `
      <article class="device-card ${item.id === lastAddedId ? 'card-just-added' : ''}" style="--card-delay: ${Math.min(idx, 14) * 60}ms" data-id="${escapeHtml(item.id)}">
        <div>
          <div class="card-top">
            <div>
              <span class="device-id">${escapeHtml(item.id)}</span>
              ${item.id === lastAddedId ? '<span class="badge-new">BARU</span>' : ''}
            </div>
            <span class="badge ${getBadgeClass(item.kondisi)}">
              <span class="badge-dot"></span>
              ${escapeHtml(item.kondisi)}
            </span>
          </div>
          <h3 class="device-title">${escapeHtml(item.nama)}</h3>
          <span class="device-category">${escapeHtml(item.kategori)}</span>
        </div>

        <div class="device-specs">
          <div class="spec-item">
            <span class="spec-label">Merk / Brand</span>
            <span class="spec-value">${escapeHtml(item.merk)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">Nomor Rak / Meja</span>
            <span class="spec-value">${escapeHtml(item.rak)}</span>
          </div>
        </div>

        <div class="card-actions">
          <button type="button" class="btn-card btn-card-edit" data-action="edit" data-id="${escapeHtml(item.id)}">
            Edit
          </button>
          <button type="button" class="btn-card btn-card-delete" data-action="delete" data-id="${escapeHtml(item.id)}">
            Hapus
          </button>
        </div>
      </article>
    `
    )
    .join('');
}

function renderExtractTable() {
  const list = getExtractDataset();
  el.extractCountLabel.textContent = `${list.length} perangkat`;

  if (list.length === 0) {
    el.extractTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 28px; color: #6b778c;">
          Tidak ada data perangkat untuk ditampilkan.
        </td>
      </tr>
    `;
    return;
  }

  el.extractTableBody.innerHTML = list
    .map(
      (item, idx) => `
      <tr>
        <td class="col-no">${idx + 1}</td>
        <td class="col-id">${escapeHtml(item.id)}</td>
        <td><strong>${escapeHtml(item.nama)}</strong></td>
        <td>${escapeHtml(item.kategori)}</td>
        <td>${escapeHtml(item.merk)}</td>
        <td>${escapeHtml(item.rak)}</td>
        <td class="col-status">
          <span class="badge ${getBadgeClass(item.kondisi)}">
            <span class="badge-dot"></span>
            ${escapeHtml(item.kondisi)}
          </span>
        </td>
      </tr>
    `
    )
    .join('');
}

function render() {
  renderStats();
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) {
    renderExtractTable();
  }
}

function generateNextId() {
  let maxNum = 0;
  for (const item of devices) {
    const match = /^INV-(\d+)$/i.exec(item.id || '');
    if (match) {
      maxNum = Math.max(maxNum, Number(match[1]));
    }
  }
  return `INV-${String(maxNum + 1).padStart(3, '0')}`;
}

function openExtractModal() {
  renderExtractTable();
  el.extractModal.classList.remove('hidden');
}

function closeExtractModal() {
  el.extractModal.classList.add('hidden');
}

function openAddModal() {
  el.deviceForm.reset();
  el.deviceId.value = '';
  el.fieldKondisi.value = 'Baik';
  el.modalTitle.textContent = 'Tambah Perangkat Baru';
  el.deviceModal.classList.remove('hidden');
  el.fieldNama.focus();
}

function openEditModal(id) {
  const target = devices.find((d) => d.id === id);
  if (!target) return;

  el.deviceId.value = target.id;
  el.fieldNama.value = target.nama;
  el.fieldKategori.value = target.kategori;
  el.fieldMerk.value = target.merk;
  el.fieldRak.value = target.rak;
  el.fieldKondisi.value = target.kondisi;
  el.modalTitle.textContent = `Edit Perangkat (${target.id})`;
  el.deviceModal.classList.remove('hidden');
  el.fieldNama.focus();
}

function closeDeviceModal() {
  el.deviceModal.classList.add('hidden');
}

function openDeleteModal(id) {
  const target = devices.find((d) => d.id === id);
  if (!target) return;

  pendingDeleteId = id;
  el.deleteDeviceName.textContent = target.nama;
  el.deleteModal.classList.remove('hidden');
}

function closeDeleteModal() {
  pendingDeleteId = null;
  el.deleteModal.classList.add('hidden');
}

function handleFormSubmit(event) {
  event.preventDefault();

  const nama = el.fieldNama.value.trim();
  const kategori = el.fieldKategori.value.trim();
  const merk = el.fieldMerk.value.trim();
  const rak = el.fieldRak.value.trim();
  const kondisi = el.fieldKondisi.value.trim();

  if (!nama || !kategori || !merk || !rak || !kondisi) {
    showToast('Mohon lengkapi semua field yang wajib diisi.');
    return;
  }

  const existingId = el.deviceId.value;
  if (existingId) {
    devices = devices.map((item) =>
      item.id === existingId ? { id: existingId, nama, kategori, merk, rak, kondisi } : item
    );
    showToast(`Perangkat "${nama}" berhasil diperbarui.`);
  } else {
    const newItem = {
      id: generateNextId(),
      nama,
      kategori,
      merk,
      rak,
      kondisi
    };
    devices.unshift(newItem);
    lastAddedId = newItem.id;
    el.searchInput.value = '';
    el.filterKategori.value = 'all';
    el.filterKondisi.value = 'all';
    syncNavActiveState();
    showToast(`Perangkat "${nama}" berhasil ditambahkan di urutan pertama.`);
  }

  saveToStorage();
  render();
  closeDeviceModal();

  if (!existingId && el.deviceGrid.firstElementChild) {
    el.deviceGrid.firstElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function handleConfirmDelete() {
  if (!pendingDeleteId) return;
  const target = devices.find((d) => d.id === pendingDeleteId);
  devices = devices.filter((d) => d.id !== pendingDeleteId);
  saveToStorage();
  render();
  closeDeleteModal();
  if (target) {
    showToast(`Perangkat "${target.nama}" telah dihapus.`);
  }
}

function getFormattedDate() {
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short'
  }).format(new Date());
}

function buildReportTableDocument(list, forPrint = false) {
  const baik = list.filter((d) => d.kondisi === 'Baik').length;
  const maintenance = list.filter((d) => d.kondisi === 'Maintenance').length;
  const rusak = list.filter((d) => d.kondisi === 'Rusak').length;

  const rowsHtml = list
    .map((item, idx) => {
      const bgRow = idx % 2 === 1 ? '#f8fafc' : '#ffffff';
      let statusBg = '#e3fcef';
      let statusColor = '#006644';
      if (item.kondisi === 'Maintenance') {
        statusBg = '#fffae6';
        statusColor = '#974f0c';
      } else if (item.kondisi === 'Rusak') {
        statusBg = '#ffebe6';
        statusColor = '#bf2600';
      }

      return `
        <tr style="background-color:${bgRow};">
          <td style="border:1px solid #cbd5e1; padding:8px 10px; text-align:center;">${idx + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px; font-family:monospace; font-weight:bold;">${escapeHtml(item.id)}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px; font-weight:600;">${escapeHtml(item.nama)}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px;">${escapeHtml(item.kategori)}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px;">${escapeHtml(item.merk)}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px;">${escapeHtml(item.rak)}</td>
          <td style="border:1px solid #cbd5e1; padding:8px 12px; text-align:center; background-color:${statusBg}; color:${statusColor}; font-weight:bold;">
            ${escapeHtml(item.kondisi.toUpperCase())}
          </td>
        </tr>
      `;
    })
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan Inventaris Lab TKJ - Fayyadh</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #172b4d; margin: ${forPrint ? '28px' : '16px'}; }
    h1 { font-size: 18pt; color: #0b2240; margin: 0 0 4px 0; }
    p.meta { font-size: 10pt; color: #42526e; margin: 0 0 14px 0; }
    table { width: 100%; border-collapse: collapse; font-size: 10pt; }
    th { background-color: #0b2240; color: #ffffff; border: 1px solid #0b2240; padding: 10px 12px; text-align: left; }
    .summary-table { width: auto; margin-bottom: 16px; }
    .summary-table td { border: 1px solid #cbd5e1; padding: 6px 14px; font-size: 9.5pt; }
    @media print {
      @page { size: A4 landscape; margin: 14mm; }
      body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    }
  </style>
</head>
<body>
  <h1>LAPORAN INVENTARIS PERANGKAT LAB TKJ</h1>
  <p class="meta">Pengelola: <strong>Fayyadh</strong> &nbsp;|&nbsp; Tanggal Extract: ${escapeHtml(getFormattedDate())}</p>

  <table class="summary-table">
    <tr>
      <td style="background:#f1f5f9; font-weight:bold;">Total Perangkat: ${list.length}</td>
      <td style="background:#e3fcef; color:#006644; font-weight:bold;">Baik: ${baik}</td>
      <td style="background:#fffae6; color:#974f0c; font-weight:bold;">Maintenance: ${maintenance}</td>
      <td style="background:#ffebe6; color:#bf2600; font-weight:bold;">Rusak: ${rusak}</td>
    </tr>
  </table>

  <table>
    <thead>
      <tr>
        <th style="width:45px; text-align:center;">No</th>
        <th style="width:95px;">Kode ID</th>
        <th>Nama Alat</th>
        <th style="width:130px;">Kategori</th>
        <th style="width:130px;">Merk / Brand</th>
        <th style="width:140px;">Nomor Rak / Meja</th>
        <th style="width:110px; text-align:center;">Kondisi</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;
}

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function handleExportExcel() {
  const list = getExtractDataset();
  if (list.length === 0) {
    showToast('Tidak ada data untuk di-export.');
    return;
  }
  const htmlDoc = buildReportTableDocument(list, false);
  downloadBlob('\uFEFF' + htmlDoc, 'Laporan_Inventaris_Lab_TKJ_Fayyadh.xls', 'application/vnd.ms-excel;charset=utf-8');
  showToast('Tabel Excel (.xls) berhasil diunduh.');
}

function handlePrintTable() {
  const list = getExtractDataset();
  if (list.length === 0) {
    showToast('Tidak ada data untuk dicetak.');
    return;
  }
  const htmlDoc = buildReportTableDocument(list, true);
  const printWin = window.open('', '_blank', 'width=1024,height=720');
  if (!printWin) {
    showToast('Izinkan popup di browser untuk membuka halaman Cetak / PDF.');
    return;
  }
  printWin.document.open();
  printWin.document.write(htmlDoc);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    printWin.print();
  }, 250);
}

function csvCell(val) {
  const str = String(val ?? '').replace(/"/g, '""');
  return `"${str}"`;
}

function handleExportCsv() {
  const list = getExtractDataset();
  if (list.length === 0) {
    showToast('Tidak ada data untuk di-export.');
    return;
  }
  const header = ['No', 'Kode ID', 'Nama Alat', 'Kategori', 'Merk / Brand', 'Nomor Rak / Meja', 'Kondisi'];
  const lines = [
    header.map(csvCell).join(','),
    ...list.map((item, idx) =>
      [idx + 1, item.id, item.nama, item.kategori, item.merk, item.rak, item.kondisi].map(csvCell).join(',')
    )
  ];
  downloadBlob('\uFEFF' + lines.join('\r\n'), 'Laporan_Inventaris_Lab_TKJ_Fayyadh.csv', 'text/csv;charset=utf-8');
  showToast('Tabel CSV (.csv) berhasil diunduh.');
}

function handleExportJson() {
  const list = getExtractDataset();
  downloadBlob(JSON.stringify(list, null, 2), 'inventaris.json', 'application/json');
  showToast('File inventaris.json berhasil diunduh.');
}

function handleImportJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) {
        throw new Error('Root JSON harus berupa array');
      }
      const normalized = parsed.map((item, idx) => ({
        id: String(item.id || `INV-${String(idx + 1).padStart(3, '0')}`),
        nama: String(item.nama || 'Tanpa Nama'),
        kategori: String(item.kategori || 'Perkakas TKJ'),
        merk: String(item.merk || '-'),
        rak: String(item.rak || '-'),
        kondisi: ['Baik', 'Maintenance', 'Rusak'].includes(item.kondisi) ? item.kondisi : 'Baik'
      }));
      devices = normalized;
      saveToStorage();
      render();
      showToast(`Berhasil mengimpor ${devices.length} perangkat dari JSON.`);
    } catch {
      showToast('File JSON tidak valid. Pastikan formatnya sesuai.');
    } finally {
      el.inputImportJson.value = '';
    }
  };
  reader.readAsText(file);
}

function openResetModal() {
  el.resetModal.classList.remove('hidden');
}

function closeResetModal() {
  el.resetModal.classList.add('hidden');
}

async function handleResetData() {
  localStorage.removeItem(STORAGE_KEY);
  lastAddedId = null;
  devices = await fetchInitialJson();
  saveToStorage();
  el.searchInput.value = '';
  el.filterKategori.value = 'all';
  el.filterKondisi.value = 'all';
  syncNavActiveState();
  render();
  closeResetModal();
  showToast(`Data berhasil dipulihkan ke ${devices.length} perangkat awal.`);
}

function toggleMobileNav(forceClose = false) {
  const isHidden = el.mobileNav.classList.contains('hidden');
  const shouldOpen = forceClose ? false : isHidden;
  el.mobileNav.classList.toggle('hidden', !shouldOpen);
  el.btnToggleMobileNav.setAttribute('aria-expanded', String(shouldOpen));
}

function syncNavActiveState() {
  const kategori = el.filterKategori.value;
  el.navItems.forEach((item) => {
    const filter = item.dataset.navFilter;
    item.classList.toggle('active', filter === kategori);
  });
  syncStatActiveState();
}

function syncStatActiveState() {
  const kondisi = el.filterKondisi.value;
  el.statCards.forEach((card) => {
    const cardKondisi = card.dataset.statKondisi;
    const isActive = cardKondisi === kondisi;
    card.classList.toggle('stat-card-active', isActive);
    card.setAttribute('aria-pressed', String(isActive));
  });
}

function handleClearFilter() {
  el.searchInput.value = '';
  el.filterKategori.value = 'all';
  el.filterKondisi.value = 'all';
  syncNavActiveState();
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) renderExtractTable();
  showToast('Filter & pencarian berhasil dibersihkan.');
}

function handleStatCardActivate(card) {
  const targetKondisi = card.dataset.statKondisi;
  if (targetKondisi === 'all') {
    el.filterKondisi.value = 'all';
  } else {
    el.filterKondisi.value = el.filterKondisi.value === targetKondisi ? 'all' : targetKondisi;
  }
  syncStatActiveState();
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) renderExtractTable();
}

// Event Listeners
el.btnOpenAdd.addEventListener('click', openAddModal);
el.btnCloseModal.addEventListener('click', closeDeviceModal);
el.btnCancelModal.addEventListener('click', closeDeviceModal);
el.deviceForm.addEventListener('submit', handleFormSubmit);

el.btnOpenExtract.addEventListener('click', openExtractModal);
el.btnHeroExtract.addEventListener('click', openExtractModal);
el.btnCloseExtract.addEventListener('click', closeExtractModal);
el.extractScope.addEventListener('change', renderExtractTable);
el.btnExportExcel.addEventListener('click', handleExportExcel);
el.btnPrintTable.addEventListener('click', handlePrintTable);
el.btnExportCsv.addEventListener('click', handleExportCsv);
el.btnExportJson.addEventListener('click', handleExportJson);

el.btnCloseDelete.addEventListener('click', closeDeleteModal);
el.btnCancelDelete.addEventListener('click', closeDeleteModal);
el.btnConfirmDelete.addEventListener('click', handleConfirmDelete);

el.searchInput.addEventListener('input', () => {
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) renderExtractTable();
});
el.filterKategori.addEventListener('change', () => {
  syncNavActiveState();
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) renderExtractTable();
});
el.filterKondisi.addEventListener('change', () => {
  syncStatActiveState();
  renderGrid();
  if (!el.extractModal.classList.contains('hidden')) renderExtractTable();
});

el.statCards.forEach((card) => {
  card.addEventListener('click', () => handleStatCardActivate(card));
  card.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleStatCardActivate(card);
    }
  });
});

if (el.btnClearFilter) {
  el.btnClearFilter.addEventListener('click', handleClearFilter);
}

el.btnToggleMobileNav.addEventListener('click', () => toggleMobileNav(false));

el.navItems.forEach((item) => {
  item.addEventListener('click', () => {
    const filter = item.dataset.navFilter;
    el.filterKategori.value = filter;
    el.filterKondisi.value = 'all';
    syncNavActiveState();
    renderGrid();
    toggleMobileNav(true);
  });
});

el.inputImportJson.addEventListener('change', handleImportJson);
el.btnResetData.addEventListener('click', openResetModal);
if (el.btnEmptyReset) {
  el.btnEmptyReset.addEventListener('click', openResetModal);
}
el.btnCloseReset.addEventListener('click', closeResetModal);
el.btnCancelReset.addEventListener('click', closeResetModal);
el.btnConfirmReset.addEventListener('click', handleResetData);

el.deviceGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === 'edit') openEditModal(id);
  if (action === 'delete') openDeleteModal(id);
});

el.deviceModal.addEventListener('click', (event) => {
  if (event.target === el.deviceModal) closeDeviceModal();
});

el.deleteModal.addEventListener('click', (event) => {
  if (event.target === el.deleteModal) closeDeleteModal();
});

el.resetModal.addEventListener('click', (event) => {
  if (event.target === el.resetModal) closeResetModal();
});

el.extractModal.addEventListener('click', (event) => {
  if (event.target === el.extractModal) closeExtractModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!el.deviceModal.classList.contains('hidden')) closeDeviceModal();
    if (!el.deleteModal.classList.contains('hidden')) closeDeleteModal();
    if (!el.resetModal.classList.contains('hidden')) closeResetModal();
    if (!el.extractModal.classList.contains('hidden')) closeExtractModal();
    if (!el.mobileNav.classList.contains('hidden')) toggleMobileNav(true);
  }
});

function applyCircularFavicon(srcUrl) {
  const link = document.getElementById('siteFavicon');
  if (!link) return;
  const img = new Image();
  img.onload = () => {
    try {
      const size = 64;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const minSide = Math.min(img.naturalWidth, img.naturalHeight);
      const cropSide = minSide / 1.168;
      const sx = (img.naturalWidth - cropSide) / 2;
      const sy = (img.naturalHeight - cropSide) / 2;
      ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);
      link.href = canvas.toDataURL('image/png');
    } catch {
      // Tetap gunakan images/logo-fayadh.png jika canvas gagal
    }
  };
  img.src = srcUrl;
}

applyCircularFavicon('images/logo-fayadh.png');
initData();
