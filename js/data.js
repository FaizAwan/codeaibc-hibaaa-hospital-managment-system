/* data.js — one storage layer for every module.
   All screens talk ONLY to these functions, so localStorage can later be
   replaced by a real API without touching the screens. */
const HMS = (function () {
  const KEY = "hms_db_v1";
  // Financial / protected modules: never hard-delete, only Cancel or Reverse with a reason.
  const FINANCIAL = ["billing", "payments", "sales", "expenses", "payroll", "subscriptions", "subpayments"];
  let db = null;

  function today(offset) {
    const d = new Date();
    d.setDate(d.getDate() + (offset || 0));
    return d.toISOString().slice(0, 10);
  }

  function seed() {
    const s = { seq: {} };
    const id = (m) => (s.seq[m] = (s.seq[m] || 0) + 1);
    const row = (m, o) => Object.assign({ id: id(m), createdAt: today(0) }, o);

    s.patients = [
      row("patients", { name: "Ayesha Khan", phone: "0300-1112233", email: "ayesha@example.com", gender: "Female", dob: "1990-04-12", bloodGroup: "B+", address: "Gulberg, Lahore" }),
      row("patients", { name: "Bilal Ahmed", phone: "0321-4455667", email: "bilal@example.com", gender: "Male", dob: "1985-09-30", bloodGroup: "O+", address: "F-8, Islamabad" }),
      row("patients", { name: "Sana Malik", phone: "0333-7788990", email: "sana@example.com", gender: "Female", dob: "2001-01-22", bloodGroup: "A+", address: "Clifton, Karachi" })
    ];
    s.departments = [
      row("departments", { name: "Cardiology", description: "Heart and blood vessels", location: "Block A, Floor 2" }),
      row("departments", { name: "Dermatology", description: "Skin clinic", location: "Block B, Floor 1" }),
      row("departments", { name: "Orthopedics", description: "Bones and joints", location: "Block A, Floor 3" })
    ];
    s.doctors = [
      row("doctors", { name: "Dr. Imran Qureshi", department: 1, specialization: "Interventional Cardiology", phone: "0301-2223344", fee: 2500, status: "Active" }),
      row("doctors", { name: "Dr. Farah Siddiqui", department: 2, specialization: "Clinical Dermatology", phone: "0302-3334455", fee: 2000, status: "Active" }),
      row("doctors", { name: "Dr. Tariq Mehmood", department: 3, specialization: "Joint Replacement", phone: "0303-4445566", fee: 3000, status: "On Leave" })
    ];
    s.appointments = [
      row("appointments", { patient: 1, doctor: 1, date: today(0), time: "09:30", status: "Scheduled", notes: "Follow-up ECG" }),
      row("appointments", { patient: 2, doctor: 2, date: today(0), time: "11:00", status: "Scheduled", notes: "Rash on arms" }),
      row("appointments", { patient: 3, doctor: 3, date: today(2), time: "14:00", status: "Scheduled", notes: "Knee pain" }),
      row("appointments", { patient: 1, doctor: 1, date: today(-3), time: "10:00", status: "Completed", notes: "First visit" })
    ];
    s.opd = [
      row("opd", { patient: 1, doctor: 1, date: today(-3), complaint: "Chest pain on stairs", diagnosis: "Stable angina, monitored", fee: 2500, status: "Completed" }),
      row("opd", { patient: 2, doctor: 2, date: today(0), complaint: "Itchy rash", diagnosis: "Contact dermatitis", fee: 2000, status: "Waiting" })
    ];
    s.wards = [
      row("wards", { name: "General Ward", department: 1, capacity: 20, floor: "2nd" }),
      row("wards", { name: "Private Rooms", department: 1, capacity: 8, floor: "3rd" }),
      row("wards", { name: "ICU", department: 1, capacity: 6, floor: "1st" }),
      row("wards", { name: "Pediatric Ward", department: 2, capacity: 10, floor: "2nd" })
    ];
    s.beds = [];
    [1, 2, 3, 4].forEach((w, wi) => {
      for (let n = 1; n <= 4; n++) {
        s.beds.push(row("beds", { ward: w, number: "W" + (wi + 1) + "-" + String(n).padStart(2, "0"), status: "Available" }));
      }
    });
    s.beds[0].status = "Occupied";
    s.admissions = [
      row("admissions", { patient: 2, bed: 1, doctor: 1, admitDate: today(-1), status: "Admitted", dischargeDate: "", notes: "Observation after chest pain" })
    ];
    s.nurses = [
      row("nurses", { name: "Hina Raza", ward: 1, phone: "0345-1110001", shift: "Morning" }),
      row("nurses", { name: "Kiran Shah", ward: 3, phone: "0345-1110002", shift: "Night" }),
      row("nurses", { name: "Rabia Noor", ward: 2, phone: "0345-1110003", shift: "Evening" })
    ];
    s.staff = [
      row("staff", { name: "Hina Raza", role: "Nurse", department: 1, phone: "0345-1110001", email: "hina@example.com", salary: 65000, joinDate: "2022-03-01" }),
      row("staff", { name: "Adnan Yousaf", role: "Lab Technician", department: 1, phone: "0345-2220002", email: "adnan@example.com", salary: 55000, joinDate: "2021-08-15" }),
      row("staff", { name: "Zainab Iqbal", role: "Receptionist", department: 2, phone: "0345-3330003", email: "zainab@example.com", salary: 45000, joinDate: "2023-01-10" })
    ];
    s.attendance = [
      row("attendance", { staff: 1, date: today(0), status: "Present", inTime: "07:55", outTime: "20:05" }),
      row("attendance", { staff: 2, date: today(0), status: "Present", inTime: "08:10", outTime: "" }),
      row("attendance", { staff: 3, date: today(-1), status: "Leave", inTime: "", outTime: "" })
    ];
    s.roster = [
      row("roster", { staff: 1, date: today(1), shift: "Morning", ward: 1 }),
      row("roster", { staff: 2, date: today(1), shift: "Evening", ward: 3 })
    ];
    s.prescriptions = [
      row("prescriptions", { patient: 1, doctor: 1, date: today(-3), medicines: "1. Aspirin 75mg — 1 tablet daily\n2. Atorvastatin 20mg — 1 at night", advice: "Low-salt diet, walk 30 minutes daily" })
    ];
    s.medicines = [
      row("medicines", { name: "Paracetamol 500mg", category: "Analgesic", unitPrice: 15, stock: 480, reorderLevel: 100, supplier: "Getz Pharma" }),
      row("medicines", { name: "Amoxicillin 250mg", category: "Antibiotic", unitPrice: 40, stock: 90, reorderLevel: 120, supplier: "Abbott" }),
      row("medicines", { name: "Aspirin 75mg", category: "Cardiac", unitPrice: 10, stock: 300, reorderLevel: 80, supplier: "GSK" }),
      row("medicines", { name: "Cetirizine 10mg", category: "Antihistamine", unitPrice: 20, stock: 150, reorderLevel: 60, supplier: "Hilton" }),
      row("medicines", { name: "Omeprazole 20mg", category: "Gastro", unitPrice: 35, stock: 70, reorderLevel: 80, supplier: "Searle" })
    ];
    s.stock = [
      row("stock", { medicine: 1, type: "Purchase", qty: 500, date: today(-5), note: "Monthly purchase" }),
      row("stock", { medicine: 2, type: "Purchase", qty: 200, date: today(-4), note: "Top-up" })
    ];
    s.sales = [
      row("sales", { medicine: 1, patient: 2, qty: 6, unitPrice: 15, total: 90, date: today(-1), status: "Active", reason: "" })
    ];
    s.labtests = [
      row("labtests", { name: "CBC (Complete Blood Count)", category: "Hematology", price: 800, sampleType: "Blood" }),
      row("labtests", { name: "Blood Sugar Random", category: "Chemistry", price: 300, sampleType: "Blood" }),
      row("labtests", { name: "Urine Complete", category: "Pathology", price: 400, sampleType: "Urine" }),
      row("labtests", { name: "Lipid Profile", category: "Chemistry", price: 1500, sampleType: "Blood" })
    ];
    s.labreports = [
      row("labreports", { patient: 1, test: 1, date: today(-3), result: "Hb 13.5 g/dL, WBC 7,200 — within normal range", status: "Completed" }),
      row("labreports", { patient: 2, test: 4, date: today(0), result: "", status: "Pending" })
    ];
    s.radiology = [
      row("radiology", { patient: 1, type: "ECG", date: today(-3), findings: "Normal sinus rhythm", status: "Completed" }),
      row("radiology", { patient: 3, type: "X-ray", date: today(1), findings: "", status: "Scheduled" })
    ];
    s.surgeries = [
      row("surgeries", { patient: 3, surgeon: 3, type: "Knee Arthroscopy", date: today(5), otRoom: "OT-2", status: "Scheduled" })
    ];
    s.emergency = [
      row("emergency", { patient: 2, arrivalTime: "02:15", condition: "Severe chest pain", triage: "Critical", status: "Admitted" })
    ];
    s.billing = [
      row("billing", { patient: 1, date: today(-3), consultation: 2500, labCharges: 800, pharmacyCharges: 1200, roomCharges: 0, discount: 300, total: 4200, paid: 2000, balance: 2200, status: "Partial" }),
      row("billing", { patient: 2, date: today(-1), consultation: 0, labCharges: 0, pharmacyCharges: 0, roomCharges: 6000, discount: 0, total: 6000, paid: 0, balance: 6000, status: "Unpaid" })
    ];
    s.payments = [
      row("payments", { bill: 1, amount: 2000, method: "Cash", date: today(-3), status: "Active", reason: "" })
    ];
    s.insurance = [
      row("insurance", { patient: 1, provider: "State Life", policyNo: "SL-88213", claimAmount: 3500, status: "Submitted", claimDate: today(-2) })
    ];
    s.packages = [
      row("packages", { name: "Basic Health Screening", price: 5000, tests: "CBC, Blood Sugar, Urine, BP check", duration: "1 day" }),
      row("packages", { name: "Cardiac Package", price: 12000, tests: "ECG, Lipid Profile, Echocardiography", duration: "1 day" })
    ];
    s.ambulances = [
      row("ambulances", { vehicleNo: "LEB-4471", driver: "Rashid Ali", phone: "0360-1112223", status: "Available" }),
      row("ambulances", { vehicleNo: "LEB-9910", driver: "Kashif Mehmood", phone: "0360-4445556", status: "On Duty" })
    ];
    s.bloodbank = [
      row("bloodbank", { bloodGroup: "O+", units: 12, donorName: "Walk-in donor", expiryDate: today(30), status: "Available" }),
      row("bloodbank", { bloodGroup: "B+", units: 8, donorName: "Camp 12 May", expiryDate: today(21), status: "Available" }),
      row("bloodbank", { bloodGroup: "AB-", units: 1, donorName: "Staff drive", expiryDate: today(10), status: "Low" })
    ];
    s.expenses = [
      row("expenses", { category: "Utilities", description: "Electricity bill March", amount: 185000, date: today(-10), status: "Active", reason: "" }),
      row("expenses", { category: "Supplies", description: "Gloves and syringes", amount: 42000, date: today(-4), status: "Active", reason: "" })
    ];
    s.payroll = [
      row("payroll", { staff: 1, month: today(0).slice(0, 7), basic: 65000, allowances: 8000, deductions: 5000, net: 68000, status: "Paid" }),
      row("payroll", { staff: 2, month: today(0).slice(0, 7), basic: 55000, allowances: 6000, deductions: 4500, net: 56500, status: "Pending" })
    ];
    s.users = [
      row("users", { name: "Admin User", email: "admin@sehat.example", role: "admin", status: "Active" }),
      row("users", { name: "Dr. Imran", email: "doctor@sehat.example", role: "doctor", status: "Active" }),
      row("users", { name: "Front Desk", email: "reception@sehat.example", role: "receptionist", status: "Active" })
    ];
    s.branches = [
      row("branches", { name: "Sehat Main Hospital", city: "Lahore", phone: "042-111222333", address: "12-A Main Boulevard" }),
      row("branches", { name: "Sehat Clifton Clinic", city: "Karachi", phone: "021-333444555", address: "Plot 8, Khayaban-e-Bukhari" })
    ];
    s.settings = [
      row("settings", { key: "hospitalName", value: "Sehat HMS Demo Hospital" }),
      row("settings", { key: "currency", value: "PKR" }),
      row("settings", { key: "opdTokenStart", value: "100" })
    ];
    s.notifications = [
      row("notifications", { title: "Low stock alert", message: "Amoxicillin 250mg is below reorder level.", date: today(0), read: false }),
      row("notifications", { title: "Blood bank low", message: "AB- has only 1 unit left.", date: today(-1), read: false })
    ];
    s.auditlog = [
      row("auditlog", { ts: new Date().toISOString(), user: "system", action: "SEED", module: "system", detail: "Sample data loaded" })
    ];
    s.contact = [
      row("contact", { name: "Owais Tariq", email: "owais@example.com", subject: "Cardiology appointment", message: "Do you accept walk-in patients on weekends?", date: today(-1), status: "New" })
    ];
    s.tenants = [
      row("tenants", { name: "Sehat Main Hospital", subdomain: "sehat-main", plan: 1, status: "Active" }),
      row("tenants", { name: "Clifton Clinic", subdomain: "clifton", plan: 1, status: "Active" })
    ];
    s.plans = [
      row("plans", { name: "Hospital Standard", price: 6000, features: "All 38 modules, 10 staff accounts, email support" }),
      row("plans", { name: "Hospital Plus", price: 12000, features: "Multi-branch, priority support, custom reports" })
    ];
    s.subscriptions = [
      row("subscriptions", { tenant: 1, plan: 1, startDate: today(-20), endDate: today(10), status: "Active" }),
      row("subscriptions", { tenant: 2, plan: 1, startDate: today(-40), endDate: today(-5), status: "Expired" })
    ];
    s.subpayments = [
      row("subpayments", { subscription: 1, amount: 6000, date: today(-20), method: "Bank Transfer", status: "Active", reason: "" })
    ];
    return s;
  }

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.patients) { db = seed(); save(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  function mod(m) { return MODULES[m]; }
  function isFinancial(m) { return FINANCIAL.indexOf(m) !== -1; }

  function labelOf(m, id) {
    const def = mod(m); if (!def) return String(id);
    const rec = (db[m] || []).find((r) => String(r.id) === String(id));
    if (!rec) return "—";
    return rec[def.refLabel || "name"] || ("#" + rec.id);
  }
  function display(m, rec, f) {
    if (f.type === "ref") return labelOf(f.module, rec[f.name]);
    let v = rec[f.name];
    if (v === true) return "Yes"; if (v === false) return "No";
    return v === "" || v == null ? "—" : String(v);
  }

  /* ---- computed values so numbers are always correct ---- */
  function compute(m, o) {
    if (m === "billing") {
      o.total = (Number(o.consultation) || 0) + (Number(o.labCharges) || 0) + (Number(o.pharmacyCharges) || 0) + (Number(o.roomCharges) || 0) - (Number(o.discount) || 0);
      o.paid = Number(o.paid) || 0;
      o.balance = o.total - o.paid;
      o.status = o.balance <= 0 ? "Paid" : o.paid > 0 ? "Partial" : "Unpaid";
    }
    if (m === "sales") o.total = (Number(o.qty) || 0) * (Number(o.unitPrice) || 0);
    if (m === "payroll") o.net = (Number(o.basic) || 0) + (Number(o.allowances) || 0) - (Number(o.deductions) || 0);
    return o;
  }

  function recalcBill(billId) {
    const bill = (db.billing || []).find((b) => String(b.id) === String(billId));
    if (!bill) return;
    bill.paid = (db.payments || []).filter((p) => String(p.bill) === String(billId) && p.status === "Active")
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    compute("billing", bill);
  }

  function setBed(bedId, status) {
    const bed = (db.beds || []).find((b) => String(b.id) === String(bedId));
    if (bed) bed.status = status;
  }

  function syncAdmissionBed(adm) {
    if (!adm.bed) return;
    setBed(adm.bed, adm.status === "Admitted" ? "Occupied" : "Available");
  }

  function syncSaleStock(sale, reversing) {
    const med = (db.medicines || []).find((x) => String(x.id) === String(sale.medicine));
    if (!med) return;
    med.stock = reversing ? (Number(med.stock) || 0) + (Number(sale.qty) || 0)
                          : (Number(med.stock) || 0) - (Number(sale.qty) || 0);
  }

  function audit(action, m, detail) {
    db.auditlog = db.auditlog || [];
    db.auditlog.push({
      id: (db.seq.auditlog = (db.seq.auditlog || 0) + 1),
      createdAt: new Date().toISOString(),
      ts: new Date().toISOString(),
      user: (localStorage.getItem("hms_session") ? JSON.parse(localStorage.getItem("hms_session")).name : "guest"),
      action: action, module: m, detail: detail
    });
  }

  /* ---- public API (same shape a REST API would have) ---- */
  function list(m, opts) {
    opts = opts || {};
    let rows = (db[m] || []).slice();
    const def = mod(m);
    if (opts.search) {
      const q = opts.search.toLowerCase();
      rows = rows.filter((r) => def.fields.some((f) => String(display(m, r, f)).toLowerCase().indexOf(q) !== -1));
    }
    if (opts.filterField && opts.filterVal) {
      rows = rows.filter((r) => String(r[opts.filterField]) === String(opts.filterVal) ||
        (def.fields.find((f) => f.name === opts.filterField) || {}).type === "ref" && String(r[opts.filterField]) === String(opts.filterVal));
    }
    if (opts.sort) {
      const f = def.fields.find((x) => x.name === opts.sort);
      rows.sort((a, b) => {
        let av = f ? display(m, a, f) : a[opts.sort], bv = f ? display(m, b, f) : b[opts.sort];
        if (!isNaN(Number(av)) && !isNaN(Number(bv))) return (Number(av) - Number(bv)) * opts.dir;
        return String(av).localeCompare(String(bv)) * opts.dir;
      });
    }
    const total = rows.length;
    const per = opts.perPage || 8;
    const pages = Math.max(1, Math.ceil(total / per));
    const page = Math.min(Math.max(1, opts.page || 1), pages);
    return { rows: rows.slice((page - 1) * per, page * per), total: total, page: page, pages: pages };
  }
  function get(m, id) { return (db[m] || []).find((r) => String(r.id) === String(id)); }
  function all(m) { return (db[m] || []).slice(); }
  function options(m) { return all(m).map((r) => ({ id: r.id, label: r[mod(m).refLabel || "name"] })); }

  function create(m, obj) {
    obj.id = (db.seq[m] = (db.seq[m] || 0) + 1);
    obj.createdAt = new Date().toISOString();
    compute(m, obj);
    db[m].push(obj);
    if (m === "sales") syncSaleStock(obj, false);
    if (m === "payments") recalcBill(obj.bill);
    if (m === "admissions") syncAdmissionBed(obj);
    audit("CREATE", m, JSON.stringify(obj).slice(0, 120));
    save();
    return obj;
  }
  function update(m, id, changes) {
    const rec = get(m, id); if (!rec) return null;
    Object.assign(rec, changes);
    compute(m, rec);
    if (m === "sales") syncSaleStock(rec, false); // stock follows the new quantity
    if (m === "payments") recalcBill(rec.bill);
    if (m === "admissions") syncAdmissionBed(rec);
    audit("UPDATE", m, "record #" + id);
    save();
    return rec;
  }
  // Financial records are never erased: they are Cancelled/Reversed with a reason.
  function remove(m, id, reason) {
    const rec = get(m, id); if (!rec) return false;
    if (isFinancial(m)) {
      rec.status = (m === "billing") ? "Cancelled" : "Reversed";
      rec.reason = reason || "";
      if (m === "sales") syncSaleStock(rec, true);
      if (m === "payments") recalcBill(rec.bill);
      audit("REVERSE", m, "record #" + id + " — " + (reason || "no reason given"));
    } else {
      if (m === "admissions") { rec.status = "Discharged"; syncAdmissionBed(rec); }
      db[m] = db[m].filter((r) => String(r.id) !== String(id));
      audit("DELETE", m, "record #" + id);
    }
    save();
    return true;
  }
  function exportJSON() { return JSON.stringify(db, null, 2); }
  function importJSON(text) {
    const data = JSON.parse(text);
    if (!data || !data.patients) throw new Error("File does not look like an HMS backup.");
    db = data; save(); return true;
  }
  function resetDemo() { db = seed(); save(); }

  load();
  return { list: list, get: get, all: all, options: options, create: create, update: update, remove: remove,
           display: display, isFinancial: isFinancial, exportJSON: exportJSON, importJSON: importJSON,
           resetDemo: resetDemo, labelOf: labelOf };
})();