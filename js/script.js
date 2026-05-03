const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) =>
  Array.from(scope.querySelectorAll(selector));

const page = document.body.dataset.page;

const openModal = (id) => {
  const modal = qs(`#${id}`);
  if (!modal) return;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
};

const closeModal = (modal) => {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
};

const initModals = () => {
  qsa("[data-modal-target]").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.modalTarget));
  });

  qsa("[data-modal-close]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      const modal = event.target.closest(".modal");
      if (modal) closeModal(modal);
    });
  });
};

const initLogin = () => {
  initModals();
  const form = qs("#login-form");
  const helper = qs("#login-helper");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = qs("#login-email").value.trim();
    const password = qs("#login-password").value.trim();
    helper.textContent = "";

    if (!email || !password) {
      helper.textContent = "Email dan password wajib diisi.";
      return;
    }

    const user = dataPengguna.find(
      (item) => item.email === email && item.password === password
    );

    if (!user) {
      alert("email/password yang anda masukkan salah");
      return;
    }

    localStorage.setItem("sittaUser", JSON.stringify(user));
    window.location.href = "dashboard.html";
  });
};

const initDashboard = () => {
  const greeting = qs("#greeting-text");
  const userChip = qs("#user-chip");
  const hours = new Date().getHours();
  let text = "Selamat malam";

  if (hours >= 5 && hours <= 10) text = "Selamat pagi";
  else if (hours >= 11 && hours <= 14) text = "Selamat siang";
  else if (hours >= 15 && hours <= 18) text = "Selamat sore";

  if (greeting) greeting.textContent = text;

  const storedUser = localStorage.getItem("sittaUser");
  if (storedUser && userChip) {
    const user = JSON.parse(storedUser);
    userChip.textContent = user.lokasi;
  }
};

const initTracking = () => {
  const form = qs("#tracking-form");
  const alertBox = qs("#tracking-alert");
  const result = qs("#tracking-result");

  const fields = {
    name: qs("#tracking-name"),
    number: qs("#tracking-number"),
    status: qs("#tracking-status"),
    ekspedisi: qs("#tracking-ekspedisi"),
    date: qs("#tracking-date"),
    paket: qs("#tracking-paket"),
    total: qs("#tracking-total"),
    steps: qs("#tracking-steps"),
  };

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    alertBox.textContent = "";

    const value = qs("#tracking-input").value.trim();
    if (!value) {
      alertBox.textContent = "Nomor DO wajib diisi.";
      result.hidden = true;
      return;
    }

    const record = dataTracking[value];
    if (!record) {
      alertBox.textContent = "Nomor DO tidak ditemukan.";
      result.hidden = true;
      return;
    }

    fields.name.textContent = record.nama;
    fields.number.textContent = `Nomor DO: ${record.nomorDO}`;
    fields.status.textContent = record.status;
    fields.ekspedisi.textContent = record.ekspedisi;
    fields.date.textContent = record.tanggalKirim;
    fields.paket.textContent = record.paket;
    fields.total.textContent = record.total;

    fields.steps.innerHTML = "";
    record.perjalanan.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${item.waktu}</strong><p>${item.keterangan}</p>`;
      fields.steps.appendChild(li);
    });

    result.hidden = false;
  });
};

const createRow = (item) => {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>
      <img src="${item.cover}" alt="${item.namaBarang}" class="cover-thumb" />
    </td>
    <td>${item.kodeLokasi}</td>
    <td>${item.kodeBarang}</td>
    <td>${item.namaBarang}</td>
    <td>${item.jenisBarang}</td>
    <td>${item.edisi}</td>
    <td>${item.stok}</td>
  `;
  return row;
};

const initStok = () => {
  const body = qs("#stok-table-body");
  const form = qs("#stok-form");
  const alertBox = qs("#stok-alert");
  const toggle = qs("#add-row-toggle");
  const section = qs("#add-row-section");

  if (!body) return;

  dataBahanAjar.forEach((item) => body.appendChild(createRow(item)));

  toggle?.addEventListener("click", () => {
    section.hidden = !section.hidden;
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    alertBox.textContent = "";

    const newItem = {
      kodeLokasi: qs("#stok-lokasi").value.trim(),
      kodeBarang: qs("#stok-kode").value.trim(),
      namaBarang: qs("#stok-nama").value.trim(),
      jenisBarang: qs("#stok-jenis").value.trim(),
      edisi: qs("#stok-edisi").value.trim(),
      stok: qs("#stok-jumlah").value.trim(),
      cover: qs("#stok-cover").value.trim() || "img/pengantar_komunikasi.jpg",
    };

    if (
      !newItem.kodeLokasi ||
      !newItem.kodeBarang ||
      !newItem.namaBarang ||
      !newItem.jenisBarang ||
      !newItem.edisi ||
      newItem.stok === ""
    ) {
      alertBox.textContent = "Semua field wajib diisi.";
      return;
    }

    if (Number.isNaN(Number(newItem.stok))) {
      alertBox.textContent = "Stok harus berupa angka.";
      return;
    }

    body.appendChild(createRow(newItem));
    form.reset();
    alertBox.textContent = "Stok berhasil ditambahkan.";
  });
};

if (page === "login") initLogin();
if (page === "dashboard") initDashboard();
if (page === "tracking") initTracking();
if (page === "stok") initStok();
