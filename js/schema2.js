/* schema2.js — module definitions, part 2 (pharmacy, lab, finance, HR, operations, SaaS).
   Merged into the same MODULES object from schema.js. */
MODULES.medicines = {
  title: "Medicines", group: "Pharmacy", refLabel: "name",
  fields: [
    { name: "name", label: "Medicine", type: "text", required: true },
    { name: "category", label: "Category", type: "text", flt: true },
    { name: "unitPrice", label: "Unit price (PKR)", type: "number", min: 0, required: true },
    { name: "stock", label: "Stock (units)", type: "number", min: 0, required: true },
    { name: "reorderLevel", label: "Reorder level", type: "number", min: 0 },
    { name: "supplier", label: "Supplier", type: "text" }
  ]
};
MODULES.stock = {
  title: "Stock / inventory", group: "Pharmacy", refLabel: "id",
  fields: [
    { name: "medicine", label: "Medicine", type: "ref", module: "medicines", required: true, flt: true },
    { name: "type", label: "Type", type: "select", options: ["Purchase", "Adjustment"], flt: true },
    { name: "qty", label: "Quantity", type: "number", min: 1, required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "note", label: "Note", type: "text" }
  ]
};
MODULES.sales = {
  title: "Medicine sales", group: "Pharmacy", refLabel: "id", financial: true,
  fields: [
    { name: "medicine", label: "Medicine", type: "ref", module: "medicines", required: true, flt: true },
    { name: "patient", label: "Patient (optional)", type: "ref", module: "patients" },
    { name: "qty", label: "Quantity", type: "number", min: 1, required: true },
    { name: "unitPrice", label: "Unit price (PKR)", type: "number", min: 0, required: true },
    { name: "total", label: "Total (PKR)", type: "number", computed: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"], computed: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.labtests = {
  title: "Lab tests", group: "Laboratory", refLabel: "name",
  fields: [
    { name: "name", label: "Test name", type: "text", required: true },
    { name: "category", label: "Category", type: "text", flt: true },
    { name: "price", label: "Price (PKR)", type: "number", min: 0 },
    { name: "sampleType", label: "Sample type", type: "select", options: ["Blood", "Urine", "Swab", "Other"] }
  ]
};
MODULES.labreports = {
  title: "Lab reports", group: "Laboratory", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "test", label: "Test", type: "ref", module: "labtests", required: true, flt: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "result", label: "Result", type: "textarea" },
    { name: "status", label: "Status", type: "select", options: ["Pending", "Completed"], flt: true }
  ]
};
MODULES.billing = {
  title: "Billing / invoices", group: "Finance", refLabel: "id", financial: true,
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "consultation", label: "Consultation (PKR)", type: "number", min: 0 },
    { name: "labCharges", label: "Lab charges (PKR)", type: "number", min: 0 },
    { name: "pharmacyCharges", label: "Pharmacy (PKR)", type: "number", min: 0 },
    { name: "roomCharges", label: "Room (PKR)", type: "number", min: 0 },
    { name: "discount", label: "Discount (PKR)", type: "number", min: 0 },
    { name: "total", label: "Total (PKR)", type: "number", computed: true },
    { name: "paid", label: "Paid (PKR)", type: "number", computed: true },
    { name: "balance", label: "Balance (PKR)", type: "number", computed: true },
    { name: "status", label: "Status", type: "select", options: ["Unpaid", "Partial", "Paid", "Cancelled"], computed: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.payments = {
  title: "Payments", group: "Finance", refLabel: "id", financial: true,
  fields: [
    { name: "bill", label: "Invoice", type: "ref", module: "billing", required: true, flt: true },
    { name: "amount", label: "Amount (PKR)", type: "number", min: 1, required: true },
    { name: "method", label: "Method", type: "select", options: ["Cash", "Card", "Bank Transfer"], flt: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"], computed: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.insurance = {
  title: "Insurance claims", group: "Finance", refLabel: "id",
  fields: [
    { name: "patient", label: "Patient", type: "ref", module: "patients", required: true },
    { name: "provider", label: "Provider", type: "text", required: true },
    { name: "policyNo", label: "Policy number", type: "text" },
    { name: "claimAmount", label: "Claim amount (PKR)", type: "number", min: 0 },
    { name: "status", label: "Status", type: "select", options: ["Submitted", "Approved", "Rejected"], flt: true },
    { name: "claimDate", label: "Claim date", type: "date" }
  ]
};
MODULES.packages = {
  title: "Health packages", group: "Finance", refLabel: "name",
  fields: [
    { name: "name", label: "Package name", type: "text", required: true },
    { name: "price", label: "Price (PKR)", type: "number", min: 0, required: true },
    { name: "tests", label: "Included tests", type: "textarea" },
    { name: "duration", label: "Duration", type: "text" }
  ]
};
MODULES.expenses = {
  title: "Expenses", group: "Finance", refLabel: "id", financial: true,
  fields: [
    { name: "category", label: "Category", type: "select", options: ["Utilities", "Supplies", "Salaries", "Maintenance", "Other"], required: true, flt: true },
    { name: "description", label: "Description", type: "text", required: true },
    { name: "amount", label: "Amount (PKR)", type: "number", min: 1, required: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"], computed: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.payroll = {
  title: "Payroll", group: "HR & staff", refLabel: "id", financial: true,
  fields: [
    { name: "staff", label: "Staff member", type: "ref", module: "staff", required: true },
    { name: "month", label: "Month (YYYY-MM)", type: "text", required: true },
    { name: "basic", label: "Basic (PKR)", type: "number", min: 0, required: true },
    { name: "allowances", label: "Allowances (PKR)", type: "number", min: 0 },
    { name: "deductions", label: "Deductions (PKR)", type: "number", min: 0 },
    { name: "net", label: "Net pay (PKR)", type: "number", computed: true },
    { name: "status", label: "Status", type: "select", options: ["Pending", "Paid", "Reversed"], flt: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.staff = {
  title: "Staff", group: "HR & staff", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "role", label: "Role", type: "select", options: ["Nurse", "Lab Technician", "Receptionist", "Pharmacist", "Admin", "Other"], flt: true },
    { name: "department", label: "Department", type: "ref", module: "departments" },
    { name: "phone", label: "Phone", type: "text" },
    { name: "email", label: "Email", type: "email" },
    { name: "salary", label: "Salary (PKR)", type: "number", min: 0 },
    { name: "joinDate", label: "Join date", type: "date" }
  ]
};
MODULES.users = {
  title: "Users & roles", group: "HR & staff", refLabel: "name",
  fields: [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "role", label: "Role", type: "select", options: ["admin", "doctor", "nurse", "receptionist", "patient"], required: true, flt: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Disabled"], flt: true }
  ]
};
MODULES.ambulances = {
  title: "Ambulances", group: "Operations", refLabel: "vehicleNo",
  fields: [
    { name: "vehicleNo", label: "Vehicle number", type: "text", required: true },
    { name: "driver", label: "Driver", type: "text", required: true },
    { name: "phone", label: "Phone", type: "text" },
    { name: "status", label: "Status", type: "select", options: ["Available", "On Duty", "Maintenance"], flt: true }
  ]
};
MODULES.bloodbank = {
  title: "Blood bank", group: "Operations", refLabel: "bloodGroup",
  fields: [
    { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"], required: true, flt: true },
    { name: "units", label: "Units", type: "number", min: 0, required: true },
    { name: "donorName", label: "Donor / source", type: "text" },
    { name: "expiryDate", label: "Expiry date", type: "date" },
    { name: "status", label: "Status", type: "select", options: ["Available", "Low", "Expired"], flt: true }
  ]
};
MODULES.branches = {
  title: "Branches", group: "Operations", refLabel: "name",
  fields: [
    { name: "name", label: "Branch name", type: "text", required: true },
    { name: "city", label: "City", type: "text", required: true },
    { name: "phone", label: "Phone", type: "text" },
    { name: "address", label: "Address", type: "text" }
  ]
};
MODULES.contact = {
  title: "Contact messages", group: "Operations", refLabel: "id",
  fields: [
    { name: "name", label: "From", type: "text", required: true },
    { name: "email", label: "Email", type: "email", required: true },
    { name: "subject", label: "Subject", type: "text" },
    { name: "message", label: "Message", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date" },
    { name: "status", label: "Status", type: "select", options: ["New", "Replied"], flt: true }
  ]
};
MODULES.notifications = {
  title: "Notifications", group: "Operations", refLabel: "title",
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "message", label: "Message", type: "textarea", required: true },
    { name: "date", label: "Date", type: "date" },
    { name: "read", label: "Read", type: "checkbox" }
  ]
};
MODULES.settings = {
  title: "Settings", group: "Operations", refLabel: "key",
  fields: [
    { name: "key", label: "Setting", type: "text", required: true },
    { name: "value", label: "Value", type: "text", required: true }
  ]
};
MODULES.auditlog = {
  title: "Audit log", group: "Operations", refLabel: "id", readOnly: true,
  fields: [
    { name: "ts", label: "When", type: "text" },
    { name: "user", label: "User", type: "text", flt: true },
    { name: "action", label: "Action", type: "text", flt: true },
    { name: "module", label: "Module", type: "text", flt: true },
    { name: "detail", label: "Detail", type: "text" }
  ]
};
MODULES.tenants = {
  title: "Tenants", group: "SaaS", refLabel: "name",
  fields: [
    { name: "name", label: "Hospital / clinic", type: "text", required: true },
    { name: "subdomain", label: "Subdomain", type: "text", required: true },
    { name: "plan", label: "Plan", type: "ref", module: "plans", required: true, flt: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Suspended"], flt: true }
  ]
};
MODULES.plans = {
  title: "Plans", group: "SaaS", refLabel: "name",
  fields: [
    { name: "name", label: "Plan name", type: "text", required: true },
    { name: "price", label: "Price (PKR / month)", type: "number", min: 0, required: true },
    { name: "features", label: "Features", type: "textarea" }
  ]
};
MODULES.subscriptions = {
  title: "Subscriptions", group: "SaaS", refLabel: "id", financial: true,
  fields: [
    { name: "tenant", label: "Tenant", type: "ref", module: "tenants", required: true, flt: true },
    { name: "plan", label: "Plan", type: "ref", module: "plans", required: true },
    { name: "startDate", label: "Start date", type: "date", required: true },
    { name: "endDate", label: "End date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Expired", "Reversed"], flt: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
MODULES.subpayments = {
  title: "Subscription payments", group: "SaaS", refLabel: "id", financial: true,
  fields: [
    { name: "subscription", label: "Subscription", type: "ref", module: "subscriptions", required: true, flt: true },
    { name: "amount", label: "Amount (PKR)", type: "number", min: 1, required: true },
    { name: "method", label: "Method", type: "select", options: ["Bank Transfer", "Card", "Cash"], flt: true },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "status", label: "Status", type: "select", options: ["Active", "Reversed"], computed: true },
    { name: "reason", label: "Reason", type: "text", computed: true }
  ]
};
/* "Wards" module stores its rows under the key "wards" (data.js seed uses that key). */
MODULES.wardss.key = "wards";