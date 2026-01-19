const $ = (id) => document.getElementById(id);

const apiStatus = $("apiStatus");
const tbody = $("tbody");
const consoleEl = $("console");

const form = $("studentForm");
const idEl = $("id");
const namaEl = $("nama");
const kelasEl = $("kelas");
const jurusanEl = $("jurusan");

const btnReset = $("btnReset");
const btnRefresh = $("btnRefresh");
const searchEl = $("search");

let cache = [];

function log(msg, obj) {
  const time = new Date().toLocaleString();
  const text = obj ? `${msg}\n${JSON.stringify(obj, null, 2)}` : msg;
  consoleEl.textContent = `[${time}] ${text}\n\n` + consoleEl.textContent;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"
  }[c]));
}

async function checkAPI() {
  try {
    const res = await fetch("/");
    const data = await res.json();
    apiStatus.textContent = "API: OK";
    apiStatus.style.background = "#10351f";
    apiStatus.style.borderColor = "#1d7a3a";
    log("API berjalan", data);
  } catch (e) {
    apiStatus.textContent = "API: ERROR";
    apiStatus.style.background = "#3a0f16";
    apiStatus.style.borderColor = "#7a1d2b";
    log("API tidak bisa diakses", { error: e.message });
  }
}

function setForm(student) {
  idEl.value = student?.id ?? "";
  namaEl.value = student?.nama ?? "";
  kelasEl.value = student?.kelas ?? "";
  jurusanEl.value = student?.jurusan ?? "";
  $("btnSave").textContent = student?.id ? "Update" : "Simpan";
}

function getFormPayload() {
  return {
    nama: namaEl.value.trim(),
    kelas: kelasEl.value.trim(),
    jurusan: jurusanEl.value.trim() || null
  };
}

function renderTable(rows) {
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted">Belum ada data.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${esc(r.id)}</td>
      <td>${esc(r.nama)}</td>
      <td>${esc(r.kelas)}</td>
      <td>${esc(r.jurusan || "-")}</td>
      <td>${esc(r.created_at || "-")}</td>
      <td>
        <button class="secondary" data-action="edit" data-id="${esc(r.id)}">Edit</button>
        <button data-action="delete" data-id="${esc(r.id)}">Hapus</button>
      </td>
    </tr>
  `).join("");
}

function applySearch() {
  const q = searchEl.value.trim().toLowerCase();
  if (!q) return renderTable(cache);

  const filtered = cache.filter(x =>
    String(x.nama || "").toLowerCase().includes(q) ||
    String(x.kelas || "").toLowerCase().includes(q) ||
    String(x.jurusan || "").toLowerCase().includes(q)
  );
  renderTable(filtered);
}

async function loadStudents() {
  tbody.innerHTML = `<tr><td colspan="6" class="muted">Memuat...</td></tr>`;
  try {
    const res = await fetch("/api/students");
    const data = await res.json();
    if (!data.ok) throw new Error(data.message || "Gagal load");
    cache = data.data || [];
    applySearch();
    log("GET /api/students sukses", { count: cache.length });
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted">Gagal memuat data.</td></tr>`;
    log("GET /api/students gagal", { error: e.message });
  }
}

async function createStudent(payload) {
  const res = await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.message || "Gagal menambah");
  return data;
}

async function updateStudent(id, payload) {
  const res = await fetch(`/api/students/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.message || "Gagal update");
  return data;
}

async function deleteStudent(id) {
  const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok || !data.ok) throw new Error(data.message || "Gagal hapus");
  return data;
}

// events
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = getFormPayload();
  const id = idEl.value ? Number(idEl.value) : null;

  if (!payload.nama || !payload.kelas) {
    log("Validasi gagal: nama & kelas wajib");
    return;
  }

  try {
    if (!id) {
      const out = await createStudent(payload);
      log("POST /api/students sukses", out);
    } else {
      const out = await updateStudent(id, payload);
      log(`PUT /api/students/${id} sukses`, out);
    }
    setForm(null);
    await loadStudents();
  } catch (e2) {
    log("Simpan gagal", { error: e2.message });
    alert(e2.message);
  }
});

btnReset.addEventListener("click", () => setForm(null));
btnRefresh.addEventListener("click", loadStudents);
searchEl.addEventListener("input", applySearch);

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  const student = cache.find(x => Number(x.id) === id);

  if (action === "edit" && student) {
    setForm(student);
    log("Mode edit", student);
  }

  if (action === "delete") {
    const ok = confirm(`Hapus data ID ${id}?`);
    if (!ok) return;

    try {
      const out = await deleteStudent(id);
      log(`DELETE /api/students/${id} sukses`, out);
      if (Number(idEl.value) === id) setForm(null);
      await loadStudents();
    } catch (e2) {
      log("Hapus gagal", { error: e2.message });
      alert(e2.message);
    }
  }
});

// init
(async function init() {
  await checkAPI();
  await loadStudents();
})();
