(function () {
  "use strict";

  var FOCUS = ["Refugees & displacement", "Mental health & wellbeing", "Women & girls", "Gender equality", "Youth",
    "Para sport & disability", "Social inclusion", "Education & employability", "Health & physical activity",
    "Peace & social cohesion", "Climate & environment", "Water safety", "Safeguarding & integrity"];
  var REGIONS = ["Africa", "Asia", "Europe", "Latin America", "Oceania", "Global", "Other"];
  var ISO = /^\d{4}-\d{2}-\d{2}$/;

  var search = new URLSearchParams(location.search);
  var EMBED = search.get("embed") === "1";
  if (EMBED) document.documentElement.classList.add("embed");

  var data = { calls: [], funders: [], updated: null };
  var state = { tab: "calls", q: "", region: "", focus: [], sort: "" };
  var TABS = ["calls", "funders", "partners"];
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- small helpers ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") n.textContent = v;           // data is always text, never HTML
      else if (k === "class") n.className = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function daysLeft(d) {
    if (!ISO.test(d || "")) return null;
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((new Date(d + "T00:00:00") - t) / 86400000);
  }
  function fmt(d) { return new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : ""; }

  /* ---------- filtering (faceted: each facet's counts ignore its own selection) ---------- */
  function regionsOf(item) { return state.tab === "calls" ? [item.region || "Global"] : (item.regions && item.regions.length ? item.regions : ["Global"]); }
  function textOf(item) {
    return (state.tab === "calls"
      ? [item.organisation, item.title, item.summary, item.criteria, item.audience, item.region, item.amount]
      : [item.name, item.country, item.geography, item.audience, item.orgTypes, item.amounts, item.sports, (item.regions || []).join(" ")]
    ).concat(item.focus || []).join(" ").toLowerCase();
  }
  function passQ(item) {
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    var hay = textOf(item);
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }
  function passRegion(item, region) {
    if (!region) return true;
    var r = regionsOf(item);
    return r.indexOf(region) !== -1 || r.indexOf("Global") !== -1;
  }
  function passFocus(item, focus) {
    if (!focus.length) return true;
    return (item.focus || []).some(function (f) { return focus.indexOf(f) !== -1; });
  }
  function isPartner(f) { return f.kind === "Resource"; }
  function items(tab) { return tab === "calls" ? data.calls : data.funders.filter(function (f) { return isPartner(f) === (tab === "partners"); }); }
  function filtered(opts) {
    opts = opts || {};
    var region = "region" in opts ? opts.region : state.region;
    var focus = "focus" in opts ? opts.focus : state.focus;
    var tab = opts.tab || state.tab;
    var saved = state.tab; state.tab = tab;
    var out = items(tab).filter(function (it) { return passQ(it) && passRegion(it, region) && passFocus(it, focus); });
    state.tab = saved;
    return out;
  }

  /* ---------- URL state: #calls?region=Oceania&focus=Youth&q=... ---------- */
  function readUrl() {
    var h = location.hash.replace(/^#/, "");
    var parts = h.split("?");
    state.tab = TABS.indexOf(parts[0]) !== -1 ? parts[0] : "calls";
    var p = new URLSearchParams(parts[1] || "");
    state.q = p.get("q") || "";
    state.region = REGIONS.indexOf(p.get("region")) !== -1 ? p.get("region") : "";
    state.focus = p.getAll("focus").filter(function (f) { return FOCUS.indexOf(f) !== -1; });
    if (state.tab === "funders" && p.get("type") === "Resource") state.tab = "partners"; // links made before the third tab
    state.sort = p.get("sort") || "";
  }
  function writeUrl(push) {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.region) p.set("region", state.region);
    state.focus.forEach(function (f) { p.append("focus", f); });
    if (state.sort) p.set("sort", state.sort);
    var qs = p.toString();
    var url = "#" + state.tab + (qs ? "?" + qs : "");
    if (url === location.hash) return;
    history[push ? "pushState" : "replaceState"](null, "", url);
  }

  /* ---------- rendering ---------- */
  function renderTabs() {
    TABS.forEach(function (t) {
      var b = $("tab-" + t);
      var on = state.tab === t;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    });
    $("countCalls").textContent = filtered({ tab: "calls" }).length;
    $("countFunders").textContent = filtered({ tab: "funders" }).length;
    $("countPartners").textContent = filtered({ tab: "partners" }).length;
  }

  function renderRegions() {
    var box = $("regionChips");
    box.textContent = "";
    [""].concat(REGIONS).forEach(function (r) {
      var n = filtered({ region: r }).length;
      var on = state.region === r;
      box.appendChild(el("button", {
        type: "button", class: "chip", "aria-pressed": String(on), "aria-disabled": n === 0 && !on ? "true" : null,
        onclick: function () { state.region = on && r ? "" : r; update(false); }
      }, [r || "All regions", el("span", { class: "n", text: String(n) })]));
    });
  }

  function renderFocus() {
    var box = $("focusBars");
    box.textContent = "";
    var counts = FOCUS.map(function (f) { return filtered({ focus: [f] }).length; });
    var max = Math.max.apply(null, counts.concat([1]));
    FOCUS.forEach(function (f, i) {
      var on = state.focus.indexOf(f) !== -1;
      var n = counts[i];
      box.appendChild(el("button", {
        type: "button", class: "bar" + (n === 0 && !on ? " zero" : ""), "aria-pressed": String(on),
        "aria-label": f + ", " + plural(n, "result", "results"),
        onclick: function () {
          state.focus = on ? state.focus.filter(function (x) { return x !== f; }) : state.focus.concat([f]);
          update(false);
        }
      }, [
        el("span", null, [el("span", { class: "lab", text: f }), el("span", { class: "track" }, [el("span", { class: "fill", style: "width:" + Math.round((n / max) * 100) + "%" })])]),
        el("span", { class: "num", text: String(n) })
      ]));
    });
  }

  function renderSort() {
    var opts = state.tab === "calls" ? [["deadline", "Closing soonest"], ["funder", "Funder A–Z"]] : [["name", "Name A–Z"], ["country", "Country"]];
    if (!opts.some(function (o) { return o[0] === state.sort; })) state.sort = "";
    var s = $("sort");
    s.textContent = "";
    opts.forEach(function (o) { s.appendChild(el("option", { value: o[0], text: o[1] })); });
    s.value = state.sort || opts[0][0];
  }

  function renderActive(count) {
    var box = $("activeChips");
    box.textContent = "";
    var chips = [];
    if (state.q) chips.push(["“" + state.q + "”", function () { state.q = ""; $("q").value = ""; }]);
    if (state.region) chips.push([state.region, function () { state.region = ""; }]);
    state.focus.forEach(function (f) { chips.push([f, function () { state.focus = state.focus.filter(function (x) { return x !== f; }); }]); });
    chips.forEach(function (c) {
      box.appendChild(el("span", { class: "pill" }, [c[0], el("button", { type: "button", "aria-label": "Remove filter " + c[0], text: "×", onclick: function () { c[1](); update(false); } })]));
    });
    if (chips.length > 1) box.appendChild(el("button", { type: "button", class: "linkbtn", text: "Clear all", onclick: clearAll }));
    var noun = state.tab === "calls" ? ["call", "calls"] : state.tab === "partners" ? ["platform or partner", "platforms and partners"] : ["funder", "funders"];
    $("resultCount").textContent = plural(count, noun[0], noun[1]);
    var nFilters = (state.region ? 1 : 0) + state.focus.length;
    $("filterCount").textContent = nFilters ? "(" + nFilters + ")" : "";
  }

  function chip(cls, text) { return el("span", { class: "tag " + cls, text: text }); }

  function callCard(c) {
    var n = daysLeft(c.deadline);
    var dueCls = n === null ? "rolling" : n <= 7 ? "soon" : n <= 30 ? "mid" : "later";
    var due = el("div", { class: "days " + dueCls, "aria-hidden": "true" },
      n === null ? [el("b", { text: "∞" }), el("span", { text: "Rolling" })]
                 : [el("b", { text: String(n) }), el("span", { text: n === 1 ? "day left" : "days left" })]);
    var tags = el("div", { class: "tags" });
    var st = statusLabel(c);
    tags.appendChild(el("span", { class: "tag status" + (c.verified ? " open" : /^Opens/.test(st) ? " soon" : ""), text: st }));
    if (c.region) tags.appendChild(chip("region", c.region));
    (c.focus || []).forEach(function (f) { tags.appendChild(chip("", f)); });
    var meta = el("div", { class: "meta" }, [
      el("span", null, ["Deadline: ", el("b", { text: n === null ? (c.deadline || "see funder's page") : fmt(c.deadline) + (n <= 30 ? " (" + plural(n, "day", "days") + " left)" : "") })]),
      c.amount ? el("span", null, ["Amount: ", el("b", { text: c.amount })]) : null,
      safeUrl(c.link) ? el("a", { class: "cta", href: safeUrl(c.link), target: "_blank", rel: "noopener noreferrer", text: "View call ↗" }) : null
    ]);
    return el("article", { class: "card call" }, [due, el("div", null, [
      el("button", { type: "button", class: "org", text: c.organisation, title: "See this funder", onclick: function () { openFunder(c.organisation); } }),
      el("h3", { text: c.title }),
      c.summary ? el("p", { text: c.summary }) : null,
      c.criteria ? el("p", null, [el("span", { class: "label", text: "Who can apply: " }), c.criteria]) : null,
      tags, meta
    ])]);
  }

  // Only calls Paddle Worldwide has checked on the funder's own page are shown as open.
  function statusLabel(c) {
    if (c.verified) return "Open: checked by Paddle Worldwide";
    var a = c.availability || "";
    if (/^Opens \d{4}-\d{2}-\d{2}$/.test(a)) return daysLeft(a.slice(6)) > 0 ? "Opens " + fmt(a.slice(6)) : "Open: check with funder";
    if (a === "Rolling") return "Rolling: check with funder";
    if (a === "Upcoming") return "Upcoming";
    if (a === "Watch for next round") return "Watch for next round";
    return "Not yet verified: check with funder";
  }

  function funderCard(f) {
    var tags = el("div", { class: "tags" });
    tags.appendChild(chip(f.kind === "Resource" ? "resource" : "kind", f.role || (f.kind === "Resource" ? "Platform or partner" : "Funder")));
    if (f.linkedinFirst && safeUrl(f.linkedin)) tags.appendChild(chip("linkedin", "Calls posted on LinkedIn"));
    (f.regions || []).forEach(function (r) { tags.appendChild(chip("region", r)); });
    (f.focus || []).forEach(function (x) { tags.appendChild(chip("", x)); });
    var links = el("div", { class: "links" }, [
      safeUrl(f.website) ? el("a", { href: safeUrl(f.website), target: "_blank", rel: "noopener noreferrer", text: "Website ↗" }) : null,
      safeUrl(f.linkedin) ? el("a", { href: safeUrl(f.linkedin), target: "_blank", rel: "noopener noreferrer", text: f.linkedinFirst ? "Follow on LinkedIn for new calls ↗" : "LinkedIn ↗" }) : null
    ]);
    var more = [["Geography", f.geography], ["Sports", f.sports], ["Audience", f.audience], ["Gender focus", f.gender]].filter(function (x) { return x[1]; });
    var openCalls = data.calls.filter(function (c) { return c.organisation.toLowerCase() === f.name.toLowerCase(); }).length;
    return el("article", { class: "card" }, [
      el("div", { class: "org", text: f.country || "" }),
      el("h3", { text: f.name }),
      tags,
      el("div", { class: "facts" }, [
        f.amounts ? el("div", null, [el("span", { class: "k", text: "Typical support" }), f.amounts]) : null,
        f.orgTypes ? el("div", null, [el("span", { class: "k", text: "Who can apply" }), f.orgTypes]) : null,
        f.federationAccess && f.federationAccess !== "Eligibility unverified" && f.federationAccess !== "Not a funding route" ? el("div", null, [el("span", { class: "k", text: "Route for federations" }), f.federationAccess]) : null
      ]),
      more.length ? el("details", null, [el("summary", { text: "More details" }), el("div", { class: "facts" }, more.map(function (m) {
        return el("div", null, [el("span", { class: "k", text: m[0] }), m[1]]);
      }))]) : null,
      el("div", { class: "meta" }, [
        openCalls ? el("button", { type: "button", class: "linkbtn", text: plural(openCalls, "call", "calls") + " →", onclick: function () { openCallsFor(f.name); } }) : null
      ]),
      links
    ]);
  }

  function sortList(list) {
    var s = state.sort;
    if (state.tab === "calls") {
      return list.slice().sort(s === "funder"
        ? function (a, b) { return a.organisation.localeCompare(b.organisation); }
        : function (a, b) {
            if (!!a.verified !== !!b.verified) return a.verified ? -1 : 1; // checked calls first
            var da = ISO.test(a.deadline), db = ISO.test(b.deadline);
            if (da && db) return a.deadline.localeCompare(b.deadline);
            if (da !== db) return da ? -1 : 1;
            return a.organisation.localeCompare(b.organisation);
          });
    }
    return list.slice().sort(s === "country"
      ? function (a, b) { return (a.country || "~").localeCompare(b.country || "~") || a.name.localeCompare(b.name); }
      : function (a, b) { return a.name.localeCompare(b.name); });
  }

  function renderList(list) {
    var box = $("list");
    box.textContent = "";
    if (!items(state.tab).length) {
      box.appendChild(el("div", { class: "empty", text: state.tab === "calls" ? "No calls are listed right now. Check back soon, or browse the funders." : "This list is empty." }));
      return;
    }
    if (!list.length) {
      box.appendChild(el("div", { class: "empty" }, [
        el("div", { text: "Nothing matches these filters." }),
        el("button", { type: "button", class: "linkbtn", text: "Clear all filters", onclick: clearAll })
      ]));
      return;
    }
    sortList(list).forEach(function (it) { box.appendChild(state.tab === "calls" ? callCard(it) : funderCard(it)); });
  }

  function notifyParent() {
    if (window.parent !== window) window.parent.postMessage({ type: "pw-funding-calls-height", height: document.documentElement.scrollHeight }, "*");
  }

  function update(push) {
    renderTabs(); renderRegions(); renderFocus(); renderSort();
    var list = filtered();
    renderActive(list.length);
    renderList(list);
    $("qclear").hidden = !state.q;
    writeUrl(push);
    notifyParent();
  }

  /* ---------- actions ---------- */
  function clearAll() { state.q = ""; $("q").value = ""; state.region = ""; state.focus = []; update(false); }
  function switchTab(t) { if (state.tab === t) return; state.tab = t; state.sort = ""; update(true); window.scrollTo({ top: 0 }); }
  function openFunder(name) {
    var f = data.funders.filter(function (x) { return x.name.toLowerCase() === String(name).toLowerCase(); })[0];
    state.tab = f && isPartner(f) ? "partners" : "funders"; state.region = ""; state.focus = []; state.q = name; $("q").value = name; state.sort = ""; update(true); $("results").focus(); }
  function openCallsFor(name) { state.tab = "calls"; state.region = ""; state.focus = []; state.q = name; $("q").value = name; state.sort = ""; update(true); $("results").focus(); }

  function openSheet(open) {
    $("filters").classList.toggle("open", open);
    $("backdrop").hidden = !open;
    $("filtersBtn").setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $("closeFilters").focus(); else $("filtersBtn").focus();
  }

  /* ---------- events ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[role=tab]"), function (b) {
    b.addEventListener("click", function () { switchTab(b.getAttribute("data-tab")); });
    b.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var i = TABS.indexOf(b.getAttribute("data-tab")), next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
        switchTab(next); $("tab-" + next).focus(); e.preventDefault();
      }
    });
  });
  var qTimer;
  $("q").addEventListener("input", function (e) {
    clearTimeout(qTimer);
    qTimer = setTimeout(function () { state.q = e.target.value.trim(); update(false); }, 150);
  });
  $("qclear").addEventListener("click", function () { state.q = ""; $("q").value = ""; update(false); $("q").focus(); });
  $("sort").addEventListener("change", function (e) { state.sort = e.target.value; update(false); });
  $("filtersBtn").addEventListener("click", function () { openSheet(true); });
  $("closeFilters").addEventListener("click", function () { openSheet(false); });
  $("applyFilters").addEventListener("click", function () { openSheet(false); });
  $("backdrop").addEventListener("click", function () { openSheet(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && $("filters").classList.contains("open")) openSheet(false); });
  window.addEventListener("popstate", function () { readUrl(); $("q").value = state.q; update(false); });

  /* ---------- load ---------- */
  readUrl();
  $("q").value = state.q;
  fetch("radar.json?v=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      // Calls whose deadline has passed are hidden, even if the file hasn't been updated since.
      data.calls = (d.calls || []).filter(function (c) { var n = daysLeft(c.deadline); return n === null || n >= 0; });
      data.funders = d.funders || [];
      data.updated = d.updated;
      $("statCalls").textContent = data.calls.length;
      $("statSoon").textContent = data.calls.filter(function (c) { var n = daysLeft(c.deadline); return n !== null && n <= 30; }).length;
      $("statFunders").textContent = data.funders.filter(function (f) { return !isPartner(f); }).length;
      $("statPartners").textContent = data.funders.filter(isPartner).length;
      if (d.updated) $("updated").textContent = "List updated " + new Date(d.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) + ".";
      update(false);
    })
    .catch(function () {
      $("list").textContent = "";
      $("list").appendChild(el("div", { class: "empty", text: "The list couldn't be loaded. Please try again in a few minutes." }));
      $("resultCount").textContent = "";
    });
})();
