// "2026-12-10" in local time (for <input type="date">)
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// "2026-12-10" -> "10/12/2026", the same format your /mytrack/:id/:date route searches for
export function toBackendDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${Number(d)}/${Number(m)}/${y}`;
}