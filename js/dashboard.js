/* dashboard.js — KPIs computed live from the stored data + the DYNAMIC banner. */
function renderDashboard() {
  const main = document.getElementById("main");
  const s = App.session();
  if (!s) { location.hash = "#/login"; return; }
  const today = new Date().toISOString().slice(0, 10);
  const count = (m, f) => HMS.all(m).filter((r) => !f || r[f] === undefined || true).length;
  const patients = HMS.all("patients").length;
  const doctors = HMS.all("doctors").length;
  const apptToday = HMS.all("appointments").filter((a) => a.date === today && a.status === "Scheduled").length;
  const admitted = HMS.all("admissions").filter((a) => a.status === "Admitted").length;
  const beds = HMS.all("beds");
  const occ = beds.length ? Math.round(beds.filter((b) => b.status === "Occupied").length / beds.length * 100) : 0;
  const revenue = HMS.all("payments").filter((p) => p.status === "Active").reduce((t, p) => t + Number(p.amount || 0), 0);
  const outstanding = HMS.all("billing").filter((b) => b.status !== "Cancelled").reduce((t, b) => t + Number(b.balance || 0), 0);
  const lowStock = HMS.all("medicines").filter((m) => Number(m.stock) <= Number(m.reorderLevel));
  // Revenue per day for the last 7 days (bar chart from real payment records).
  const days = [], vals = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push(key.slice(5));
    vals.push(HMS.all("payments").filter((p) => p.date === key && p.status === "Active").reduce((t, p) => t + Number(p.amount || 0), 0));
  }
  const maxV = Math.max.apply(null, vals.concat([1]));
  const recent = HMS.all("auditlog").slice(-6).reverse();
  main.innerHTML =
    '<div class="banner"><div><strong>Do you want to make this DYNAMIC?</strong><br>This demo stores data only in this browser. Upgrade to a live system.</div><a class="btn btn-accent" href="#/upgrade">See the upgrade path</a></div>' +
    '<div class="page-head"><div><h1>Welcome, ' + App.esc(s.name) + '</h1><p>Role: ' + App.esc(s.role) + " · every number below is calculated from your saved records.</p></div>" +
    '<a class="btn btn-primary" href="#/reports">Printable reports</a></div>' +
    '<div class="kpis">' +
    kpi(patients, "Patients") + kpi(doctors, "Doctors") + kpi(apptToday, "Appointments today") +
    kpi(admitted, "Admitted (IPD)") + kpi(occ + "%", "Bed occupancy") +
    kpi("PKR " + revenue.toLocaleString(), "Revenue collected") + kpi("PKR " + outstanding.toLocaleString(), "Outstanding balance") +
    kpi(lowStock.length, "Medicines at/below reorder") + "</div>" +
    '<div class="grid-2"><div class="card"><h2>Payments, last 7 days</h2><div class="bar-chart-wrap"><div class="bar-chart">' +
    vals.map((v) => '<div class="bar" style="height:' + Math.round(v / maxV * 100) + '%" title="PKR ' + v + '"><span></span></div>').join("") +
    '</div><div class="bar-chart" style="height:auto;padding:0">' + days.map((d) => '<span style="flex:1;text-align:center;font-size:.75rem;color:var(--muted)">' + d + "</span>").join("") +
    "</div></div></div>" +
    '<div class="card"><h2>Low stock medicines</h2>' + (lowStock.length
      ? '<ul class="list-plain">' + lowStock.map((m) => "<li><span>" + App.esc(m.name) + "</span><span class=\"tag warn\">stock " + m.stock + " / reorder " + m.reorderLevel + "</span></li>").join("") + "</ul>"
      : "<p>All medicine stocks are above their reorder level.</p>") + "</div></div>" +
    '<div class="card" style="margin-top:16px"><h2>Recent activity (audit log)</h2><ul class="list-plain">' +
    recent.map((a) => "<li><span>" + App.esc(a.action) + " · " + App.esc(a.module) + "</span><span>" + App.esc(a.ts.replace("T", " ").slice(0, 16)) + "</span></li>").join("") + "</ul></div>";
}
function kpi(num, lbl) {
  return '<div class="kpi"><div class="num">' + num + '</div><div class="lbl">' + lbl + "</div></div>";
}