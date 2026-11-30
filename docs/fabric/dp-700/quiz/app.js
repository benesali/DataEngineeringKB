/* DP-700 practice quiz - plain JS, no dependencies. Progress is kept in localStorage. */
(function () {
  "use strict";

  var STORE = "dp700-quiz-v1";
  var MOCK_SIZE = 50, MOCK_MINUTES = 100, PASS_PCT = 70;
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
  function fmt(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function docsLink(q) {
    return "https://learn.microsoft.com/en-us/search/?terms=" +
      encodeURIComponent("Microsoft Fabric " + q.t) + "&scope=Fabric";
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
      " minutes, no feedback until the end, pass mark " + PASS_PCT + "% (the real exam passes at 700/1000, scaled).</p>" +
      "<button class='primary' id='startMock'>Start mock exam</button>" +
      (p.mocks.length ? "<div class='muted' style='margin-top:8px'>Previous mocks: " +
        p.mocks.slice(-5).map(function (m) {
          return esc(m.date) + " &ndash; " + m.pct + "% " + (m.pass ? "(pass)" : "(fail)");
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
      start("mock", shuffle(Q).slice(0, MOCK_SIZE));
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
        return { q: q, order: shuffle(q.o.map(function (_, k) { return k; })), picked: [], done: false };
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

  function render() {
    var it = state.items[state.i], q = it.q, multi = q.a.length > 1, mock = state.mode === "mock";
    var pct = Math.round((state.i / state.items.length) * 100);
    var p = progress();

    var h = "<div class='row between'><button id='quit'>&larr; Quit</button>" +
      (mock ? "<span class='timer' id='timer'>" + fmt(Math.max(0, Math.round((state.deadline - Date.now()) / 1000))) + "</span>" : "") +
      "<span class='muted'>" + (state.i + 1) + " / " + state.items.length + "</span></div>" +
      "<div class='bar' style='margin:10px 0'><i style='width:" + pct + "%'></i></div>" +
      "<div class='card'><div><span class='tag'>" + esc(window.DOMAINS[q.d]) + "</span><span class='tag'>" + esc(q.t) + "</span></div>" +
      "<div class='q'>" + esc(q.q) + "</div>" +
      "<div class='muted'>" + (multi ? "Select all that apply (" + q.a.length + " correct)." : "Select one answer.") + "</div>";

    it.order.forEach(function (orig, pos) {
      var cls = "opt", sel = it.picked.indexOf(orig) >= 0;
      if (sel) cls += " sel";
      if (it.done && !mock) {
        var right = q.a.indexOf(orig) >= 0;
        if (right && sel) cls += " ok"; else if (right) cls += " miss"; else if (sel) cls += " bad";
      }
      h += "<button class='" + cls + "' data-o='" + orig + "'" + (it.done && !mock ? " disabled" : "") + ">" +
        "<span class='k'>" + String.fromCharCode(65 + pos) + ".</span><span>" + esc(q.o[orig]) + "</span></button>";
    });

    if (it.done && !mock) {
      var ok = sameSet(it.picked, q.a);
      h += "<div class='feedback " + (ok ? "ok" : "bad") + "'><b>" + (ok ? "Correct." : "Not quite.") + "</b> " +
        esc(q.e) + "<div class='muted' style='margin-top:6px'><a target='_blank' rel='noopener' href='" +
        docsLink(q) + "'>Search Microsoft Learn for this topic</a></div></div>";
    }

    h += "</div><div class='row between'>" +
      "<span class='row'><button id='prev'" + (state.i === 0 ? " disabled" : "") + ">Previous</button>" +
      "<button id='flag'>" + (p.flags[q.id] ? "Unflag" : "Flag") + "</button></span><span class='row'>";
    if (!mock && !it.done) h += "<button class='primary' id='check'" + (it.picked.length ? "" : " disabled") + ">Check answer</button>";
    if (state.i < state.items.length - 1) h += "<button class='primary' id='next'>Next</button>";
    else h += "<button class='primary' id='finish'>" + (mock ? "Finish exam" : "Finish") + "</button>";
    h += "</span></div>";

    app.innerHTML = h;

    document.getElementById("quit").onclick = function () {
      if (confirm("Quit this session? Your answers so far in practice mode stay saved.")) home();
    };
    Array.prototype.forEach.call(app.querySelectorAll(".opt"), function (b) {
      b.onclick = function () {
        if (it.done && !mock) return;
        var o = parseInt(b.getAttribute("data-o"), 10), at = it.picked.indexOf(o);
        if (multi) { if (at >= 0) it.picked.splice(at, 1); else it.picked.push(o); }
        else it.picked = [o];
        render();
      };
    });
    var $ = function (id) { return document.getElementById(id); };
    if ($("check")) $("check").onclick = function () {
      it.done = true; record(q.id, sameSet(it.picked, q.a)); render();
    };
    if ($("prev")) $("prev").onclick = function () { state.i--; render(); };
    if ($("next")) $("next").onclick = function () { state.i++; render(); };
    if ($("finish")) $("finish").onclick = function () {
      var open = state.items.filter(function (x) { return !x.picked.length; }).length;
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
      var ok = sameSet(it.picked, it.q.a);
      if (mock) record(it.q.id, ok);                       // practice already recorded on "Check"
      else if (!it.done) { /* skipped in practice: not counted */ }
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
      (mock ? "<span class='" + (pass ? "pass" : "fail") + "'>" + (pass ? "PASS" : "FAIL") + "</span>" : "") + "</div>" +
      "<table><tr><th>Skill area</th><th>Correct</th></tr>" +
      [1, 2, 3].map(function (d) {
        return "<tr><td>" + esc(window.DOMAINS[d]) + "</td><td>" + per[d][0] + " / " + per[d][1] + "</td></tr>";
      }).join("") + "</table></div>";

    var wrong = state.items.filter(function (it) { return !sameSet(it.picked, it.q.a); });
    if (wrong.length) {
      h += "<h2>Review (" + wrong.length + " to look at)</h2>";
      wrong.forEach(function (it) {
        var q = it.q;
        h += "<div class='card'><div><span class='tag'>" + esc(q.t) + "</span></div><div class='q'>" + esc(q.q) + "</div>" +
          "<div><b>Correct:</b> " + q.a.map(function (k) { return esc(q.o[k]); }).join(" &nbsp;|&nbsp; ") + "</div>" +
          "<div class='muted'><b>Your answer:</b> " +
          (it.picked.length ? it.picked.map(function (k) { return esc(q.o[k]); }).join(" | ") : "(none)") + "</div>" +
          "<div style='margin-top:6px'>" + esc(q.e) + "</div>" +
          "<div class='muted'><a target='_blank' rel='noopener' href='" + docsLink(q) + "'>Search Microsoft Learn</a></div></div>";
      });
    }
    h += "<div class='row'><button class='primary' id='home'>Back to menu</button></div>";
    app.innerHTML = h;
    document.getElementById("home").onclick = home;
  }

  home();
})();
