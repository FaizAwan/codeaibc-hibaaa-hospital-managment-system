/* public.js — public marketing pages, pricing, contact form and the DYNAMIC upgrade page. */
const Public = {
  home(main, esc) {
    main.innerHTML =
      '<section class="hero"><h1>Run your whole hospital from one calm screen.</h1>' +
      "<p>Sehat HMS keeps patients, doctors, wards, pharmacy, lab and billing in one place — from the front desk to the discharge summary.</p>" +
      '<div class="cta"><a class="btn btn-primary" href="#/login">Try the demo</a><a class="btn" href="#/pricing">See pricing</a></div></section>' +
      '<section class="section alt"><div class="wrap grid-3">' +
      [["Front desk", "Register patients, book appointments, run OPD tokens and log emergency triage."],
       ["Wards & pharmacy", "Track beds, admissions, medicine stock that updates with every sale."],
       ["Finance & lab", "Invoices that total themselves, payments, lab reports and printable documents."]]
        .map((c) => '<div class="card"><h3>' + c[0] + "</h3><p>" + c[1] + "</p></div>").join("") +
      '</div></section>';
  },
  about(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap"><h1>About Sehat HMS</h1>' +
      "<p>Sehat HMS is a hospital management system built for clinics and hospitals in Pakistan. It covers the full journey: a patient registers at the front desk, sees a doctor in OPD or gets admitted to a ward, receives medicines and lab tests, and leaves with a clear bill.</p>" +
      "<p>This demo runs entirely in your browser so you can try every module safely. When you are ready, the same design can be connected to a live server with real logins.</p></div></section>";
  },
  features(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Features</h1><div class="grid-3">' +
      [["38 modules", "Patients to payroll — every module has full create, view, edit and remove."],
       ["Correct numbers", "Bill totals, bed occupancy and medicine stock always stay consistent."],
       ["Roles", "Admin, doctor, nurse, receptionist, patient and super admin views."],
       ["Printable reports", "Bills, prescriptions, lab reports and discharge summaries."],
       ["Audit log", "Every create, edit and reversal is recorded automatically."],
       ["Your data", "Export or import everything as a JSON backup at any time."]]
        .map((f) => '<div class="card"><h3>' + f[0] + "</h3><p>" + f[1] + "</p></div>").join("") + "</div></div></section>";
  },
  services(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Services</h1><div class="grid-2">' +
      [["OPD & appointments", "Token flow from booking to completed visit, with doctor fees recorded."],
       ["IPD admissions", "Bed management that marks beds occupied on admission and frees them on discharge."],
       ["Pharmacy", "Stock, purchases and sales — selling medicine reduces stock automatically."],
       ["Laboratory & radiology", "Test catalogue, reports and imaging findings per patient."]]
        .map((c) => '<div class="card"><h3>' + c[0] + "</h3><p>" + c[1] + "</p></div>").join("") + "</div></div></section>";
  },
  pricing(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Pricing</h1>' +
      '<div class="price-card"><h2>Hospital Standard</h2><div class="amount">PKR 6,000<span style="font-size:1rem;color:var(--muted)"> / month</span></div>' +
      "<p>All 38 modules, up to 10 staff accounts, printable reports, JSON backup and email support.</p>" +
      '<a class="btn btn-primary" href="#/signup">Start the demo</a>' +
      '<p style="margin-top:12px;font-size:.85rem;color:var(--muted)">Demo checkout only — no card details are ever requested.</p></div></div></section>';
  },
  contact(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap card" style="max-width:560px;margin:0 auto"><h1>Contact us</h1>' +
      '<form id="cForm" novalidate>' +
      '<div class="field"><label for="cName">Your name</label><input id="cName" required><span class="err"></span></div>' +
      '<div class="field"><label for="cEmail">Email</label><input id="cEmail" type="email" required><span class="err"></span></div>' +
      '<div class="field"><label for="cSub">Subject</label><input id="cSub"></div>' +
      '<div class="field"><label for="cMsg">Message</label><textarea id="cMsg" required></textarea><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit">Send message</button></form></div></section>';
    document.getElementById("cForm").onsubmit = (e) => {
      e.preventDefault();
      const n = document.getElementById("cName").value.trim();
      const em = document.getElementById("cEmail").value.trim();
      const m = document.getElementById("cMsg").value.trim();
      if (!n || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || !m) { App.toast("Please fill name, a valid email and a message.", "err"); return; }
      HMS.create("contact", { name: n, email: em, subject: document.getElementById("cSub").value.trim(), message: m, date: new Date().toISOString().slice(0, 10), status: "New" });
      e.target.reset();
      App.toast("Message saved. Our team will read it in the Contact messages module.");
    };
  },
  upgrade(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Do you want to make this DYNAMIC?</h1>' +
      '<div class="card"><h2>Where your data lives right now</h2>' +
      "<p>Everything you enter in this demo is saved only in <strong>this browser</strong>, using localStorage. Clearing browser data, using another device, or another person opening the site will not see your records. There are no real logins yet — the login screen accepts anything.</p>" +
      "<h2>The next step: Python and PostgreSQL</h2>" +
      "<p>To make the system dynamic — real logins, many users at the same time, and data safe on a server — the storage layer is replaced by a Python backend and a PostgreSQL database. The screens stay the same because they already talk only to the data.js functions.</p>" +
      "<h3>Upgrade steps</h3><ol>" +
      "<li><strong>Database:</strong> create PostgreSQL tables for each module (patients, appointments, billing…) with proper keys and relationships.</li>" +
      "<li><strong>Backend:</strong> build a Python (Flask or FastAPI) API with the same list / get / create / update / remove actions data.js has today.</li>" +
      "<li><strong>Real authentication:</strong> hashed passwords, login sessions or tokens, and one account per staff member.</li>" +
      "<li><strong>Roles on the server:</strong> check permissions in every API call, not only in the menu.</li>" +
      "<li><strong>Swap the storage layer:</strong> point data.js functions at the API (fetch calls) — no screen needs rewriting.</li>" +
      "<li><strong>Deploy:</strong> host the API and database, then publish the front end.</li></ol>" +
      '<p><a class="btn btn-primary" href="#/dashboard">Back to dashboard</a></p></div></div></section>';
  }
};