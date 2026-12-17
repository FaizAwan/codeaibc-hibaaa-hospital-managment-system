/* auth.js — DEMO ONLY login/signup with a role switcher, tenant dashboard and super admin panel.
   No real passwords are collected: any text is accepted and nothing is sent anywhere. */
const Auth = {
  login(main, esc) {
    const roles = ["admin", "doctor", "nurse", "receptionist", "patient", "super"];
    main.innerHTML = '<section class="section"><div class="wrap card" style="max-width:460px;margin:0 auto"><h1>Login (demo)</h1>' +
      '<p style="font-size:.9rem;color:var(--muted)">This is a demo. Do NOT enter a real password — any text works and nothing is sent to a server.</p>' +
      '<form id="lForm" novalidate>' +
      '<div class="field"><label for="lName">Display name</label><input id="lName" required><span class="err"></span></div>' +
      '<div class="field"><label for="lEmail">Email</label><input id="lEmail" type="email" required><span class="err"></span></div>' +
      '<div class="field"><label for="lRole">Role</label><select id="lRole">' + roles.map((r) => "<option>" + r + "</option>").join("") + "</select></div>" +
      '<div class="field"><label for="lPass">Password (demo only)</label><input id="lPass" type="password" placeholder="anything works"><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Enter demo</button></form>' +
      '<p style="margin-top:12px">No account? <a href="#/signup">Sign up</a> (also a demo).</p></div></section>';
    document.getElementById("lForm").onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById("lName").value.trim();
      const email = document.getElementById("lEmail").value.trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { App.toast("Please enter a name and a valid email.", "err"); return; }
      localStorage.setItem("hms_session", JSON.stringify({ name: name, email: email, role: document.getElementById("lRole").value }));
      App.toast("Welcome, " + name + ".");
      location.hash = "#/dashboard";
    };
  },
  signup(main, esc) {
    main.innerHTML = '<section class="section"><div class="wrap card" style="max-width:460px;margin:0 auto"><h1>Sign up (demo)</h1>' +
      '<p style="font-size:.9rem;color:var(--muted)">Demo only: no real account is created and no card details are ever requested.</p>' +
      '<form id="sForm" novalidate>' +
      '<div class="field"><label for="sHosp">Hospital / clinic name</label><input id="sHosp" required><span class="err"></span></div>' +
      '<div class="field"><label for="sName">Your name</label><input id="sName" required><span class="err"></span></div>' +
      '<div class="field"><label for="sEmail">Email</label><input id="sEmail" type="email" required><span class="err"></span></div>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Create demo workspace</button></form>' +
      '<p style="margin-top:12px">Already trying the demo? <a href="#/login">Login</a></p></div></section>';
    document.getElementById("sForm").onsubmit = (e) => {
      e.preventDefault();
      const hosp = document.getElementById("sHosp").value.trim();
      const name = document.getElementById("sName").value.trim();
      const email = document.getElementById("sEmail").value.trim();
      if (!hosp || !name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { App.toast("Please fill all fields with a valid email.", "err"); return; }
      HMS.create("tenants", { name: hosp, subdomain: hosp.toLowerCase().replace(/[^a-z0-9]+/g, "-"), plan: 1, status: "Active" });
      localStorage.setItem("hms_session", JSON.stringify({ name: name, email: email, role: "admin" }));
      App.toast("Demo workspace created for " + hosp + ".");
      location.hash = "#/dashboard";
    };
  },
  tenant(main, esc) {
    const s = App.session();
    if (!s) { location.hash = "#/login"; return; }
    const subs = HMS.all("subscriptions");
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Tenant dashboard</h1>' +
      '<div class="kpis">' +
      kpi(HMS.all("tenants").length, "Tenants") + kpi(subs.filter((x) => x.status === "Active").length, "Active subscriptions") +
      kpi(HMS.all("users").length, "User accounts") + kpi("PKR 6,000", "Plan price / month") + "</div>" +
      '<div class="card"><h2>Subscriptions</h2><div class="table-wrap"><table><thead><tr><th>Tenant</th><th>Plan</th><th>Start</th><th>End</th><th>Status</th></tr></thead><tbody>' +
      subs.map((x) => "<tr><td>" + esc(HMS.labelOf("tenants", x.tenant)) + "</td><td>" + esc(HMS.labelOf("plans", x.plan)) + "</td><td>" + esc(x.startDate) + "</td><td>" + esc(x.endDate) + "</td><td><span class=\"tag " + (x.status === "Active" ? "ok" : "warn") + "\">" + esc(x.status) + "</span></td></tr>").join("") +
      '</tbody></table></div><p style="margin-top:12px"><a class="btn" href="#/m/subscriptions">Manage subscriptions</a> <a class="btn" href="#/m/tenants">Manage tenants</a></p></div></div></section>';
  },
  super(main, esc) {
    const s = App.session();
    if (!s || (s.role !== "super" && s.role !== "admin")) { App.toast("Login with the super admin role to see this panel.", "err"); location.hash = "#/login"; return; }
    const rev = HMS.all("subpayments").filter((p) => p.status === "Active").reduce((t, p) => t + Number(p.amount || 0), 0);
    main.innerHTML = '<section class="section"><div class="wrap"><h1>Super admin panel</h1>' +
      '<div class="kpis">' + kpi(HMS.all("tenants").length, "Tenants") + kpi(HMS.all("plans").length, "Plans") +
      kpi(rev, "Subscription revenue (PKR)") + kpi(HMS.all("auditlog").length, "Audit entries") + "</div>" +
      '<div class="grid-3">' +
      ["tenants", "plans", "subscriptions", "subpayments", "users", "auditlog"].map((m) =>
        '<div class="card"><h3>' + esc(MODULES[m].title) + '</h3><a class="btn btn-sm btn-primary" href="#/m/' + m + '">Open module</a></div>').join("") +
      '</div><p style="margin-top:16px"><a class="btn" href="#/dashboard">Back to dashboard</a></p></div></section>';
  }
};