/* reports.js — printable reports: patient bill, prescription, lab report, discharge summary. */
function renderReports() {
  const main = document.getElementById("main");
  const s = App.session();
  if (!s) { location.hash = "#/login"; return; }
  main.innerHTML =
    '<div class="page-head"><div><h1>Printable reports</h1><p>Build a document from a saved record, then print it or save it as PDF from the print dialog.</p></div></div>' +
    '<div class="card"><div class="toolbar">' +
    '<select id="repType" aria-label="Report type" style="max-width:260px">' +
    '<option value="bill">Patient bill</option><option value="rx">Prescription</option>' +
    '<option value="lab">Lab report</option><option value="dis">Discharge summary</option></select>' +
    '<select id="repRec" aria-label="Record" style="max-width:320px"></select>' +
    '<button class="btn btn-primary" id="repBuild">Build report</button>' +
    '<button class="btn" id="repPrint" disabled>Print</button></div>' +
    '<div id="repOut"><p>No report built yet. Choose a type and a record, then press “Build report”.</p></div></div>';

  const typeSel = document.getElementById("repType");
  const recSel = document.getElementById("repRec");
  const out = document.getElementById("repOut");
  const printBtn = document.getElementById("repPrint");
  let current = "";

  function fillRecords() {
    const map = { bill: "billing", rx: "prescriptions", lab: "labreports", dis: "admissions" };
    const mod = map[typeSel.value];
    recSel.innerHTML = '<option value="">— choose a record —</option>' +
      HMS.all(mod).map((r) => {
        let lbl = "#" + r.id;
        if (mod === "billing") lbl = "Invoice #" + r.id + " · " + HMS.labelOf("patients", r.patient) + " · PKR " + r.total;
        if (mod === "prescriptions") lbl = "Rx #" + r.id + " · " + HMS.labelOf("patients", r.patient) + " · " + r.date;
        if (mod === "labreports") lbl = "Report #" + r.id + " · " + HMS.labelOf("patients", r.patient) + " · " + HMS.labelOf("labtests", r.test);
        if (mod === "admissions") lbl = "Admission #" + r.id + " · " + HMS.labelOf("patients", r.patient) + " · " + r.status;
        return '<option value="' + r.id + '">' + App.esc(lbl) + "</option>";
      }).join("");
  }
  typeSel.onchange = fillRecords;
  fillRecords();

  document.getElementById("repBuild").onclick = () => {
    const t = typeSel.value, id = recSel.value;
    if (!id) { App.toast("Choose a record first.", "err"); return; }
    const r = HMS.get(t === "bill" ? "billing" : t === "rx" ? "prescriptions" : t === "lab" ? "labreports" : "admissions", id);
    const hosp = (HMS.all("settings").find((x) => x.key === "hospitalName") || {}).value || "Sehat HMS";
    let html = '<div class="report"><h2>' + App.esc(hosp) + "</h2>";
    if (t === "bill") {
      html += "<h3>Patient bill — invoice #" + r.id + "</h3><p>Patient: <strong>" + App.esc(HMS.labelOf("patients", r.patient)) + "</strong> · Date: " + App.esc(r.date) + " · Status: " + App.esc(r.status) + "</p>" +
        '<table><tbody>' +
        [["Consultation", r.consultation], ["Lab charges", r.labCharges], ["Pharmacy", r.pharmacyCharges], ["Room charges", r.roomCharges]]
          .map((x) => "<tr><td>" + x[0] + "</td><td>PKR " + Number(x[1] || 0).toLocaleString() + "</td></tr>").join("") +
        "<tr><td>Discount</td><td>− PKR " + Number(r.discount || 0).toLocaleString() + "</td></tr>" +
        '<tr><td><strong>Total</strong></td><td><strong>PKR ' + Number(r.total).toLocaleString() + "</strong></td></tr>" +
        "<tr><td>Paid</td><td>PKR " + Number(r.paid).toLocaleString() + "</td></tr>" +
        "<tr><td>Balance due</td><td>PKR " + Number(r.balance).toLocaleString() + "</td></tr></tbody></table>";
      const pays = HMS.all("payments").filter((p) => String(p.bill) === String(r.id) && p.status === "Active");
      if (pays.length) html += "<h3>Payments received</h3><ul class=\"list-plain\">" +
        pays.map((p) => "<li><span>" + App.esc(p.method) + "</span><span>PKR " + Number(p.amount).toLocaleString() + " · " + App.esc(p.date) + "</span></li>").join("") + "</ul>";
    } else if (t === "rx") {
      html += "<h3>Prescription #" + r.id + "</h3><p>Patient: <strong>" + App.esc(HMS.labelOf("patients", r.patient)) + "</strong> · Doctor: " + App.esc(HMS.labelOf("doctors", r.doctor)) + " · Date: " + App.esc(r.date) + "</p><h3>Medicines</h3><p>" + App.esc(r.medicines).replace(/\n/g, "<br>") + "</p><h3>Advice</h3><p>" + App.esc(r.advice || "—") + "</p>";
    } else if (t === "lab") {
      html += "<h3>Lab report #" + r.id + "</h3><p>Patient: <strong>" + App.esc(HMS.labelOf("patients", r.patient)) + "</strong> · Test: " + App.esc(HMS.labelOf("labtests", r.test)) + " · Date: " + App.esc(r.date) + " · Status: " + App.esc(r.status) + "</p><h3>Result</h3><p>" + App.esc(r.result || "Pending") + "</p>";
    } else {
      html += "<h3>Discharge summary — admission #" + r.id + "</h3><p>Patient: <strong>" + App.esc(HMS.labelOf("patients", r.patient)) + "</strong> · Consultant: " + App.esc(HMS.labelOf("doctors", r.doctor)) + "</p><p>Admitted: " + App.esc(r.admitDate) + " · Discharged: " + App.esc(r.dischargeDate || "still admitted") + " · Bed: " + App.esc(HMS.labelOf("beds", r.bed)) + "</p><h3>Notes</h3><p>" + App.esc(r.notes || "—") + "</p>";
    }
    html += '<p style="margin-top:24px;color:var(--muted);font-size:.85rem">Printed from Sehat HMS demo data · ' + new Date().toLocaleString() + "</p></div>";
    out.innerHTML = html;
    current = html;
    printBtn.disabled = false;
    App.toast("Report built.");
  };
  printBtn.onclick = () => {
    if (!current) return;
    const pa = document.getElementById("printArea");
    pa.innerHTML = current;
    pa.hidden = false;
    window.print();
    pa.hidden = true;
  };
}