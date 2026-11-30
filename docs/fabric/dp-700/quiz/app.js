/* DP-700 practice quiz - plain JS, no dependencies. Progress is kept in localStorage. */
(function () {
  "use strict";

  var STORE = "dp700-quiz-v1";
  var MOCK_SIZE = 50, MOCK_MINUTES = 100, PASS_PCT = 80;   // readiness target, not the real pass mark (real exam: 700/1000 scaled)
  var app = document.getElementById("app");
  var Q = window.QUESTIONS.map(function (q, i) { q.id = i; return q; });
  var state = null;          // active session
  var timerHandle = null;

  /* ---------- storage ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
  }
  function save(p) { try { localStorage.setItem(STORE, JSON.stringify(p)); } catch (e) { /* private mode */ } }
  // progress = { stats: {id: {seen, right, last}}, flags: {id: true}, mocks: [{date, pct, pass}] }
  function progress() {
    var p = load();
    p.stats = p.stats || {}; p.flags = p.flags || {}; p.mocks = p.mocks || [];
    return p;
  }
  function record(id, correct) {
    var p = progress(), s = p.stats[id] || { seen: 0, right: 0, last: null };
    s.seen++; if (correct) s.right++; s.last = correct;
    p.stats[id] = s; save(p);
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    return a.slice().sort().join() === b.slice().sort().join();
  }
  // Question types: (default) choice, "order" (arrange o[] - the listed order IS the answer),
  // "yesno" (q.s = [{t: statement, a: true|false}]). Optional q.c links a case-study scenario in window.CASES.
  function isCorrect(q, p) {
    if (q.type === "dropdown") return q.slots.every(function (sl, i) { return p[i] === sl.a; });
    if (q.type === "match") return q.targets.every(function (t, i) { return p[i] === t.a; });
    if (q.type === "order") return p.length === q.o.length && p.every(function (v, i) { return v === i; });
    if (q.type === "yesno") return q.s.every(function (s, i) { return p[i] === s.a; });
    return sameSet(p, q.a);
  }
  function isAnswered(it) {
    var q = it.q, p = it.picked;
    if (q.type === "dropdown") return q.slots.every(function (sl, i) { return typeof p[i] === "number"; });
    if (q.type === "match") return q.targets.every(function (t, i) { return typeof p[i] === "number"; });
    if (q.type === "order") return p.length === q.o.length;
    if (q.type === "yesno") return q.s.every(function (s, i) { return typeof p[i] === "boolean"; });
    return p.length > 0;
  }
  function correctText(q) {
    if (q.type === "dropdown") return q.slots.map(function (sl) { return esc(sl.label) + " &rarr; <b>" + esc(sl.o[sl.a]) + "</b>"; }).join("<br>");
    if (q.type === "match") return q.targets.map(function (t) { return esc(t.t) + " &rarr; <b>" + esc(q.o[t.a]) + "</b>"; }).join("<br>");
    if (q.type === "order") return q.o.map(function (x, i) { return (i + 1) + ". " + esc(x); }).join(" &rarr; ");
    if (q.type === "yesno") return q.s.map(function (s) { return esc(s.t) + " = <b>" + (s.a ? "Yes" : "No") + "</b>"; }).join("<br>");
    return q.a.map(function (k) { return esc(q.o[k]); }).join(" &nbsp;|&nbsp; ");
  }
  function pickedText(q, p) {
    if (q.type === "dropdown") return q.slots.map(function (sl, i) { return esc(sl.label) + " &rarr; " + (typeof p[i] === "number" ? esc(sl.o[p[i]]) : "-"); }).join("<br>");
    if (q.type === "match") return q.targets.map(function (t, i) { return esc(t.t) + " &rarr; " + (typeof p[i] === "number" ? esc(q.o[p[i]]) : "-"); }).join("<br>");
    if (q.type === "order") return p.length ? p.map(function (k) { return esc(q.o[k]); }).join(" &rarr; ") : "(none)";
    if (q.type === "yesno") return q.s.map(function (s, i) { return typeof p[i] === "boolean" ? (p[i] ? "Yes" : "No") : "-"; }).join(" / ");
    return p.length ? p.map(function (k) { return esc(q.o[k]); }).join(" | ") : "(none)";
  }
  function caseHtml(q) {
    var c = q.c && window.CASES && window.CASES[q.c];
    return c ? "<div class='card case'><b>Case study: " + esc(c.title) + "</b><div class='q' style='font-size:.95rem'>" + esc(c.text) + "</div></div>" : "";
  }
  // ---- docs links, hints and per-option explanations ----
  // window.WHY_LIST entries: [question-text prefix, reasons aligned with q.o (or q.s / ordered steps)]
  function whyFor(q) {
    var l = window.WHY_LIST || [];
    for (var i = 0; i < l.length; i++) { if (q.q.indexOf(l[i][0]) === 0) return l[i][1]; }
    return null;
  }
  function docsFor(q) {
    var l = (window.DOCS && window.DOCS[q.t]) || [];
    return (q.l || []).concat(l);
  }
  function docsHtml(q, title) {
    var l = docsFor(q);
    if (!l.length) return "";
    return "<div class='docs'><b>" + title + "</b><ul>" + l.map(function (d) {
      return "<li><a target='_blank' rel='noopener' href='" + esc(d.u) + "'>" + esc(d.t) + "</a></li>";
    }).join("") + "</ul></div>";
  }
  function hintHtml(q) {
    return "<div class='hint'>" + (q.h ? "<div>" + esc(q.h) + "</div>" : "") +
      (docsFor(q).length ? docsHtml(q, "Read before you answer:") : "<div class='muted'>No docs linked for this topic.</div>") + "</div>";
  }
  // order = display order of option indexes (practice) or null for the written order
  function whyHtml(q, order) {
    var w = whyFor(q);
    if (!w) return "";
    var h = "<div class='why'><b>Why, option by option</b><ul>";
    if (q.type === "match") {
      q.targets.forEach(function (t, i) {
        h += "<li><b>" + esc(t.t) + "</b> &rarr; <b>" + esc(q.o[t.a]) + "</b>. " + esc(w[i] || "") + "</li>";
      });
    } else if (q.type === "dropdown") {
      q.slots.forEach(function (sl, i) {
        h += "<li><b>" + esc(sl.label) + "</b> &rarr; <b>" + esc(sl.o[sl.a]) + "</b>. " + esc(w[i] || "") + "</li>";
      });
    } else if (q.type === "yesno") {
      q.s.forEach(function (s, i) {
        h += "<li><b>" + esc(s.t) + "</b> &rarr; <b>" + (s.a ? "Yes" : "No") + "</b>. " + esc(w[i] || "") + "</li>";
      });
    } else if (q.type === "order") {
      q.o.forEach(function (x, i) { h += "<li><b>" + (i + 1) + ". " + esc(x) + "</b> &ndash; " + esc(w[i] || "") + "</li>"; });
    } else {
      (order || q.o.map(function (_, k) { return k; })).forEach(function (k) {
        var right = q.a.indexOf(k) >= 0;
        h += "<li><span class='" + (right ? "pass" : "fail") + "'>" + (right ? "&#10003; correct" : "&#10007; wrong") + "</span> " +
          "<b>" + esc(q.o[k]) + "</b><br>" + esc(w[k] || "") + "</li>";
      });
    }
    return h + "</ul></div>";
  }
  function mockPool() {
    // 46 stand-alone questions + one complete case study (like the real exam mix)
    var ids = Object.keys(window.CASES || {}), caseQs = [];
    if (ids.length) {
      var pick = ids[Math.floor(Math.random() * ids.length)];
      caseQs = Q.filter(function (q) { return q.c === pick; });
    }
    var rest = shuffle(Q.filter(function (q) { return !q.c; })).slice(0, MOCK_SIZE - caseQs.length);
    return rest.concat(caseQs);   // case questions last, in their written order
  }
  function fmt(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }

  /* ---------- home ---------- */
  function home() {
    stopTimer(); state = null;
    var p = progress(), seen = 0, right = 0, weak = [];
    Q.forEach(function (q) {
      var s = p.stats[q.id];
      if (s) { seen++; if (s.last) right++; else weak.push(q.id); }
    });
    var flagged = Object.keys(p.flags).filter(function (k) { return p.flags[k]; }).length;
    var byDom = [1, 2, 3].map(function (d) {
      var all = Q.filter(function (q) { return q.d === d; }), ok = 0, tried = 0;
      all.forEach(function (q) { var s = p.stats[q.id]; if (s) { tried++; if (s.last) ok++; } });
      return { d: d, total: all.length, tried: tried, ok: ok };
    });

    var h = "<h1>DP-700 Practice Quiz</h1>" +
      "<p class='muted'>Original practice questions for <b>Implementing Data Engineering Solutions Using Microsoft Fabric</b>. " +
      Q.length + " questions, mapped to the three skill areas. Not affiliated with Microsoft; not exam dumps.</p>";

    h += "<div class='card'><h2 style='margin-top:0'>Your progress</h2>" +
      "<div class='muted'>Answered at least once: " + seen + " / " + Q.length +
      " &middot; last answer correct: " + right + " &middot; to revisit: " + weak.length + " &middot; flagged: " + flagged + "</div>" +
      "<table><tr><th>Skill area</th><th>Tried</th><th>Last answer correct</th></tr>" +
      byDom.map(function (r) {
        return "<tr><td>" + esc(window.DOMAINS[r.d]) + "</td><td>" + r.tried + " / " + r.total +
          "</td><td>" + r.ok + "</td></tr>";
      }).join("") + "</table></div>";

    h += "<div class='card'><h2 style='margin-top:0'>Practice mode</h2>" +
      "<p class='muted'>Immediate feedback and explanation after each question.</p>" +
      "<label class='chk'><input type='checkbox' id='d1' checked> " + esc(window.DOMAINS[1]) + " (" + byDom[0].total + ")</label>" +
      "<label class='chk'><input type='checkbox' id='d2' checked> " + esc(window.DOMAINS[2]) + " (" + byDom[1].total + ")</label>" +
      "<label class='chk'><input type='checkbox' id='d3' checked> " + esc(window.DOMAINS[3]) + " (" + byDom[2].total + ")</label>" +
      "<div class='row' style='margin-top:10px'>" +
      "<label>Questions: <select id='count'><option>10</option><option>20</option><option selected>30</option><option value='0'>All</option></select></label>" +
      "<label class='chk'><input type='checkbox' id='unseen'> only unseen / wrong</label>" +
      "<button class='primary' id='startPractice'>Start practice</button></div></div>";

    h += "<div class='card'><h2 style='margin-top:0'>Mock exam</h2>" +
      "<p class='muted'>" + Math.min(MOCK_SIZE, Q.length) + " random questions, " + MOCK_MINUTES +
      " minutes, no feedback until the end. Readiness target " + PASS_PCT + "%. The real exam is scored 1-1000 (700 to pass); the percentage of correct answers needed is not published.</p>" +
      "<button class='primary' id='startMock'>Start mock exam</button>" +
      (p.mocks.length ? "<div class='muted' style='margin-top:8px'>Previous mocks: " +
        p.mocks.slice(-5).map(function (m) {
          return esc(m.date) + " &ndash; " + m.pct + "% " + (m.pass ? "(ready)" : "(not yet)");
        }).join(" &middot; ") + "</div>" : "") + "</div>";

    h += "<div class='card'><h2 style='margin-top:0'>Review</h2><div class='row'>" +
      "<button id='revWrong'" + (weak.length ? "" : " disabled") + ">Retry questions I got wrong (" + weak.length + ")</button>" +
      "<button id='revFlag'" + (flagged ? "" : " disabled") + ">Flagged questions (" + flagged + ")</button>" +
      "<button id='reset'>Reset progress</button></div></div>";

    app.innerHTML = h;

    document.getElementById("startPractice").onclick = function () {
      var doms = [1, 2, 3].filter(function (d) { return document.getElementById("d" + d).checked; });
      var pool = Q.filter(function (q) { return doms.indexOf(q.d) >= 0; });
      if (document.getElementById("unseen").checked) {
        pool = pool.filter(function (q) { var s = p.stats[q.id]; return !s || !s.last; });
      }
      var n = parseInt(document.getElementById("count").value, 10);
      pool = shuffle(pool);
      if (n) pool = pool.slice(0, n);
      if (!pool.length) { alert("No questions match this selection."); return; }
      start("practice", pool);
    };
    document.getElementById("startMock").onclick = function () {
      start("mock", mockPool());
    };
    document.getElementById("revWrong").onclick = function () {
      start("practice", shuffle(Q.filter(function (q) { return weak.indexOf(q.id) >= 0; })));
    };
    document.getElementById("revFlag").onclick = function () {
      var pp = progress();
      start("practice", shuffle(Q.filter(function (q) { return pp.flags[q.id]; })));
    };
    document.getElementById("reset").onclick = function () {
      if (confirm("Erase all saved progress in this browser?")) { localStorage.removeItem(STORE); home(); }
    };
  }

  /* ---------- session ---------- */
  function start(mode, pool) {
    state = {
      mode: mode, i: 0,
      items: pool.map(function (q) {
        var n = q.o ? q.o.length : 0;
        return { q: q, order: shuffle(Array.apply(null, Array(n)).map(function (_, k) { return k; })), picked: [], done: false };
      }),
      deadline: mode === "mock" ? Date.now() + MOCK_MINUTES * 60000 : null
    };
    stopTimer();
    if (state.deadline) {
      timerHandle = setInterval(function () {
        var left = Math.max(0, Math.round((state.deadline - Date.now()) / 1000));
        var el = document.getElementById("timer");
        if (el) { el.textContent = fmt(left); el.className = "timer" + (left < 300 ? " low" : ""); }
        if (left <= 0) finish();
      }, 1000);
    }
    render();
  }

  function hint(q) {
    if (q.type === "dropdown") return "For each item choose the correct option from the drop-down list. Each correct selection is worth one point.";
    if (q.type === "match") return "Drag each choice onto its target (or click a choice, then click a target). A choice can be used once, more than once, or not at all. Click a filled target to clear it.";
    if (q.type === "order") return "Click the steps in the correct order (click a chosen step again to remove it).";
    if (q.type === "yesno") return "For each statement choose Yes or No.";
    return q.a.length > 1 ? "Select " + q.a.length + " answers. Each correct answer is part of the solution." : "Select one answer.";
  }

  function optionsHtml(it, mock) {
    var q = it.q, show = it.done && !mock, h = "";
    if (q.type === "dropdown") {
      h += "<table>";
      q.slots.forEach(function (sl, i) {
        var v = it.picked[i], cls = "dd" + (show ? ((v === sl.a) ? " ok" : " bad") : "");
        h += "<tr><td>" + esc(sl.label) + "</td><td><select class='" + cls + "' data-s='" + i + "'" + (show ? " disabled" : "") + ">" +
          "<option value=''" + (typeof v === "number" ? "" : " selected") + ">-- select --</option>" +
          sl.o.map(function (x, k) { return "<option value='" + k + "'" + (v === k ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") +
          "</select>" + (show && v !== sl.a ? "<div class='muted'>Correct: <b>" + esc(sl.o[sl.a]) + "</b></div>" : "") + "</td></tr>";
      });
      return h + "</table>";
    }
    if (q.type === "match") {
      h += "<div class='chips'>" + it.order.map(function (o) {
        return "<span class='chip" + (it.armed === o ? " armed" : "") + "' draggable='" + (show ? "false" : "true") + "' data-c='" + o + "'>" + esc(q.o[o]) + "</span>";
      }).join("") + "</div><table>";
      q.targets.forEach(function (t, i) {
        var v = it.picked[i], cls = "slot" + (typeof v === "number" ? " filled" : "");
        if (show) cls += (v === t.a) ? " ok" : " bad";
        h += "<tr><td>" + esc(t.t) + "</td><td><div class='" + cls + "' data-t='" + i + "'>" +
          (typeof v === "number" ? esc(q.o[v]) : "<span class='muted'>drop here</span>") + "</div>" +
          (show && v !== t.a ? "<div class='muted'>Correct: <b>" + esc(q.o[t.a]) + "</b></div>" : "") + "</td></tr>";
      });
      return h + "</table>";
    }
    if (q.type === "yesno") {
      h += "<table>";
      q.s.forEach(function (s, i) {
        var v = it.picked[i];
        h += "<tr><td>" + esc(s.t) + (show ? " <span class='" + (v === s.a ? "pass" : "fail") + "'>&nbsp;(" + (s.a ? "Yes" : "No") + ")</span>" : "") + "</td><td style='white-space:nowrap'>" +
          ["Yes", "No"].map(function (lbl) {
            var val = lbl === "Yes", cls = "opt yn" + (v === val ? " sel" : "");
            if (show && v === val) cls += (v === s.a) ? " ok" : " bad";
            return "<button class='" + cls + "' style='display:inline-block;width:auto;margin:0 4px' data-s='" + i + "' data-v='" + (val ? 1 : 0) + "'" + (show ? " disabled" : "") + ">" + lbl + "</button>";
          }).join("") + "</td></tr>";
      });
      return h + "</table>";
    }
    it.order.forEach(function (orig, pos) {
      var cls = "opt", at = it.picked.indexOf(orig), sel = at >= 0, label = String.fromCharCode(65 + pos) + ".";
      if (q.type === "order") label = sel ? (at + 1) + "." : "&middot;";
      if (sel) cls += " sel";
      if (show && q.type !== "order") {
        var right = q.a.indexOf(orig) >= 0;
        if (right && sel) cls += " ok"; else if (right) cls += " miss"; else if (sel) cls += " bad";
      }
      h += "<button class='" + cls + "' data-o='" + orig + "'" + (show ? " disabled" : "") + ">" +
        "<span class='k'>" + label + "</span><span>" + esc(q.o[orig]) + "</span></button>";
    });
    return h;
  }

  function render() {
    var it = state.items[state.i], q = it.q, mock = state.mode === "mock";
    var pct = Math.round((state.i / state.items.length) * 100);
    var p = progress();

    var h = "<div class='row between'><button id='quit'>&larr; Quit</button>" +
      (mock ? "<span class='timer' id='timer'>" + fmt(Math.max(0, Math.round((state.deadline - Date.now()) / 1000))) + "</span>" : "") +
      "<span class='muted'>" + (state.i + 1) + " / " + state.items.length + "</span></div>" +
      "<div class='bar' style='margin:10px 0'><i style='width:" + pct + "%'></i></div>" + caseHtml(q) +
      "<div class='card'><div><span class='tag'>" + esc(window.DOMAINS[q.d]) + "</span><span class='tag'>" + esc(q.t) + "</span></div>" +
      "<div class='q'>" + esc(q.q) + "</div><div class='muted'>" + hint(q) + "</div>" + optionsHtml(it, mock);

    if (!mock && !it.done && it.hint) h += hintHtml(q);
    if (it.done && !mock) {
      var ok = isCorrect(q, it.picked);
      h += "<div class='feedback " + (ok ? "ok" : "bad") + "'><b>" + (ok ? "Correct." : "Not quite.") + "</b> " +
        (!ok && q.type === "order" ? "Correct order: " + correctText(q) + ". " : "") + esc(q.e) +
        whyHtml(q, it.order) + docsHtml(q, "Read more in the docs:") + "</div>";
    }

    h += "</div><div class='row between'>" +
      "<span class='row'><button id='prev'" + (state.i === 0 ? " disabled" : "") + ">Previous</button>" +
      "<button id='flag'>" + (p.flags[q.id] ? "Unflag" : "Flag") + "</button></span><span class='row'>";
    if (!mock && !it.done) h += "<button id='hintBtn'>" + (it.hint ? "Hide hint" : "Hint") + "</button>";
    if (!mock && !it.done) h += "<button class='primary' id='check'" + (isAnswered(it) ? "" : " disabled") + ">Check answer</button>";
    if (state.i < state.items.length - 1) h += "<button class='primary' id='next'>Next</button>";
    else h += "<button class='primary' id='finish'>" + (mock ? "Finish exam" : "Finish") + "</button>";
    h += "</span></div>";

    app.innerHTML = h;

    document.getElementById("quit").onclick = function () {
      if (confirm("Quit this session? Your answers so far in practice mode stay saved.")) home();
    };
    Array.prototype.forEach.call(app.querySelectorAll(".opt:not(.yn)"), function (b) {
      b.onclick = function () {
        if (it.done && !mock) return;
        var o = parseInt(b.getAttribute("data-o"), 10), at = it.picked.indexOf(o);
        if (q.type === "order" || q.a.length > 1) { if (at >= 0) it.picked.splice(at, 1); else it.picked.push(o); }
        else it.picked = [o];
        render();
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll(".yn"), function (b) {
      b.onclick = function () {
        if (it.done && !mock) return;
        it.picked[parseInt(b.getAttribute("data-s"), 10)] = b.getAttribute("data-v") === "1";
        render();
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll(".chip"), function (c) {
      var o = parseInt(c.getAttribute("data-c"), 10);
      c.onclick = function () { if (it.done && !mock) return; it.armed = (it.armed === o) ? null : o; render(); };
      c.ondragstart = function (e) { e.dataTransfer.setData("text/plain", String(o)); };
    });
    Array.prototype.forEach.call(app.querySelectorAll(".slot"), function (sl) {
      var t = parseInt(sl.getAttribute("data-t"), 10);
      sl.onclick = function () {
        if (it.done && !mock) return;
        if (typeof it.armed === "number") { it.picked[t] = it.armed; it.armed = null; }
        else if (typeof it.picked[t] === "number") { it.picked[t] = undefined; }
        render();
      };
      sl.ondragover = function (e) { e.preventDefault(); };
      sl.ondrop = function (e) {
        e.preventDefault();
        if (it.done && !mock) return;
        var v = parseInt(e.dataTransfer.getData("text/plain"), 10);
        if (!isNaN(v)) { it.picked[t] = v; it.armed = null; render(); }
      };
    });
    Array.prototype.forEach.call(app.querySelectorAll("select.dd, .dd"), function (sel) {
      sel.onchange = function () {
        if (it.done && !mock) return;
        var i = parseInt(sel.getAttribute("data-s"), 10);
        it.picked[i] = sel.value === "" ? undefined : parseInt(sel.value, 10);
        render();
      };
    });
    var $ = function (id) { return document.getElementById(id); };
    if ($("check")) $("check").onclick = function () {
      it.done = true; record(q.id, isCorrect(q, it.picked)); render();
    };
    if ($("hintBtn")) $("hintBtn").onclick = function () { it.hint = !it.hint; render(); };
    if ($("prev")) $("prev").onclick = function () { state.i--; render(); };
    if ($("next")) $("next").onclick = function () { state.i++; render(); };
    if ($("finish")) $("finish").onclick = function () {
      var open = state.items.filter(function (x) { return !isAnswered(x); }).length;
      if (open && !confirm(open + " question(s) unanswered. Finish anyway?")) return;
      finish();
    };
    $("flag").onclick = function () {
      var pp = progress(); pp.flags[q.id] = !pp.flags[q.id]; save(pp); render();
    };
  }

  /* ---------- results ---------- */
  function finish() {
    stopTimer();
    var mock = state.mode === "mock", right = 0, per = { 1: [0, 0], 2: [0, 0], 3: [0, 0] };
    state.items.forEach(function (it) {
      var ok = isCorrect(it.q, it.picked);
      if (mock) record(it.q.id, ok);                       // practice already recorded on "Check"
      if (ok) right++;
      per[it.q.d][1]++; if (ok) per[it.q.d][0]++;
    });
    var total = state.items.length, pct = Math.round((right / total) * 100), pass = pct >= PASS_PCT;
    if (mock) {
      var p = progress();
      p.mocks.push({ date: new Date().toISOString().slice(0, 10), pct: pct, pass: pass });
      save(p);
    }
    var h = "<h1>Results</h1><div class='card'><div style='font-size:1.6rem'>" + right + " / " + total + " &middot; " + pct + "% " +
      (mock ? "<span class='" + (pass ? "pass" : "fail") + "'>" + (pass ? "READY" : "NOT YET") + "</span>" : "") + "</div>" +
      "<table><tr><th>Skill area</th><th>Correct</th></tr>" +
      [1, 2, 3].map(function (d) {
        return "<tr><td>" + esc(window.DOMAINS[d]) + "</td><td>" + per[d][0] + " / " + per[d][1] + "</td></tr>";
      }).join("") + "</table></div>";

    var wrong = state.items.filter(function (it) { return !isCorrect(it.q, it.picked); });
    if (wrong.length) {
      h += "<h2>Review (" + wrong.length + " to look at)</h2>";
      wrong.forEach(function (it) {
        var q = it.q;
        h += caseHtml(q) + "<div class='card'><div><span class='tag'>" + esc(q.t) + "</span></div><div class='q'>" + esc(q.q) + "</div>" +
          "<div><b>Correct:</b> " + correctText(q) + "</div>" +
          "<div class='muted'><b>Your answer:</b> " + pickedText(q, it.picked) + "</div>" +
          "<div style='margin-top:6px'>" + esc(q.e) + "</div>" + whyHtml(q, null) + docsHtml(q, "Read more in the docs:") + "</div>";
      });
    }
    h += "<div class='row'><button class='primary' id='home'>Back to menu</button></div>";
    app.innerHTML = h;
    document.getElementById("home").onclick = home;
  }

  home();
})();
