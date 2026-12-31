/* Healing Hands finishing touches (Dec 30, 2026) — additive only.
   1) Sign-in sticks across pages/tabs/refresh (sync existing token keys).
   2) Site-wide search (courses, tools, jobs, pages).
   3) Owner dashboard counts (Shift Pickup Owner tools).
   4) Application progress saved locally + resume (apply.html).
   5) Mobile bottom colorful menu.
   Watermark: emblem only on website pages; copyright text only on
   unpaid/public preview material; none for owner/full pages.
   Every feature is isolated in try/catch so a failure here can never
   break the page underneath. No security changes: same tokens, same
   endpoints, same authorization. */
(function () {
  "use strict";
  var API = "https://healing-hands-api.healinghandstogether.workers.dev";
  var script = document.currentScript;
  var BASE = script && script.src ? script.src.replace(/[^/]*$/, "") : "";
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var inPapers = location.pathname.indexOf("/papers/") > -1;
  function safe(fn) { try { fn(); } catch (e) {} }
  function token() {
    try { return sessionStorage.getItem("hh_api_token") || localStorage.getItem("hh_api_token"); }
    catch (e) { return null; }
  }

  /* ---------- 1) One sign-in that sticks ---------- */
  safe(function () {
    var KEYS = ["hh_api_token", "hh_access_token"];
    function sync() {
      KEYS.forEach(function (k) {
        try {
          var l = localStorage.getItem(k), s = sessionStorage.getItem(k);
          var v = s || l;
          if (v) {
            if (l !== v) localStorage.setItem(k, v);
            if (s !== v) sessionStorage.setItem(k, v);
          }
        } catch (e) {}
      });
    }
    sync();
    window.addEventListener("storage", function (e) {
      if (KEYS.indexOf(e.key) > -1) {
        /* Logout in another tab clears both stores there; mirror a clear
           only when the other store is also empty, so we never resurrect
           a logged-out session and never kill a live one. */
        if (!e.newValue) {
          safe(function () {
            if (!localStorage.getItem(e.key) && !sessionStorage.getItem(e.key)) return;
            var other = e.storageArea === localStorage ? sessionStorage : localStorage;
            if (!other.getItem(e.key)) { localStorage.removeItem(e.key); sessionStorage.removeItem(e.key); }
          });
        } else sync();
      }
    });
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) sync(); });
    setInterval(sync, 5000);
  });

  /* ---------- Styles ---------- */
  safe(function () {
    var css = document.createElement("style");
    css.textContent =
      ".hhx-searchbtn{position:fixed;top:12px;right:12px;z-index:10001;border:0;cursor:pointer;padding:11px 18px;border-radius:999px;background:linear-gradient(90deg,#00897b,#12b76a 55%,#1479e6);color:#fff;font:800 15px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.28)}" +
      ".hhx-overlay{position:fixed;inset:0;z-index:10002;background:rgba(6,42,77,.55);overflow:auto;padding:18px}" +
      ".hhx-panel{max-width:680px;margin:40px auto;background:linear-gradient(160deg,#ecfeff,#dbeafe);border:3px solid #00a99d;border-radius:22px;padding:22px;color:#062a4d;font-family:system-ui,sans-serif}" +
      ".hhx-panel input{width:100%;box-sizing:border-box;padding:14px;border:2px solid #00a99d;border-radius:14px;font-size:17px}" +
      ".hhx-result{display:block;padding:12px 14px;margin:8px 0;border-radius:14px;color:#fff!important;text-decoration:none;font-weight:800}" +
      ".hhx-result small{display:block;font-weight:600;opacity:.92}" +
      ".hhx-mobile{display:none}" +
      "@media(max-width:760px){.hhx-mobile{display:flex;position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:10001;gap:6px;padding:6px;border-radius:20px;background:rgba(6,42,77,.92);box-shadow:0 10px 30px rgba(0,0,0,.35)}" +
      ".hhx-mobile a,.hhx-mobile button{flex:1;border:0;cursor:pointer;text-align:center;padding:11px 2px;border-radius:14px;color:#fff!important;text-decoration:none;font:800 13px system-ui,sans-serif}" +
      "body{padding-bottom:86px!important}.hhx-searchbtn{top:auto;bottom:calc(84px + env(safe-area-inset-bottom))}}" +
      ".hhx-dash{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:14px 0}" +
      ".hhx-card{border:0;cursor:pointer;text-align:left;padding:16px;border-radius:18px;color:#fff;font-family:system-ui,sans-serif}" +
      ".hhx-card b{display:block;font-size:30px;line-height:1}.hhx-card span{font-weight:800;font-size:13px}" +
      ".hhx-saved{font-weight:800;color:#00796b}";
    document.head.appendChild(css);
  });

  /* Favicon: main logo on every page that lacks one. */
  safe(function () {
    if (!document.querySelector('link[rel~="icon"]')) {
      var l = document.createElement("link"); l.rel = "icon"; l.type = "image/png";
      l.href = BASE + "favicon.png"; document.head.appendChild(l);
    }
  });

  /* ---------- Watermark rules ---------- */
  safe(function () {
    var isPreview = inPapers || /-prep\.html$/.test(page) || /^tool-.*-preview\.html$/.test(page);
    var isOwnerPage = page === "medical-screening.html" || page === "psychiatric-evaluation.html" || page === "payroll.html" || page === "course-player.html";
    function apply() {
      var wms = document.querySelectorAll(".hh-watermark, .wm");
      var loggedIn = !!token();
      if (isOwnerPage || (loggedIn && page === "shift-pickup.html") || (loggedIn && isPreview)) {
        wms.forEach(function (w) { w.style.display = "none"; });
        return;
      }
      if (isPreview) {
        /* Unpaid/public preview: copyright text watermark stays. */
        wms.forEach(function (w) { w.style.display = ""; });
        return;
      }
      /* Website itself: emblem only, no copyright text. */
      if (!wms.length) {
        var w = document.createElement("div");
        w.className = "hh-watermark"; w.setAttribute("aria-hidden", "true");
        w.innerHTML = "<span></span><span></span><span></span><span></span>";
        document.body.appendChild(w);
        wms = document.querySelectorAll(".hh-watermark, .wm");
      }
      wms.forEach(function (w) {
        w.style.display = "";
        w.style.cssText += ";position:fixed;inset:0;z-index:9998;pointer-events:none;overflow:hidden";
        var spans = w.querySelectorAll("span");
        var spots = [["6%", "4%"], ["34%", "62%"], ["58%", "10%"], ["80%", "66%"]];
        spans.forEach(function (s, i) {
          s.textContent = "";
          s.style.cssText = "position:absolute;width:230px;height:230px;border-radius:50%;opacity:.07;transform:rotate(-14deg);background:url(" + BASE + "logo-main.png) center/contain no-repeat;mix-blend-mode:multiply;top:" + spots[i % 4][0] + ";left:" + spots[i % 4][1];
        });
      });
    }
    apply();
    setInterval(apply, 3000);
  });

  /* ---------- 2) Site-wide search + 5) mobile menu ---------- */
  safe(function () {
    var COURSES = [["TNCC Trauma Prep","tncc-prep.html"],["NCLEX Prep","nclex-prep.html"],["ACLS Prep","acls-prep.html"],["BLS Prep","bls-prep.html"],["Nursing School Package","nursing-school-package.html"],["Health Assessment (Nursing School)","ns-assessment.html"],["Dosage Calculation (Nursing School)","ns-dosage.html"],["Labs and Electrolytes (Nursing School)","ns-labs.html"],["Fundamentals of Nursing (Nursing School)","ns-fundamentals.html"],["Pharmacology by System (Nursing School)","ns-pharm.html"],["Mental Health Nursing (Nursing School)","ns-mental-health.html"],["Mother-Baby (OB) Nursing (Nursing School)","ns-mother-baby.html"],["Pediatrics Nursing (Nursing School)","ns-peds.html"],["Med-Surg Nursing by System (Nursing School)","ns-medsurg.html"],["PALS Prep","pals-prep.html"],["CEN Emergency Prep","cen-prep.html"],["Psych PMH-BC Prep","psych-prep.html"],["CCRN Critical Care Prep","ccrn-prep.html"],["PCCN Progressive Care Prep","pccn-prep.html"],["CMSRN Med-Surg Prep","cmsrn-prep.html"],["ONC Orthopaedic Prep","onc-prep.html"],["RNC-OB Obstetric Prep","rnc-ob-prep.html"],["RNC-NIC Neonatal Prep","rnc-nic-prep.html"],["CPN Pediatric Prep","cpn-prep.html"],["CAPA Ambulatory Perianesthesia Prep","capa-prep.html"],["CPAN Post Anesthesia Prep","cpan-prep.html"],["CNOR Perioperative Prep","cnor-prep.html"],["CRN Radiology Prep","crn-prep.html"],["TCRN Trauma Prep","tcrn-prep.html"],["CFRN Flight Prep","cfrn-prep.html"],["OCN Oncology Prep","ocn-prep.html"],["CHPN Hospice Palliative Prep","chpn-prep.html"],["CNN Nephrology Prep","cnn-prep.html"],["CGRN Gastroenterology Prep","cgrn-prep.html"]];
    var TOOLS = [["EKG Trainer","tool-ekg-preview.html"],["CVICU Nurse Expert Academy","tool-cvicu-preview.html"],["ICU Drip Trainer","tool-drip-preview.html"],["Respiratory Therapy Study Program","tool-resp-preview.html"],["ACLS Code Blue Learning","tool-acls-code-preview.html"],["Nursing Review","tool-nursing-review-preview.html"],["PsychRx Advisor","tool-psychrx-preview.html"],["Symptom Diagnosis Pro","tool-symptom-pro-preview.html"],["Symptom Diagnosis Guide","tool-symptom-guide-preview.html"],["CNA Study Coach","tool-cna-preview.html"],["ED Nurse Expert Academy","tool-ed-preview.html"],["ER Triage App","tool-er-triage-preview.html"],["Psych Crisis Acuity App","tool-psych-crisis-preview.html"]];
    var PAGES = [["Home","index.html"],["Jobs","jobs.html"],["Apply / Join Our Team","apply.html"],["Applicant Account Sign In","applicant.html"],["Shift Pickup Sign In","shift-pickup.html"],["Request Access / Enter Code","course-access.html"],["Advocacy and Patient Safety","nurse-ratios.html"],["Educational Resources","index.html#resources"]];
    var GRADS = ["linear-gradient(90deg,#db2777,#7c3aed)","linear-gradient(90deg,#00897b,#12b76a)","linear-gradient(90deg,#0891b2,#1479e6)","linear-gradient(90deg,#d97706,#ef4444)"];
    var index = [];
    COURSES.forEach(function (c) { index.push({ t: c[0], u: BASE + c[1], k: "Course · Open free preview" }); });
    TOOLS.forEach(function (c) { index.push({ t: c[0], u: BASE + c[1], k: "Tool · Open free preview" }); });
    PAGES.forEach(function (c) { index.push({ t: c[0], u: BASE + c[1], k: "Page" }); });
    fetch(API + "/jobs").then(function (r) { return r.json(); }).then(function (d) {
      (d.jobs || []).forEach(function (j) {
        index.push({ t: j.title || "Job", u: BASE + "apply.html?job=" + encodeURIComponent(j.id), k: "Job · " + [j.facility, j.city, j.state, j.shift, j.pay].filter(Boolean).join(" · ") });
      });
    }).catch(function () {});

    function openSearch() {
      if (document.getElementById("hhxSearch")) return;
      var o = document.createElement("div");
      o.className = "hhx-overlay"; o.id = "hhxSearch";
      o.innerHTML = '<div class="hhx-panel"><h2 style="margin:0 0 10px">Search Healing Hands</h2>' +
        '<input id="hhxQ" type="search" placeholder="Course, tool, job, or page…" autocomplete="off">' +
        '<div id="hhxResults"></div>' +
        '<button type="button" id="hhxClose" style="margin-top:12px;border:0;cursor:pointer;padding:12px 20px;border-radius:12px;background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff;font-weight:800">Close</button></div>';
      document.body.appendChild(o);
      var q = o.querySelector("#hhxQ"), box = o.querySelector("#hhxResults");
      function render() {
        var needle = q.value.trim().toLowerCase();
        var hits = index.filter(function (x) { return !needle || (x.t + " " + x.k).toLowerCase().indexOf(needle) > -1; }).slice(0, 30);
        box.innerHTML = hits.length ? "" : "<p>No matches. Try a course, tool, or job name.</p>";
        hits.forEach(function (x, i) {
          var a = document.createElement("a");
          a.className = "hhx-result"; a.href = x.u;
          a.style.background = GRADS[i % GRADS.length];
          a.textContent = x.t;
          var s = document.createElement("small"); s.textContent = x.k; a.appendChild(s);
          box.appendChild(a);
        });
      }
      q.addEventListener("input", render); render(); q.focus();
      o.querySelector("#hhxClose").onclick = function () { o.remove(); };
      o.addEventListener("click", function (e) { if (e.target === o) o.remove(); });
    }
    window.hhSearchOpen = openSearch;

    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "hhx-searchbtn"; btn.textContent = "🔎 Search";
    btn.onclick = openSearch;
    document.body.appendChild(btn);

    var nav = document.createElement("nav");
    nav.className = "hhx-mobile"; nav.setAttribute("aria-label", "Healing Hands menu");
    nav.innerHTML =
      '<a style="background:linear-gradient(90deg,#db2777,#7c3aed)" href="' + BASE + 'index.html">🏠 Home</a>' +
      '<a style="background:linear-gradient(90deg,#00897b,#12b76a)" href="' + BASE + 'jobs.html">Jobs</a>' +
      '<a style="background:linear-gradient(90deg,#0891b2,#1479e6)" href="' + BASE + 'apply.html">Apply</a>' +
      '<button type="button" id="hhxNavSearch" style="background:linear-gradient(90deg,#d97706,#ef4444)">Search</button>' +
      '<a style="background:linear-gradient(90deg,#7c3aed,#1479e6)" href="' + BASE + 'shift-pickup.html">Sign In</a>';
    document.body.appendChild(nav);
    nav.querySelector("#hhxNavSearch").onclick = openSearch;
  });

  /* ---------- 4) Application progress: save + resume ---------- */
  safe(function () {
    if (page !== "apply.html") return;
    var form = document.getElementById("appForm");
    if (!form) return;
    var KEY = "hh_application_draft_v1";
    var note = document.createElement("p");
    note.className = "hhx-saved"; note.setAttribute("role", "status");
    form.insertBefore(note, form.firstChild);

    function fields() {
      return Array.prototype.slice.call(form.querySelectorAll("input,select,textarea"))
        .filter(function (el) { return el.type !== "file" && el.name !== "website"; });
    }
    function snapshot() {
      var counts = {};
      ["lic", "cert", "edu", "job", "ref"].forEach(function (k) {
        counts[k] = form.querySelectorAll("." + k + "-entry").length;
      });
      return {
        counts: counts,
        values: fields().map(function (el) {
          return el.type === "checkbox" ? (el.checked ? "1" : "") : el.value;
        })
      };
    }
    function hasContent(snap) {
      return snap.values.some(function (v) { return v && String(v).trim(); });
    }
    function save() {
      safe(function () {
        var snap = snapshot();
        if (!hasContent(snap)) return;
        snap.savedAt = new Date().toISOString();
        localStorage.setItem(KEY, JSON.stringify(snap));
        note.textContent = "Progress saved on this device — you can leave and come back to finish.";
      });
    }
    function restore() {
      var raw = null;
      safe(function () { raw = localStorage.getItem(KEY); });
      if (!raw) return;
      var snap = null;
      safe(function () { snap = JSON.parse(raw); });
      if (!snap || !snap.values || !hasContent(snap)) return;
      /* Grow repeatable sections to the saved counts first. */
      Object.keys(snap.counts || {}).forEach(function (k) {
        var addBtn = form.querySelector('[data-add="' + k + '"]');
        var guard = 0;
        while (addBtn && form.querySelectorAll("." + k + "-entry").length < snap.counts[k] && guard++ < 20) addBtn.click();
      });
      var els = fields();
      snap.values.forEach(function (v, i) {
        var el = els[i]; if (!el) return;
        if (el.type === "checkbox") el.checked = v === "1";
        else if (v) el.value = v;
      });
      note.textContent = "Welcome back — your saved application progress was restored. Review everything before submitting. ";
      var clear = document.createElement("button");
      clear.type = "button"; clear.textContent = "Start over (clear saved progress)";
      clear.style.cssText = "border:0;cursor:pointer;padding:8px 14px;border-radius:10px;background:linear-gradient(90deg,#db2777,#7c3aed);color:#fff;font-weight:800";
      clear.onclick = function () {
        safe(function () { localStorage.removeItem(KEY); });
        location.reload();
      };
      note.appendChild(clear);
    }
    /* Restore after the page builds its first sections. */
    setTimeout(restore, 350);
    var timer = null;
    form.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(save, 600); });
    form.addEventListener("change", function () { clearTimeout(timer); timer = setTimeout(save, 600); });
    document.addEventListener("visibilitychange", function () { if (document.hidden) save(); });
    /* Successful submit clears the draft. */
    var msg = document.getElementById("msg");
    if (msg && window.MutationObserver) {
      new MutationObserver(function () {
        if (/submitted/i.test(msg.textContent || "")) safe(function () { localStorage.removeItem(KEY); });
      }).observe(msg, { childList: true, characterData: true, subtree: true });
    }
  });

  /* ---------- 3) Owner dashboard counts ---------- */
  safe(function () {
    if (page !== "shift-pickup.html") return;
    var GRADS = ["linear-gradient(135deg,#db2777,#7c3aed)","linear-gradient(135deg,#00897b,#12b76a)","linear-gradient(135deg,#0891b2,#1479e6)","linear-gradient(135deg,#d97706,#ef4444)","linear-gradient(135deg,#7c3aed,#1479e6)"];
    function api(path) {
      return fetch(API + path, { headers: { Authorization: "Bearer " + token() } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
    }
    function card(label, value, grad, onclick) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "hhx-card"; b.style.background = grad;
      var big = document.createElement("b"); big.textContent = value;
      var s = document.createElement("span"); s.textContent = label;
      b.appendChild(big); b.appendChild(s);
      if (onclick) b.onclick = onclick;
      return b;
    }
    function clickById(id) {
      return function () { var el = document.getElementById(id); if (el) el.click(); };
    }
    var loading = false;
    function build() {
      if (loading || document.getElementById("hhxDash") || !token()) return;
      var heads = document.querySelectorAll("h2"), anchor = null;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].textContent.trim() === "Owner tools") { anchor = heads[i]; break; }
      }
      if (!anchor) return;
      loading = true;
      var dash = document.createElement("div");
      dash.id = "hhxDash";
      dash.innerHTML = '<h3 style="margin:16px 0 0">Owner dashboard</h3><div class="hhx-dash"><p>Loading counts…</p></div>';
      anchor.parentNode.insertBefore(dash, anchor.nextSibling);
      var grid = dash.querySelector(".hhx-dash");
      Promise.allSettled([
        api("/owner/applications"), api("/owner/jobs"), api("/employees"), api("/owner/access/list")
      ]).then(function (res) {
        grid.innerHTML = "";
        var apps = res[0].status === "fulfilled" ? (res[0].value.applications || []) : null;
        var jobs = res[1].status === "fulfilled" ? (res[1].value.jobs || []) : null;
        var emps = res[2].status === "fulfilled" ? (res[2].value.employees || []) : null;
        var access = res[3].status === "fulfilled" ? res[3].value : null;
        var submitted = apps ? apps.filter(function (a) { return a.status === "Submitted"; }).length : "—";
        var openJobs = jobs ? jobs.filter(function (j) { return j.status === "Open"; }).length : "—";
        var staff = emps ? emps.filter(function (e) { return e.role === "employee" || e.role === "manager"; }).length : "—";
        var pending = access ? (access.requests || []).filter(function (r) { return r.status === "pending"; }).length : "—";
        var soon = Date.now() + 7 * 24 * 3600 * 1000;
        var expiring = access ? (access.codes || []).filter(function (c) {
          return c.status === "active" && c.expires_at && new Date(c.expires_at).getTime() <= soon && new Date(c.expires_at).getTime() >= Date.now();
        }).length : "—";
        grid.appendChild(card("Applicants (" + submitted + " new)", apps ? apps.length : "—", GRADS[0], clickById("hhAppsBtn")));
        grid.appendChild(card("Open jobs", openJobs, GRADS[1], clickById("hhJobsBtn")));
        grid.appendChild(card("Employees", staff, GRADS[2], null));
        grid.appendChild(card("Access requests pending", pending, GRADS[3], null));
        grid.appendChild(card("Access expiring in 7 days", expiring, GRADS[4], null));
        var refresh = document.createElement("button");
        refresh.type = "button"; refresh.textContent = "↻ Refresh counts";
        refresh.style.cssText = "border:0;cursor:pointer;padding:10px 16px;border-radius:12px;background:linear-gradient(90deg,#00897b,#1479e6);color:#fff;font-weight:800";
        refresh.onclick = function () { dash.remove(); loading = false; build(); };
        dash.appendChild(refresh);
        loading = false;
      }).catch(function () { loading = false; });
    }
    setInterval(build, 2500);
  });

  /* ---------- 6) Paid course sales (Dec 31, 2026) ----------
     Buy buttons next to Request Access on course/tool cards
     ($49/30 days, $99/90, $149/180 via Stripe-hosted checkout on
     course-access.html), owner Sales & Reviews panel in Shift Pickup,
     and an in-course review prompt after a finished practice/mock run
     (review within 7 days of expiry = +7 days on the same code). */
  safe(function () {
    if (page === "shift-pickup.html" || page === "course-access.html") return;
    var links = document.querySelectorAll('a[href*="course-access.html?resource="][href*="tab=request"]');
    links.forEach(function (a) {
      if (a.dataset.hhBuyAdded) return;
      var m = (a.getAttribute("href") || "").match(/resource=([^&]+)/);
      if (!m) return;
      var resource = decodeURIComponent(m[1]);
      if (["book","master-paper","rn-paper","cna-paper","combined-paper"].indexOf(resource) > -1) return;
      a.dataset.hhBuyAdded = "1";
      a.dataset.hhRequestLink = "1";
      a.style.display = "none";
      var trial = document.createElement("a");
      trial.href = BASE + "course-access.html?resource=" + encodeURIComponent(resource) + "&tab=trial";
      trial.textContent = "🎁 Try 3 days — $1.99";
      trial.className = a.className;
      trial.style.cssText += ";display:inline-block;align-self:flex-start;width:auto;margin-top:10px;padding:9px 18px;border:0;border-radius:999px;font-size:0.9rem;font-weight:800;line-height:1.4;text-align:center;text-decoration:none;white-space:nowrap;background:linear-gradient(90deg,#f59e0b,#db2777 60%,#7c3aed)!important;color:#fff!important;box-shadow:0 14px 28px -16px rgba(219,39,119,.9)";
      a.parentNode.insertBefore(trial, a.nextSibling);
      a.parentNode.insertBefore(document.createTextNode(" "), trial);
      var buy = document.createElement("a");
      buy.href = BASE + "course-access.html?resource=" + encodeURIComponent(resource) + "&tab=buy";
      buy.textContent = "💳 Buy — $49 / 30 days";
      buy.className = a.className;
      buy.style.cssText += ";display:inline-block;align-self:flex-start;width:auto;margin-top:10px;padding:9px 18px;border:0;border-radius:999px;font-size:0.9rem;font-weight:800;line-height:1.4;text-align:center;text-decoration:none;white-space:nowrap;background:linear-gradient(90deg,#1479e6,#00897b)!important;color:#fff!important;box-shadow:0 14px 28px -16px rgba(20,121,230,.9)";
      a.parentNode.insertBefore(buy, a.nextSibling);
      a.parentNode.insertBefore(document.createTextNode(" "), buy);
    });
    /* Request access is for signed-in employees/owner only (public gets
       Buy + $1.99 trial + Enter my code). Book/paper request-a-copy links
       are untouched. Reveal only after the session checks out. */
    var tk = token();
    if (tk && links.length) {
      fetch(API + "/auth/me", { headers: { Authorization: "Bearer " + tk } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          var role = d && d.user && d.user.role;
          if (role === "employee" || role === "manager" || role === "owner") {
            document.querySelectorAll('a[data-hh-request-link="1"]').forEach(function (x) { x.style.display = ""; });
          }
        }).catch(function () {});
    }
  });

  safe(function () {
    if (page !== "course-player.html") return;
    var resource = new URLSearchParams(location.search).get("resource") || "";
    if (!resource || resource.indexOf("tool-") === 0) return;
    var done = document.getElementById("done");
    if (!done) return;
    function inject() {
      if (done.hidden || document.getElementById("hhReviewBox")) return;
      var box = document.createElement("div");
      box.id = "hhReviewBox";
      box.style.cssText = "margin-top:16px;padding:18px;border-radius:16px;color:#fff;background:linear-gradient(135deg,#0891b2,#1479e6 55%,#7c3aed)";
      box.innerHTML = "<h3 style='margin:0 0 6px;color:#fff'>How did this help you?</h3>" +
        "<p style='margin:0 0 8px'>Leave a quick review — if your access ends within 7 days, we add <b>7 more days free</b> to your same code.</p>" +
        "<div id='hhRevStars' style='font-size:36px;line-height:1'></div>" +
        "<input id='hhRevText' maxlength='500' placeholder='One sentence — how did it help you?' style='width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:12px;font-size:16px;margin:10px 0'>" +
        "<input id='hhRevEmail' type='email' placeholder='Email your code was sent to' style='width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:12px;font-size:16px;margin:0 0 10px'>" +
        "<input id='hhRevCode' placeholder='Access code HH-XXXX-XXXX-XXXX' style='width:100%;box-sizing:border-box;padding:12px;border:0;border-radius:12px;font-size:16px;text-transform:uppercase'>" +
        "<button type='button' id='hhRevSend' style='margin-top:12px;border:0;cursor:pointer;padding:12px 22px;border-radius:999px;background:linear-gradient(90deg,#d97706,#ef4444);color:#fff;font-weight:800;font-size:16px'>⭐ Send review</button>" +
        "<p id='hhRevMsg' role='status' style='font-weight:800'></p>";
      done.appendChild(box);
      var stars = 0, starBox = box.querySelector("#hhRevStars");
      for (var n = 1; n <= 5; n++) {
        (function (n) {
          var b = document.createElement("button");
          b.type = "button"; b.textContent = "★"; b.setAttribute("aria-label", n + " stars");
          b.style.cssText = "border:0;background:none;cursor:pointer;font-size:36px;color:#cbd5e1;padding:2px";
          b.onclick = function () {
            stars = n;
            Array.prototype.forEach.call(starBox.children, function (x, i) {
              x.style.color = i < stars ? "#f59e0b" : "#cbd5e1";
            });
          };
          starBox.appendChild(b);
        })(n);
      }
      box.querySelector("#hhRevSend").onclick = function () {
        var msg = box.querySelector("#hhRevMsg");
        msg.textContent = "Sending your review…";
        fetch(API + "/reviews/submit", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            resourceId: resource, stars: stars,
            text: box.querySelector("#hhRevText").value.trim(),
            email: box.querySelector("#hhRevEmail").value.trim(),
            code: box.querySelector("#hhRevCode").value.trim()
          })
        }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (x) { msg.textContent = x.ok ? (x.d.message || "Thank you for the review!") : (x.d.error || "Review failed — check your email and code."); })
          .catch(function () { msg.textContent = "Review failed — check your connection and try again."; });
      };
    }
    setInterval(inject, 1500);
  });

  safe(function () {
    if (page !== "shift-pickup.html") return;
    var loading = false;
    function esc(x) {
      return String(x == null ? "" : x).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }
    function build() {
      if (loading || document.getElementById("hhxSales") || !token()) return;
      var dash = document.getElementById("hhxDash");
      if (!dash) return;
      loading = true;
      fetch(API + "/owner/sales", { headers: { Authorization: "Bearer " + token() } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) {
          var panel = document.createElement("div");
          panel.id = "hhxSales";
          var t = d.totals || {};
          var html = "<h3 style='margin:20px 0 8px'>💳 Course sales &amp; reviews</h3>" +
            "<p style='font-weight:800'>" + (d.paymentsConnected
              ? "Stripe payments: CONNECTED ✓" + (d.webhookConfigured ? " · webhook ✓" : " · webhook secret still needed")
              : "Stripe payments: not connected yet — Buy buttons show “being set up” until Stripe keys are added.") + "</p>" +
            "<div class='hhx-dash'>" +
            "<div class='hhx-card' style='background:linear-gradient(135deg,#d97706,#ef4444);cursor:default'><b>$" + ((t.revenueCents || 0) / 100).toFixed(2) + "</b><span>Revenue</span></div>" +
            "<div class='hhx-card' style='background:linear-gradient(135deg,#00897b,#12b76a);cursor:default'><b>" + (t.sales || 0) + "</b><span>Sales</span></div>" +
            "<div class='hhx-card' style='background:linear-gradient(135deg,#0891b2,#1479e6);cursor:default'><b>" + (t.reviews || 0) + "</b><span>Reviews" + (t.averageStars ? " · ★" + t.averageStars : "") + "</span></div>" +
            "<div class='hhx-card' style='background:linear-gradient(135deg,#f59e0b,#db2777 60%,#7c3aed);cursor:default'><b>" + (t.trials || 0) + "</b><span>Paid trials $1.99" + (t.trialsActive ? " · " + t.trialsActive + " active" : "") + "</span></div>" +
            "</div>";
          html += "<h4 style='margin:12px 0 6px'>Recent orders</h4>";
          html += (d.orders || []).length ? (d.orders || []).slice(0, 20).map(function (o) {
            return "<p style='margin:4px 0'>" + esc(new Date(o.created_at).toLocaleDateString()) + " · <b>" +
              esc(o.resource_title) + "</b> · " + esc(o.days) + " days · $" + (Number(o.amount_cents) / 100) +
              " · " + esc(o.status) + " · " + esc(o.person_name) + " (" + esc(o.person_email) + ")</p>";
          }).join("") : "<p>No orders yet.</p>";
          html += "<h4 style='margin:12px 0 6px'>Recent $1.99 trials</h4>";
          html += (d.trials || []).length ? (d.trials || []).slice(0, 20).map(function (x) {
            return "<p style='margin:4px 0'>" + esc(new Date(x.created_at).toLocaleDateString()) + " · <b>" +
              esc(x.resource_title) + "</b> · " + esc(x.person_name) + " (" + esc(x.person_email) + ")" +
              (x.expires_at ? " · ends " + esc(new Date(x.expires_at).toLocaleDateString()) : "") +
              " · " + esc(x.code_status || "") + "</p>";
          }).join("") : "<p>No trials yet.</p>";
          html += "<h4 style='margin:12px 0 6px'>Recent reviews</h4>";
          html += (d.reviews || []).length ? (d.reviews || []).slice(0, 20).map(function (r) {
            return "<p style='margin:4px 0'>★" + esc(r.stars) + " · <b>" + esc(r.resource_title) + "</b> — “" +
              esc(r.review_text) + "” · " + esc(r.person_email) +
              (r.extension_granted ? " · +7 days granted" : "") + "</p>";
          }).join("") : "<p>No reviews yet.</p>";
          html += "<button type='button' id='hhxExpiryOffers' style='margin-top:10px;border:0;cursor:pointer;padding:11px 18px;border-radius:12px;background:linear-gradient(90deg,#0891b2,#7c3aed);color:#fff;font-weight:800'>Email review-for-+7-days offers (expiring ≤7 days)</button>" +
            "<p id='hhxExpiryMsg' role='status' style='font-weight:800'></p>";
          panel.innerHTML = html;
          dash.parentNode.insertBefore(panel, dash.nextSibling);
          panel.querySelector("#hhxExpiryOffers").onclick = function () {
            var msg = panel.querySelector("#hhxExpiryMsg");
            msg.textContent = "Sending offers…";
            fetch(API + "/owner/sales/expiry-offers", {
              method: "POST",
              headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
              body: "{}"
            }).then(function (r) { return r.json(); }).then(function (x) {
              msg.textContent = x.ok ? ("Offers sent: " + x.sent + " (checked " + x.checked + ").") : (x.error || "Failed.");
            }).catch(function () { msg.textContent = "Failed — try again."; });
          };
          loading = false;
        })
        .catch(function () { loading = false; });
    }
    setInterval(build, 3000);
  });

})();
