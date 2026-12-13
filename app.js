const today = new Date();
const todayISO = formatDate(today);
const patientList = document.querySelector("#patient-list");
const patientForm = document.querySelector("#patient-form");
const searchInput = document.querySelector("#search-input");
const statusFilter = document.querySelector("#status-filter");
const emptyState = document.querySelector("#empty-state");
const toast = document.querySelector("#toast");

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(today);
document.querySelector("#current-year").textContent = today.getFullYear();
document.querySelector("#visit-date").value = todayISO;

const patients = [
  { name: "Rina Oktaviani", age: 28, gender: "Perempuan", phone: "0812 •••• 2841", complaint: "Demam dan sakit kepala", visitDate: todayISO, status: "Menunggu" },
  { name: "Budi Santoso", age: 45, gender: "Laki-laki", phone: "0857 •••• 9012", complaint: "Kontrol tekanan darah", visitDate: todayISO, status: "Diperiksa" },
  { name: "Nadia Putri", age: 21, gender: "Perempuan", phone: "0813 •••• 7745", complaint: "Batuk sejak tiga hari", visitDate: todayISO, status: "Selesai" },
  { name: "Agus Setiawan", age: 56, gender: "Laki-laki", phone: "0821 •••• 1638", complaint: "Nyeri pada persendian", visitDate: shiftDate(today, -1), status: "Selesai" },
];

const avatarColors = [
  ["#e8f1ff", "#4b7ed0"], ["#f1ecff", "#8067c4"], ["#e9f7f1", "#369674"],
  ["#fff2e8", "#ca8250"], ["#fff0f2", "#c66d7a"], ["#eaf6fa", "#4b8da0"],
];
let toastTimeout;

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(date, offset) {
  const shifted = new Date(date);
  shifted.setDate(shifted.getDate() + offset);
  return formatDate(shifted);
}

function displayDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function createPatientRow(patient, index) {
  const row = document.createElement("tr");
  const nameCell = document.createElement("td");
  const nameWrap = document.createElement("div");
  const avatar = document.createElement("span");
  const nameCopy = document.createElement("span");
  const name = document.createElement("span");
  const phone = document.createElement("span");
  const [avatarBg, avatarFg] = avatarColors[index % avatarColors.length];

  nameWrap.className = "patient-name-cell";
  avatar.className = "patient-avatar";
  avatar.style.backgroundColor = avatarBg;
  avatar.style.color = avatarFg;
  avatar.textContent = initials(patient.name);
  nameCopy.className = "patient-name-copy";
  name.className = "patient-name";
  name.textContent = patient.name;
  phone.className = "patient-phone";
  phone.textContent = patient.phone || "—";
  nameCopy.append(name, phone);
  nameWrap.append(avatar, nameCopy);
  nameCell.append(nameWrap);
  row.append(nameCell);

  const genderInitial = patient.gender === "Laki-laki" ? "L" : "P";
  row.append(createCell(`${patient.age} thn · ${genderInitial}`, "age-gender"));
  row.append(createCell(patient.complaint, "complaint-cell"));
  row.append(createCell(displayDate(patient.visitDate)));

  const statusCell = document.createElement("td");
  const status = document.createElement("span");
  status.className = `status-pill status-${patient.status.toLowerCase()}`;
  status.textContent = patient.status;
  statusCell.append(status);
  row.append(statusCell);
  return row;
}

function renderPatients() {
  const query = searchInput.value.trim().toLocaleLowerCase("id-ID");
  const selectedStatus = statusFilter.value;
  const filtered = patients
    .map((patient, index) => ({ patient, index }))
    .filter(({ patient }) => patient.name.toLocaleLowerCase("id-ID").includes(query))
    .filter(({ patient }) => selectedStatus === "semua" || patient.status === selectedStatus)
    .sort((a, b) => b.patient.visitDate.localeCompare(a.patient.visitDate));

  patientList.replaceChildren(...filtered.map(({ patient, index }) => createPatientRow(patient, index)));
  emptyState.hidden = filtered.length !== 0;
  document.querySelector("#results-count").textContent = `Menampilkan ${filtered.length} dari ${patients.length} pasien`;
  document.querySelector("#total-patients").textContent = patients.length;
  document.querySelector("#nav-count").textContent = patients.length;

  const todayPatients = patients.filter((patient) => patient.visitDate === todayISO);
  document.querySelector("#today-visits").textContent = todayPatients.length;
  document.querySelector("#waiting-patients").textContent = todayPatients.filter((patient) => patient.status === "Menunggu").length;
  document.querySelector("#completed-patients").textContent = todayPatients.filter((patient) => patient.status === "Selesai").length;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2800);
}

searchInput.addEventListener("input", renderPatients);
statusFilter.addEventListener("change", renderPatients);

patientForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!patientForm.reportValidity()) return;

  const formData = new FormData(patientForm);
  const patient = {
    name: String(formData.get("name")).trim(),
    age: Number(formData.get("age")),
    gender: String(formData.get("gender")),
    phone: String(formData.get("phone")).trim(),
    complaint: String(formData.get("complaint")).trim(),
    visitDate: String(formData.get("visitDate")),
    status: String(formData.get("status")),
  };
  if (!patient.name || !patient.complaint) return;

  patients.unshift(patient);
  patientForm.reset();
  document.querySelector("#visit-date").value = todayISO;
  statusFilter.value = "semua";
  searchInput.value = "";
  renderPatients();
  showToast(`Data ${patient.name} berhasil ditambahkan.`);
});

patientForm.addEventListener("reset", () => {
  window.setTimeout(() => { document.querySelector("#visit-date").value = todayISO; });
});

const menuButton = document.querySelector("#menu-button");
const sidebar = document.querySelector("#sidebar");
menuButton.addEventListener("click", () => {
  const isOpen = sidebar.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

sidebar.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

renderPatients();
