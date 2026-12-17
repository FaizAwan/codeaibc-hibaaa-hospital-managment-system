/* app.js — hash router, sidebar, generic CRUD screens (list, form, detail, delete). */
(function () {
  const main = document.getElementById("main");
  const sidebar = document.getElementById("sidebar");
  const modalRoot = document.getElementById("modalRoot");
  const state = { search: "", filterField: "", filterVal: "", sort: null, dir: 1, page: 1 };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function session() {
    try { return JSON.parse(localStorage.getItem("hms_session")); } catch (e) { return null; }
  }
  function toast(msg, kind) {
    const t = document.createElement("div");
    t.className = "toast " + (kind || "ok");
    t.textContent = msg;
    document.getElementById("toastRoot").appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }
  function closeModal() { modalRoot.innerHTML = ""; }
  function modal(html) {
    modalRoot.innerHTML = '<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">' + html + "</div></div>";
    modalRoot.querySelector(".modal-backdrop").addEventListener("click", (e) => { if (e.target.classList.contains("modal-backdrop")) closeModal(); });
  }

  /* ---------- session + chrome ---------- */
  function allowedModules() {
    const s = session();
    if (!s) return [];
    const allow = ROLE_MODULES[s.role];
    return Object.keys(MODULES).filter((k) => !allow || allow.indexOf(k) !== -1);
  }
  function renderChrome() {
    const s = session();
    const box = document.getElementById("sessionBox");
    box.innerHTML = s
      ? '<span class="tag info">' + esc(s.name) + " · " + esc(s.role) + '</span> <button class="btn btn-sm" id="logoutBtn">Log out</button>'
      : '<a class="btn btn-sm btn-primary" href="#/login">Login</a>';
    const lo = document.getElementById("logoutBtn");
    if (lo) lo.onclick = () => { localStorage.removeItem("hms_session"); renderChrome(); location.hash = "#/home"; };
    const nav = document.getElementById("publicNav");
    const pub = [["#/home", "Home"], ["#/about", "About"], ["#/features", "Features"], ["#/services", "Services"], ["#/contact", "Contact"], ["#/pricing", "Pricing"]];
    nav.innerHTML = pub.map((p) => '<a href="' + p[0] + '">' + p[1] + "</a>").join("") +
      (s ? '<a href="#/dashboard">Dashboard</a>' : "");
    // Sidebar grouped by topic, filtered by role.
    if (s) {
      const allow = allowedModules();
      sidebar.innerHTML = GROUPS.map((g) => {
        const mods = allow.filter((k) => MODULES[k].group === g);
        if (!mods.length) return "";
        return '<div class="side-group"><h3>' + g + "</h3>" +
          (g === GROUPS[0] ? '<a href="#/dashboard">Dashboard</a><a href="#/reports">Printable reports</a><a href="#/tenant">Tenant dashboard</a><a href="#/super">Super admin panel</a>' : "") +
          mods.map((k) => '<a href="#/m/' + k + '">' + MODULES[k].title + "</a>").join("") +
          "</div>";
      }).join("");
    } else {
      sidebar.innerHTML = "";
    }
  }

  /* ---------- router ---------- */
  function route() {
    const h = location.hash || "#/home";
    renderChrome();
    const parts = h.slice(2).split("/");
    sidebar.querySelectorAll("a").forEach((a) => a.classList.toggle("active", h === a.getAttribute("href")));
    if (parts[0] === "m" && MODULES[parts[1]]) return renderModule(parts[1]);
    if (parts[0] === "dashboard") return renderDashboard();
    if (parts[0] === "reports") return renderReports();
    if (parts[0] === "upgrade") return Public.upgrade(main, esc);
    if (Public[parts[0]]) return Public[parts[0]](main, esc);
    if (Auth[parts[0]]) return Auth[parts[0]](main, esc);
    return Public.home(main, esc);
  }

  /* ---------- module CRUD screen ---------- */
  function renderModule(key) {
    const def = MODULES[key];
    const s = session();
    if (!s) { main.innerHTML = '<div class="card"><h1>Please log in</h1><p><a href="#/login">Login</a> to open hospital modules.</p></div>'; return; }
    if (def.roles && def.roles.indexOf(s.role) === -1) { main.innerHTML = '<div class="card"><h1>Not available</h1><p>This module is not available for the ' + esc(s.role) + ' role in this demo.</p></div>'; return; }
    state.search = ""; state.filterField = ""; state.filterVal = ""; state.page = 1; state.sort = null;
    const fltField = def.fields.find((f) => f.flt);
    const listCols = def.fields.slice(0, 5);
    main.innerHTML =
      '<div class="page-head"><div><h1>' + esc(def.title) + "</h1>" +
      "<p>" + (def.readOnly ? "Read-only record of every change made in the system." : "Create, view, edit and remove " + esc(def.title.toLowerCase()) + ".") + "</p></div>" +
      (def.readOnly ? "" : '<button class="btn btn-primary" id="addBtn">+ New ' + esc(def.title.replace(/s$/, "")) + "</button>") + "</div>" +
      '<div class="toolbar">' +
      '<input id="q" type="search" placeholder="Search…" aria-label="Search ' + esc(def.title) + '" style="max-width:260px">' +
      (fltField ? '<select id="flt" aria-label="Filter by ' + esc(fltField.label) + '"><option value="">All</option>' +
        (fltField.type === "ref" ? HMS.options(fltField.module).map((o) => '<option value="' + o.id + '">' + esc(o.label) + "</option>").join("")
          : fltField.options.map((o) => "<option>" + esc(o) + "</option>").join("")) + "</select>" : "") +
      "</div>" +
      '<div id="tbl"></div>' +
      (key === "settings" ? settingsPanel() : "");
    document.getElementById("q").addEventListener("input", (e) => { state.search = e.target.value; state.page = 1; drawTable(); });
    const flt = document.getElementById("flt");
    if (flt) flt.addEventListener("change", (e) => { state.filterField = fltField.name; state.filterVal = e.target.value; state.page = 1; drawTable(); });
    const add = document.getElementById("addBtn");
    if (add) add.onclick = () => openForm(key, null);
    function drawTable() {
      const res = HMS.list(key, { search: state.search, filterField: state.filterField, filterVal: state.filterVal, sort: state.sort, dir: state.dir, page: state.page });
      const tbl = document.getElementById("tbl");
      if (!res.total) {
        tbl.innerHTML = '<div class="card empty"><p><strong>No ' + esc(def.title.toLowerCase()) + " yet.</strong></p><p>" +
          (def.readOnly ? "Actions will appear here as you use the system." : "Use the “New” button to add the first record.") + "</p></div>";
        return;
      }
      tbl.innerHTML = '<div class="table-wrap"><table><thead><tr>' +
        listCols.map((f) => '<th><button data-s="' + f.name + '">' + esc(f.label) + (state.sort === f.name ? (state.dir > 0 ? " ▲" : " ▼") : "") + "</button></th>").join("") +
        "<th>Actions</th></tr></thead><tbody>" +
        res.rows.map((r) => "<tr>" + listCols.map((f) => "<td>" + esc(HMS.display(key, r, f)) + "</td>").join("") +
          '<td class="actions"><button class="btn btn-sm" data-view="' + r.id + '">View</button>' +
          (def.readOnly ? "" : '<button class="btn btn-sm" data-edit="' + r.id + '">Edit</button>' +
          '<button class="btn btn-sm btn-danger" data-del="' + r.id + '">' + (def.financial ? "Cancel" : "Delete") + "</button>") +
          "</td></tr>").join("") +
        '</tbody></table></div><div class="pager"><span>Page ' + res.page + " of " + res.pages + " · " + res.total + " record(s)</span>" +
        '<button class="btn btn-sm" id="prev" ' + (res.page <= 1 ? "disabled" : "") + ">Prev</button>" +
        '<button class="btn btn-sm" id="next" ' + (res.page >= res.pages ? "disabled" : "") + ">Next</button></div>";
      tbl.querySelectorAll("th button").forEach((b) => b.onclick = () => {
        const f = b.dataset.s;
        state.dir = state.sort === f ? -state.dir : 1; state.sort = f; drawTable();
      });
      tbl.querySelectorAll("[data-view]").forEach((b) => b.onclick = () => openDetail(key, b.dataset.view));
      tbl.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => openForm(key, b.dataset.edit));
      tbl.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => confirmRemove(key, b.dataset.del));
      document.getElementById("prev").onclick = () => { state.page--; drawTable(); };
      document.getElementById("next").onclick = () => { state.page++; drawTable(); };
    }
    drawTable();
  }

  function settingsPanel() {
    return '<div class="card" style="margin-top:16px"><h2>Data tools</h2><p>All data lives in this browser only. Back it up or move it to another machine:</p>' +
      '<div class="toolbar"><button class="btn btn-primary" id="expBtn">Export JSON</button>' +
      '<label class="btn">Import JSON<input id="impFile" type="file" accept="application/json" hidden></label>' +
      '<button class="btn btn-danger" id="resetBtn">Reset demo data</button></div></div>';
  }
  function wireSettings() {
    const exp = document.getElementById("expBtn");
    if (!exp) return;
    exp.onclick = () => {
      const blob = new Blob([HMS.exportJSON()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "hms-data.json"; a.click();
      toast("Backup downloaded.");
    };
    document.getElementById("impFile").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { HMS.importJSON(r.result); toast("Data imported."); route(); } catch (err) { toast(err.message, "err"); } };
      r.readAsText(f);
    };
    document.getElementById("resetBtn").onclick = () => confirmBox("Reset demo data?", "This replaces all current browser data with the original sample data.", () => { HMS.resetDemo(); toast("Demo data restored."); route(); });
  }

  /* ---------- form (create / update) ---------- */
  function openForm(key, id) {
    const def = MODULES[key];
    const rec = id ? HMS.get(key, id) : {};
    const editable = def.fields.filter((f) => !f.computed);
    modal("<h2>" + (id ? "Edit " : "New ") + esc(def.title.replace(/s$/, "")) + "</h2>" +
      '<form id="frm" novalidate><div class="row">' +
      editable.map((f) => fieldHTML(f, rec)).join("") +
      def.fields.filter((f) => f.computed).map((f) =>
        '<div class="field"><label>' + esc(f.label) + '</label><input readonly value="' + esc(rec[f.name] != null ? rec[f.name] : "auto") + '"></div>').join("") +
      '</div><div class="form-foot"><button type="button" class="btn" id="cancel">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + (id ? "Save changes" : "Create") + "</button></div></form>");
    document.getElementById("cancel").onclick = closeModal;
    document.getElementById("frm").onsubmit = (e) => {
      e.preventDefault();
      const data = {}; let ok = true;
      editable.forEach((f) => {
        const el = document.getElementById("f_" + f.name);
        const wrap = el.closest(".field");
        wrap.classList.remove("invalid");
        let v = f.type === "checkbox" ? el.checked : el.value.trim();
        let err = "";
        if (f.required && (v === "" || v === undefined)) err = f.label + " is required.";
        else if (f.type === "number" && v !== "" && (isNaN(Number(v)) || (f.min != null && Number(v) < f.min))) err = "Enter a number" + (f.min != null ? " ≥ " + f.min : "") + ".";
        else if (f.type === "email" && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) err = "Enter a valid email.";
        if (err) { wrap.classList.add("invalid"); wrap.querySelector(".err").textContent = err; ok = false; }
        data[f.name] = f.type === "number" ? (v === "" ? 0 : Number(v)) : v;
      });
      if (!ok) { toast("Please fix the highlighted fields.", "err"); return; }
      // Selling more than stock is blocked so stock never goes negative.
      if (key === "sales" && !id) {
        const med = HMS.get("medicines", data.medicine);
        if (med && Number(data.qty) > Number(med.stock)) { toast("Only " + med.stock + " units of " + med.name + " in stock.", "err"); return; }
      }
      try {
        if (id) { HMS.update(key, id, data); toast("Record updated."); }
        else { HMS.create(key, data); toast("Record created."); }
        closeModal(); route();
      } catch (err) { toast("Could not save: " + err.message, "err"); }
    };
    // Auto-fill sale price from the selected medicine (only on the sales form).
    const medSel = document.getElementById("f_medicine");
    if (medSel && key === "sales") medSel.addEventListener("change", () => {
      const med = HMS.get("medicines", medSel.value);
      const priceEl = document.getElementById("f_unitPrice");
      if (med && priceEl) priceEl.value = med.unitPrice;
    });
  }
  function fieldHTML(f, rec) {
    const v = rec[f.name] != null ? rec[f.name] : "";
    const id = 'id="f_' + f.name + '"';
    const req = f.required ? " required" : "";
    let input;
    if (f.type === "select") input = "<select " + id + req + '><option value="">— choose —</option>' + f.options.map((o) => "<option " + (v === o ? "selected" : "") + ">" + esc(o) + "</option>").join("") + "</select>";
    else if (f.type === "ref") input = '<select ' + id + req + '><option value="">— choose —</option>' + HMS.options(f.module).map((o) => '<option value="' + o.id + '" ' + (String(v) === String(o.id) ? "selected" : "") + ">" + esc(o.label) + "</option>").join("") + "</select>";
    else if (f.type === "textarea") input = "<textarea " + id + req + ">" + esc(v) + "</textarea>";
    else if (f.type === "checkbox") input = '<input type="checkbox" ' + id + " " + (v ? "checked" : "") + ' style="width:auto;min-height:24px">';
    else input = '<input type="' + (f.type === "number" ? "number" : f.type === "date" ? "date" : f.type === "time" ? "time" : f.type === "email" ? "email" : "text") + '" ' + id + req + ' value="' + esc(v) + '"' + (f.min != null ? ' min="' + f.min + '"' : "") + ">";
    return '<div class="field"><label for="f_' + f.name + '">' + esc(f.label) + "</label>" + input + '<span class="err"></span></div>';
  }

  /* ---------- detail + delete ---------- */
  function openDetail(key, id) {
    const def = MODULES[key]; const r = HMS.get(key, id);
    modal("<h2>" + esc(def.title.replace(/s$/, "")) + " detail</h2><dl class=\"dl\">" +
      def.fields.map((f) => "<div><dt>" + esc(f.label) + "</dt><dd>" + esc(HMS.display(key, r, f)) + "</dd></div>").join("") +
      '</dl><div class="form-foot"><button class="btn" id="mClose">Close</button></div>');
    document.getElementById("mClose").onclick = closeModal;
  }
  function confirmRemove(key, id) {
    const def = MODULES[key];
    if (def.financial) {
      modal("<h2>" + (key === "billing" ? "Cancel invoice" : "Reverse record") + "</h2>" +
        "<p>Financial records are never deleted. They are marked cancelled/reversed and stay in the history. Please give a reason:</p>" +
        '<div class="field"><label for="reason">Reason</label><input id="reason" placeholder="e.g. duplicate entry"></div>' +
        '<div class="form-foot"><button class="btn" id="mClose">Keep record</button><button class="btn btn-danger" id="mOk">Confirm</button></div>');
      document.getElementById("mClose").onclick = closeModal;
      document.getElementById("mOk").onclick = () => {
        const reason = document.getElementById("reason").value.trim();
        if (!reason) { toast("A reason is required.", "err"); return; }
        HMS.remove(key, id, reason); closeModal(); toast("Record reversed with reason."); route();
      };
    } else {
      confirmBox("Delete this record?", "This will permanently remove it from this browser.", () => { HMS.remove(key, id); toast("Record deleted."); route(); });
    }
  }
  function confirmBox(title, text, onYes) {
    modal("<h2>" + esc(title) + "</h2><p>" + esc(text) + "</p>" +
      '<div class="form-foot"><button class="btn" id="mClose">No, go back</button><button class="btn btn-danger" id="mOk">Yes, continue</button></div>');
    document.getElementById("mClose").onclick = closeModal;
    document.getElementById("mOk").onclick = () => { closeModal(); onYes(); };
  }

  /* ---------- menu + boot ---------- */
  document.getElementById("menuBtn").addEventListener("click", () => {
    const open = sidebar.classList.toggle("open");
    document.getElementById("menuBtn").setAttribute("aria-expanded", open);
  });
  window.addEventListener("hashchange", () => { sidebar.classList.remove("open"); route(); });
  route();
  // expose for other files
  window.App = { route: route, toast: toast, esc: esc, modal: modal, closeModal: closeModal, confirmBox: confirmBox, session: session };
})();