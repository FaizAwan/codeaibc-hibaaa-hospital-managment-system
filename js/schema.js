/* schema.js — module definitions, part 1 (front desk, clinical, nursing).
   Every field: name, label, type, required, options (select), module (ref),
   flt (usable as filter), computed (read-only, calculated in data.js). */
const MODULES = {};
const GROUPS = ["Front desk", "Clinical", "Nursing & wards", "Pharmacy", "Laboratory", "Finance", "HR & staff", "Operations", "SaaS"];
const ROLE_MODULES = {
  admin: null, /* null = all modules */
  super: null,
  doctor: ["patients", "appointments", "opd", "emergency", "prescriptions", "labreports", "radiology", "surgeries", "admissions", "beds", "wardss"],
  nurse: ["patients", "beds", "admissions", "nurses", "roster", "attendance", "wardss"],
  receptionist: ["patients", "appointments", "opd", "emergency", "billing", "payments", "ambulances", "contact"],
  patient: ["appointments", "billing", "labreports", "prescriptions"]
};

MODULES.patients = {
  title: "Patients", group: "Front desk", refLabel: "name",
  fields: [
    { name: "name", label: "Full name", type: "text", required: true },
    { name: "phone", label: "Phone", type: "text", required: true },
    { name: "email", label: "Email", type: "email" },
    { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
    { name: "dob", label: "Date of birth", type: "date" },
    { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"] },
    { name: "address", label: "Address", type: "text" }
  ]
};
MODULES.appointments = {
  title: "Appointments", group: "Front desk",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true, flt: true },
    { name: "doctor", label: "Doctor", type: "ref", module: "doctors", required: true, flt: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "time", label: "Time", type: "time", required: true },
    { name: "status", label: "Status", type: "select", options: ["Scheduled", "Completed", "Cancelled"], flt: true },
    { name: "notes", label: "Notes", type: "textarea" }
  ]
};
MODULES.opd = {
  title: "OPD visits", group: "Front desk", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "doctor", label: "Doctor", type: "ref", module: "doctors", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "complaint", label: "Complaint", type: "text", required: true },
    { name: "diagnosis", label: "Diagnosis", type: "text" },
    { name: "fee", label: "Fee (PKR)", type: "number", min: 0 },
    { name: "status", label: "Status", type: "select", options: ["Waiting", "Completed"], flt: true }
  ]
};
MODULES.emergency = {
  title: "Emergency cases", group: "Front desk", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "arrivalTime", label: "Arrival time", type: "time", required: true },
    { name: "condition", label: "Condition", type: "text", required: true },
    { name: "triage", label: "Triage", type: "select", options: ["Critical", "Serious", "Stable"], flt: true },
    { name: "status", label: "Status", type: "select", options: ["Waiting", "Admitted", "Discharged"], flt: true }
  ]
};
MODULES.doctors = {
  title: "Doctors", group: "Clinical", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "department", label: "Department", type: "ref", module: "departments", required: true, flt: true },
    { name: "specialization", label: "Specialization", type: "text" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "fee", label: "Fee (PKR)", type: "number", min: 0 },
    { name: "status", label: "Status", type: "select", options: ["Active", "On Leave"], flt: true }
  ]
};
MODULES.departments = {
  title: "Departments", group: "Clinical", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "description", label: "Description", type: "text" },
    { name: "location", label: "Location", type: "text" }
  ]
};
MODULES.prescriptions = {
  title: "Prescriptions", group: "Clinical", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "doctor", label: "Doctor", type: "ref", module: "doctors", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "medicines", label: "Medicines (one per line)", type: "textarea", required: true },
    { name: "advice", label: "Advice", type: "textarea" }
  ]
};
MODULES.surgeries = {
  title: "Surgeries", group: "Clinical", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "surgeon", label: "Surgeon", type: "ref", module: "doctors", required: true },
    { name: "type", label: "Procedure", type: "text", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "otRoom", label: "OT room", type: "text" },
    { name: "status", label: "Status", type: "select", options: ["Scheduled", "Completed", "Cancelled"], flt: true }
  ]
};
MODULES.radiology = {
  title: "Radiology / imaging", group: "Clinical", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "type", label: "Imaging type", type: "select", options: ["X-ray", "CT Scan", "MRI", "Ultrasound", "ECG"], flt: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "findings", label: "Findings", type: "textarea" },
    { name: "status", label: "Status", type: "select", options: ["Scheduled", "Completed"], flt: true }
  ]
};
MODULES.wardss = {
  title: "Wards", group: "Nursing & wards", key: "wards", refLabel: "name",
  fields: [
    { name: "name", label: "Ward name", type: "text", required: true },
    { name: "department", label: "Department", type: "ref", module: "departments", required: true },
    { name: "capacity", label: "Capacity (beds)", type: "number", min: 1, required: true },
    { name: "floor", label: "Floor", type: "text" }
  ]
};
MODULES.beds = {
  title: "Wards & beds", group: "Nursing & wards", refLabel: "number",
  fields: [
    { name: "ward", label: "Ward", type: "ref", module: "wards", required: true, flt: true },
    { name: "number", label: "Bed number", type: "text", required: true },
    { name: "status", label: "Status", type: "select", options: ["Available", "Occupied", "Maintenance"], flt: true }
  ]
};
MODULES.admissions = {
  title: "Admissions (IPD)", group: "Nursing & wards", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "bed", label: "Bed", type: "ref", module: "beds", required: true, flt: true },
    { name: "doctor", label: "Consultant", type: "ref", module: "doctors", required: true },
    { name: "admitDate", label: "Admit date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Admitted", "Discharged"], flt: true },
    { name: "dischargeDate", label: "Discharge date", type: "date" },
    { name: "notes", label: "Notes", type: "textarea" }
  ]
};
MODULES.nurses = {
  title: "Nurses", group: "Nursing & wards", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "ward", label: "Ward", type: "ref", module: "wards", required: true, flt: true },
    { name: "phone", label: "Phone", type: "text" },
    { name: "shift", label: "Shift", type: "select", options: ["Morning", "Evening", "Night"], flt: true }
  ]
};
MODULES.roster = {
  title: "Duty roster", group: "Nursing & wards", refLabel: "id",
  fields: [
    { name: "staff", label: "Staff member", type: "ref", module: "staff", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "shift", label: "Shift", type: "select", options: ["Morning", "Evening", "Night"], flt: true },
    { name: "ward", label: "Ward", type: "ref", module: "wards", required: true }
  ]
};
MODULES.attendance = {
  title: "Staff attendance", group: "Nursing & wards", refLabel: "id",
  fields: [
    { name: "staff", label: "Staff member", type: "ref", module: "staff", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Present", "Absent", "Leave"], flt: true },
    { name: "inTime", label: "In time", type: "time" },
    { name: "outTime", label: "Out time", type: "time" }
  ]
};