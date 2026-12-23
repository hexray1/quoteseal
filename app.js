"use strict";
/* QuoteSeal — demo auth + quote checker. Everything is local (localStorage).
   No server, no real accounts, no payments. Estimates are labelled estimates. */
const AUTH_KEY = "quoteseal_auth_v1";
const REPORTS_KEY = "quoteseal_reports_v1";
const ACTIVITY_KEY = "quoteseal_activity_v1";

function getUser() {
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch (e) { return null; }
}
function setUser(u) { localStorage.setItem(AUTH_KEY, JSON.stringify(u)); }
function logout() { localStorage.removeItem(AUTH_KEY); location.href = "index.html"; }
function requireAuth() {
  if (!getUser()) { location.replace("login.html"); return null; }
  return getUser();
}
function getReports() {
  try { return JSON.parse(localStorage.getItem(REPORTS_KEY) || "[]"); } catch (e) { return []; }
}
function getActivity() {
  try { return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]"); } catch (e) { return []; }
}
function logActivity(text) {
  const a = getActivity();
  a.unshift({ text: text, at: new Date().toISOString() });
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(a.slice(0, 30)));
}
function fmt(n) {
  return n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

/* ---------- Quote analysis (rule-based demo, labelled estimate) ---------- */
function analyseQuote(raw) {
  const lines = raw.split(/\n/).map(s => s.trim()).filter(Boolean);
  const items = [];
  let total = 0;
  lines.forEach(function (line) {
    const nums = line.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/g);
    if (nums) {
      const amount = parseFloat(nums[nums.length - 1]);
      if (amount > 0) { items.push({ label: line, amount: amount }); total += amount; }
    }
  });
  const text = raw.toLowerCase();
  const missingChecks = [
    ["Tax / GST treatment", /(gst|tax|vat)/],
    ["Warranty or guarantee", /(warranty|guarantee)/],
    ["Timeline / completion date", /(timeline|days|weeks|deadline|completion|delivery date)/],
    ["Payment schedule / milestones", /(advance|milestone|installment|payment schedule|on completion)/],
    ["Scope of work details", /(scope|includes|including|specification)/],
    ["Quote validity period", /(valid|validity|expires)/],
    ["Cancellation / refund terms", /(cancellation|cancel|refund)/]
  ];
  const missing = missingChecks.filter(c => !c[1].test(text)).map(c => c[0]);
  const flagChecks = [
    ["Vague lump-sum wording (misc / approx / etc.)", /(misc|approx|etc\.?|lump ?sum|as applicable)/],
    ["Open-ended extras (extra / additional charges TBD)", /(extra|additional charges|tbd|to be decided|at actuals)/],
    ["100% advance demanded", /(100%\s*advance|full advance|pay in full upfront)/],
    ["Cash-only payment", /(cash only|only cash)/],
    ["No warranty stated explicitly", /(no warranty|without warranty)/],
    ["Unlimited / undefined revisions", /(unlimited revision|unlimited changes)/]
  ];
  const flags = flagChecks.filter(c => c[1].test(text)).map(c => c[0]);
  if (items.length === 1 && total > 0) flags.push("Single lump-sum line — no itemised breakdown to compare.");
  const fairLow = Math.round(total * 0.85);
  const fairHigh = Math.round(total * 0.95);
  return { lines: lines, items: items, total: total, missing: missing, flags: flags, fairLow: fairLow, fairHigh: fairHigh };
}

function buildScript(a, tone) {
  const totalStr = fmt(a.total);
  const rangeStr = fmt(a.fairLow) + " – " + fmt(a.fairHigh);
  const missingStr = a.missing.length ? a.missing.join(", ") : "none spotted";
  if (tone === "firm") {
    return "Hi, I reviewed the quote (total " + totalStr + "). Before I can sign, I need three things in writing:\n" +
      "1) An itemised breakdown for every line.\n" +
      "2) Clarity on: " + missingStr + ".\n" +
      "3) Your best price — comparable quotes put a fair range around " + rangeStr + " (my estimate, open to your justification).\n" +
      "Please send a revised, sealed quote with validity date. I am ready to proceed once these are clear.";
  }
  return "Hi, thanks for the quote (total " + totalStr + "). It looks promising — a few clarifications would help me decide:\n" +
    "• Could you share an itemised breakdown?\n" +
    "• Could you confirm: " + missingStr + "?\n" +
    "• Is there flexibility on price? A fair range by my estimate is around " + rangeStr + ".\n" +
    "Happy to move ahead once these are clear. Thanks!";
}

function buildReport(a, tone) {
  return "QUOTESEAL SEALED REPORT (demo, generated locally)\n" +
    "Date: " + new Date().toLocaleString("en-IN") + "\n" +
    "Line items found: " + a.items.length + "\n" +
    "Quoted total (sum of amounts found): " + fmt(a.total) + "\n" +
    "Fair-range ESTIMATE (not a guarantee): " + fmt(a.fairLow) + " – " + fmt(a.fairHigh) + "\n" +
    "Missing / unclear: " + (a.missing.length ? a.missing.join("; ") : "none spotted") + "\n" +
    "Red flags: " + (a.flags.length ? a.flags.join("; ") : "none spotted") + "\n\n" +
    "Negotiation script (" + tone + "):\n" + buildScript(a, tone);
}

/* ---------- Page wiring ---------- */
document.addEventListener("DOMContentLoaded", function () {
  const page = document.body.dataset.page || "";

  if (page === "signup") {
    document.getElementById("signupForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const pass = document.getElementById("password").value;
      const err = document.getElementById("err");
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || pass.length < 6) {
        err.textContent = "Enter your name, a valid email, and a password of 6+ characters.";
        return;
      }
      setUser({ name: name, email: email, guest: false, since: new Date().toISOString() });
      logActivity("Account created (demo, stored only in this browser)");
      location.href = "dashboard.html";
    });
  }

  if (page === "login") {
    document.getElementById("loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const pass = document.getElementById("password").value;
      const err = document.getElementById("err");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || pass.length < 6) {
        err.textContent = "Enter a valid email and a password of 6+ characters.";
        return;
      }
      const prev = getUser();
      setUser({ name: (prev && prev.email === email && prev.name) || email.split("@")[0], email: email, guest: false, since: new Date().toISOString() });
      logActivity("Signed in (demo)");
      location.href = "dashboard.html";
    });
    document.getElementById("guestBtn").addEventListener("click", function () {
      setUser({ name: "Guest", email: "guest@demo.local", guest: true, since: new Date().toISOString() });
      logActivity("Continued as demo guest");
      location.href = "dashboard.html";
    });
  }

  if (page === "dashboard" || page === "settings") {
    const user = requireAuth();
    if (!user) return;
    document.querySelectorAll("[data-user-name]").forEach(el => { el.textContent = user.name; });
    document.querySelectorAll("[data-user-email]").forEach(el => { el.textContent = user.email; });
    document.querySelectorAll("[data-logout]").forEach(el => el.addEventListener("click", logout));
  }

  if (page === "dashboard") {
    const reports = getReports();
    const activity = getActivity();
    document.getElementById("statReports").textContent = reports.length;
    document.getElementById("statChecked").textContent = fmt(reports.reduce((s, r) => s + (r.total || 0), 0));
    document.getElementById("statFlags").textContent = reports.reduce((s, r) => s + (r.flags || 0), 0);
    document.getElementById("statMissing").textContent = reports.reduce((s, r) => s + (r.missing || 0), 0);
    const actEl = document.getElementById("activity");
    actEl.innerHTML = activity.length
      ? activity.slice(0, 8).map(a => "<li>" + a.text.replace(/</g, "&lt;") + " <span class='muted small'>· " + new Date(a.at).toLocaleString("en-IN") + "</span></li>").join("")
      : "<li class='muted'>No activity yet — run your first quote check above.</li>";

    let current = null;
    const toneEl = document.getElementById("tone");
    function render() {
      if (!current) return;
      const a = current;
      document.getElementById("resTotal").textContent = fmt(a.total);
      document.getElementById("resItems").textContent = a.items.length;
      document.getElementById("resRange").textContent = fmt(a.fairLow) + " – " + fmt(a.fairHigh);
      document.getElementById("resMissing").innerHTML = a.missing.length
        ? a.missing.map(m => "<li><span class='pill amber'>Missing</span> " + m + "</li>").join("")
        : "<li><span class='pill green'>OK</span> Nothing missing spotted.</li>";
      document.getElementById("resFlags").innerHTML = a.flags.length
        ? a.flags.map(f => "<li><span class='pill red'>Red flag</span> " + f + "</li>").join("")
        : "<li><span class='pill green'>OK</span> No red flags spotted.</li>";
      document.getElementById("resScript").textContent = buildScript(a, toneEl.value);
      document.getElementById("resReport").textContent = buildReport(a, toneEl.value);
      document.getElementById("results").style.display = "block";
    }
    document.getElementById("analyseBtn").addEventListener("click", function () {
      const raw = document.getElementById("quoteInput").value.trim();
      const err = document.getElementById("toolErr");
      if (!raw) { err.textContent = "Paste at least one quote line first."; return; }
      current = analyseQuote(raw);
      if (!current.items.length) { err.textContent = "No amounts found — include a number on each line, e.g. 'Painting — 45000'."; return; }
      err.textContent = "";
      render();
      const all = getReports();
      all.unshift({ total: current.total, flags: current.flags.length, missing: current.missing.length, at: new Date().toISOString() });
      localStorage.setItem(REPORTS_KEY, JSON.stringify(all.slice(0, 50)));
      logActivity("Checked a quote totalling " + fmt(current.total));
    });
    toneEl.addEventListener("change", render);
    document.getElementById("sampleBtn").addEventListener("click", function () {
      document.getElementById("quoteInput").value =
        "Kitchen renovation labour — 85000\nCabinets and fittings — 120000\nPainting approx — 30000\nMisc extra charges TBD — 15000\n100% advance required";
    });
    document.getElementById("copyBtn").addEventListener("click", function () {
      const txt = document.getElementById("resReport").textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      this.textContent = "Copied ✓";
      setTimeout(() => { this.textContent = "Copy sealed report"; }, 1600);
    });
    document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
  }

  if (page === "settings") {
    const user = getUser();
    document.getElementById("profileName").value = user.name || "";
    document.getElementById("profileEmail").value = user.email || "";
    document.getElementById("saveProfile").addEventListener("click", function () {
      const name = document.getElementById("profileName").value.trim();
      if (!name) return;
      user.name = name;
      setUser(user);
      document.querySelectorAll("[data-user-name]").forEach(el => { el.textContent = name; });
      document.getElementById("saveMsg").textContent = "Saved in this browser ✓";
      logActivity("Profile updated");
    });
    document.getElementById("resetData").addEventListener("click", function () {
      localStorage.removeItem(REPORTS_KEY);
      localStorage.removeItem(ACTIVITY_KEY);
      document.getElementById("saveMsg").textContent = "Quote reports and activity cleared from this browser.";
    });
  }
});

/* Mobile menu + contact form (demo) */
document.addEventListener("DOMContentLoaded", function () {
  var btn = document.querySelector(".menu-btn");
  var links = document.querySelector(".navlinks");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  var form = document.getElementById("contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cName").value.trim();
      var email = document.getElementById("cEmail").value.trim();
      var msg = document.getElementById("cMsg").value.trim();
      var out = document.getElementById("contactMsg");
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || msg.length < 10) {
        out.style.color = "var(--red)";
        out.textContent = "Please add your name, a valid email, and a message of at least 10 characters.";
        return;
      }
      var saved = [];
      try { saved = JSON.parse(localStorage.getItem("quoteseal_contact_v1") || "[]"); } catch (err) { saved = []; }
      saved.unshift({ name: name, email: email, message: msg, at: new Date().toISOString() });
      localStorage.setItem("quoteseal_contact_v1", JSON.stringify(saved.slice(0, 20)));
      out.style.color = "var(--green)";
      out.textContent = "Saved in this browser ✓ — demo form, nothing was emailed or sent to a server.";
      form.reset();
    });
  }
});
