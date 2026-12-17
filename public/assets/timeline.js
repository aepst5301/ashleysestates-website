/* Purchasing Timeline planner: pick co-op or condo, a pace and a start date, see real dates for every stage */
(function(){
  "use strict";
  var root = document.getElementById("tp"); if (!root) return;
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); };

  // r = days for [fast, typical, slower]. lane: seq | fin | bld | end
  var STAGES = [
    { lane:"seq", c:"#f0d28f", t:"#3b2a10", r:[1,2,2],    s:"Lender", link:{ href:"/partners#lenders", t:"Meet Ashley's lenders" },         n:"Consult a mortgage broker or lending institution", d:"1 to 2 days",
      x:"Get pre-approved first so you know your real budget, and so sellers take your offer seriously" },
    { lane:"seq", c:"#e2b563", t:"#3b2a10", r:[1,45,90],  s:"Find the home",           n:"Discover the right property", d:"1 day to 2–3 months",
      x:"Tour homes, compare buildings and neighborhoods, and narrow it down to the one. Some buyers find it on day one, most take a few months" },
    { lane:"seq", c:"#c98a4e", t:"#2b1808", r:[3,5,7],    s:"Negotiate",               n:"Negotiations", d:"3 days to 1 week",
      x:"Offer, counteroffer and agreement on price and terms. Ashley sends your offer package with it so the seller can say yes with confidence" },
    { lane:"seq", c:"#a9673b", t:"#fff",    r:[7,14,21],  s:"Contract", link:{ href:"/partners#attorneys", t:"Meet Ashley's attorneys" },        n:"Sign the contract", d:"1 to 3 weeks",
      x:"Your attorney reviews the building's financials and negotiates the contract. You sign and send the deposit, usually 10% of the price" },
    { lane:"fin", c:"#4b6b8c", t:"#fff",    r:[21,31,42], s:"Mortgage", link:{ href:"/partners#lenders", t:"Meet Ashley's lenders" },      n:"Mortgage application and commitment letter", d:"3 to 6 weeks",
      x:"The lender orders the appraisal, verifies your income and assets, and issues the commitment letter. This starts the same day as the building application, and the board needs the commitment letter before it reviews your package" },
    { lane:"bld", c:"#9cb385", t:"#1e2a14", r:[14,21,28], s:"Application",    n:"Co-op or condo application", d:"2 to 4 weeks",
      x:"Assemble the building's application: financial statement, tax returns, bank statements and reference letters. It starts the same day as the mortgage application, and Ashley checks every page before it goes in" },
    { lane:"bld", c:"#738f5a", t:"#fff",    r:[7,17,28],  s:"Board review", coop:true, n:"Board package review (co-op only)", d:"1 to 4 weeks",
      x:"The managing agent and the board read your package, then invite you to a short interview. Condos skip this and only need a waiver of the right of first refusal" },
    { lane:"bld", c:"#4e5a3f", t:"#fff",    r:[1,4,7],    s:"Approval",                n:"Board approval granted", d:"1 day to 1 week", dn:"after the board interview",
      x:"Most boards send their decision within a few days of the interview. Once approved, the closing can be scheduled" },
    { lane:"end", c:"#8b3a20", t:"#fff",    r:[7,10,14],  s:"Closing",                 n:"Closing day", d:"1 to 2 weeks", dn:"after board approval",
      x:"Final walkthrough, then everyone signs at the closing table: you, the seller, attorneys and the bank. You leave with the keys" }
  ];
  var LANE = { fin:"Financing", bld:"Building" };
  var KEY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/></svg>';
  var DAY = 864e5;

  var today = function(){ var d = new Date(); d.setHours(0,0,0,0); return d; };
  var add = function(d, n){ var x = new Date(d.getTime()); x.setDate(x.getDate() + Math.round(n)); return x; };
  var md = function(d){ return d.toLocaleDateString("en-US", { month:"short", day:"numeric" }); };
  var mdy = function(d){ return d.toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }); };
  var iso = function(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var span = function(n){
    n = Math.round(n);
    if (n < 7) return n + (n === 1 ? " day" : " days");
    var w = Math.round(n / 7); if (w < 9) return w + (w === 1 ? " week" : " weeks");
    var m = Math.round(n / 30.4 * 2) / 2; return m + " months";
  };

  // ---- state (kept between visits)
  var S = { type:"coop", pace:1, start:null, here:-1, sel:0 };
  try { var saved = JSON.parse(localStorage.getItem("ae-timeline-v1") || "null"); if (saved) { S.type = saved.type === "condo" ? "condo" : "coop"; S.pace = [0,1,2].indexOf(saved.pace) >= 0 ? saved.pace : 1; S.here = saved.here >= 0 && saved.here < 9 ? saved.here : -1; if (saved.start && S.here < 0) S.start = new Date(saved.start + "T00:00:00"); } } catch (e) {}
  var save = function(){ try { localStorage.setItem("ae-timeline-v1", JSON.stringify({ type:S.type, pace:S.pace, here:S.here, start:S.start ? iso(S.start) : null })); } catch (e) {} };

  // ---- schedule, in days from the start
  var plan = function(){
    var d = STAGES.map(function(st){ return st.r[S.pace]; }), s = [], e = [], skip = [];
    var t = 0;
    for (var i = 0; i < 4; i++) { s[i] = t; e[i] = t = t + d[i]; }
    var signed = t;
    // mortgage (05) and building application (06) start together; the board (07) gets the package once both are done
    s[4] = signed; e[4] = signed + d[4];
    s[5] = signed; e[5] = signed + d[5];
    var both = Math.max(e[4], e[5]);
    skip[6] = S.type === "condo";
    s[6] = both; e[6] = both + d[6];
    s[7] = skip[6] ? both : e[6]; e[7] = s[7] + d[7];
    s[8] = e[7]; e[8] = s[8] + d[8];
    var start = S.start || today(), off = 0;
    if (S.here >= 0) { off = s[S.here]; start = add(today(), -off); }
    return { s:s, e:e, skip:skip, start:start, total:e[8], off:off };
  };

  // ---- build static pieces
  var rowsEl = $("tpRows");
  rowsEl.innerHTML = '<div class="tp-lines" id="tpLines"></div>' + STAGES.map(function(st, i){
    return '<button type="button" class="tp-row" data-i="' + i + '" style="--c:' + st.c + ';--t:' + st.t + '" aria-pressed="false">' +
      '<span class="tp-lab"><span class="tp-n">' + String(i + 1).padStart(2, "0") + '</span><span class="tp-s">' + esc(st.s) + '</span>' + (LANE[st.lane] ? '<span class="tp-lane">' + LANE[st.lane] + '</span>' : '') + '</span>' +
      '<span class="tp-track"><span class="tp-bar"><span></span></span>' + (i === 8 ? '<span class="tp-key" aria-hidden="true">' + KEY + '</span>' : '') + '</span></button>';
  }).join("") + '<div class="tp-now" id="tpNow" hidden><b>Today</b></div><div class="tp-cur" id="tpCur"></div>';
  var rows = [].slice.call(rowsEl.querySelectorAll(".tp-row"));
  var P;

  var PAD = 1.06;
  var pct = function(days){ return (days / (P.total * PAD)) * 100; };
  var at = function(el, days){ el.style.left = "calc(var(--lab) + (100% - var(--lab)) * " + (pct(days) / 100).toFixed(4) + ")"; };

  function render(pop){
    P = plan();
    var trackW = rows[0].querySelector(".tp-track").clientWidth || 600;
    PAD = trackW < 420 ? 1.16 : 1.06;
    rows.forEach(function(r, i){
      var st = STAGES[i], bar = r.querySelector(".tp-bar"), lab = bar.firstChild;
      var skip = !!P.skip[i], done = S.here >= 0 && i !== S.here && P.e[i] <= P.s[S.here] && !skip;
      r.classList.toggle("is-skip", skip); r.classList.toggle("is-done", done);
      var left = pct(P.s[i]), w = skip ? pct(STAGES[6].r[S.pace]) : pct(P.e[i] - P.s[i]);
      bar.style.left = left + "%"; bar.style.width = w + "%";
      lab.textContent = skip ? "Co-op only" : done ? "Done" : span(P.e[i] - P.s[i]);
      bar.classList.toggle("out", trackW * w / 100 < lab.textContent.length * 6.6 + 20);
      if (skip) bar.classList.remove("out");
      r.setAttribute("aria-label", st.n + ", " + (skip ? "co-op only, skipped for condos" : md(add(P.start, P.s[i])) + " to " + md(add(P.start, P.e[i]))));
      if (i === 8) r.querySelector(".tp-key").style.left = (left + w) + "%";
    });
    // month lines + axis
    var end = add(P.start, P.total * PAD), ax = '<span style="left:0">' + md(P.start) + '</span>', ln = "";
    var m = new Date(P.start.getFullYear(), P.start.getMonth() + 1, 1);
    while (m < end) {
      var dd = (m - P.start) / DAY, p = pct(dd);
      if (p > 9 && p < 97) ax += '<span style="left:' + p + '%">' + m.toLocaleDateString("en-US", { month:"short" }) + (m.getMonth() === 0 ? " " + m.getFullYear() : "") + '</span>';
      ln += '<i class="m" style="left:' + p + '%"></i>';
      m = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    }
    $("tpAxis").innerHTML = ax; $("tpLines").innerHTML = ln;
    var now = (today() - P.start) / DAY, nowEl = $("tpNow");
    nowEl.hidden = !(now > 0.5 && now < P.total);
    if (!nowEl.hidden) at(nowEl, now);
    // tiles
    var keys = add(P.start, P.e[8]), from = S.here >= 0 ? today() : P.start;
    setTile("tpKeys", mdy(keys), "About " + span((keys - from) / DAY) + (S.here >= 0 ? " from today" : " from the start"), pop);
    setTile("tpSigned", md(add(P.start, P.e[3])), P.e[3] <= now ? "Already signed" : "Deposit due, usually 10%", pop);
    setTile("tpAppr", md(add(P.start, P.e[7])), S.type === "coop" ? "Board approval after the interview" : "Condo waiver of first refusal", pop);
    $("tpApprLbl").textContent = S.type === "coop" ? "Board approval around" : "Building approval around";
    // controls
    seg("tpType", S.type); seg("tpPace", String(S.pace));
    $("tpStart").value = iso(P.start);
    $("tpReset").hidden = !(S.here >= 0 || S.start || S.type !== "coop" || S.pace !== 1);
    detail();
    save();
  }
  function setTile(id, big, small, pop){
    var el = $(id), b = el.querySelector("b");
    if (b.textContent !== big) { b.textContent = big; if (pop) { b.classList.remove("tp-pop"); void b.offsetWidth; b.classList.add("tp-pop"); } }
    el.querySelector("em").textContent = small;
  }
  function seg(id, v){ [].forEach.call($(id).querySelectorAll("button"), function(b){ b.setAttribute("aria-pressed", String(b.dataset.v === v)); }); }

  // 05 mortgage and 06 application go hand in hand: showing one shows both, stacked
  var group = function(i){ return i === 4 || i === 5 ? [4, 5] : [i]; };
  function block(i){
    var st = STAGES[i], skip = !!P.skip[i];
    var done = S.here >= 0 && P.e[i] <= P.s[S.here] && group(S.here).indexOf(i) < 0 && !skip;
    var where = st.lane === "seq" ? "Step " + (i + 1) + " of 9" : st.lane === "fin" ? "Financing" : st.lane === "bld" ? "Building approval" : "The finish line";
    var when = skip ? "Skipped for condos" : done ? "Done" : md(add(P.start, P.s[i])) + " – " + md(add(P.start, P.e[i]));
    return '<div class="tp-blk" style="--c:' + st.c + '"><div class="tp-det__big">' + String(i + 1).padStart(2, "0") + '</div><div>' +
      '<div class="tp-det__chips"><span class="tp-chip"><i></i>' + esc(where) + '</span><span class="tp-chip tp-chip--date">' + esc(when) + '</span><span class="tp-chip">Usually ' + esc(st.d + (st.dn ? " " + st.dn : "")) + '</span></div>' +
      '<h3>' + esc(st.n) + '</h3><p>' + esc(st.x) + '</p></div></div>';
  }
  function detail(){
    var g = group(S.sel), first = g[0], last = g[g.length - 1];
    rows.forEach(function(r, k){ r.setAttribute("aria-pressed", String(g.indexOf(k) >= 0)); r.classList.remove("is-buddy"); });
    $("tpBody").innerHTML = g.map(block).join(g.length > 1 ? '<div class="tp-same"><span>At the same time</span></div>' : "");
    $("tpDet").classList.toggle("is-pair", g.length > 1);
    $("tpPrev").disabled = first === 0; $("tpNext").disabled = last === 8;
    var link = null; g.forEach(function(k){ if (!link && STAGES[k].link) link = STAGES[k].link; });
    var lk = $("tpLink");
    if (link) { lk.hidden = false; lk.href = link.href; lk.querySelector("span").textContent = link.t; } else lk.hidden = true;
    var here = $("tpHere"), on = S.here >= 0 && group(S.here)[0] === first;
    here.disabled = !!P.skip[first];
    here.setAttribute("aria-pressed", String(on));
    here.lastChild.textContent = on ? "You're here · undo" : g.length > 1 ? "I'm at these steps" : "I'm at this step";
  }

  // ---- events
  rowsEl.addEventListener("click", function(e){ var r = e.target.closest(".tp-row"); if (!r) return; stop(); S.sel = +r.dataset.i; detail(); });
  rowsEl.addEventListener("keydown", function(e){
    var d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return; e.preventDefault(); stop(); S.sel = Math.max(0, Math.min(8, S.sel + d)); detail(); rows[S.sel].focus();
  });
  $("tpType").addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; S.type = b.dataset.v; if (S.type === "condo" && S.here === 6) S.here = 5; render(true); });
  $("tpPace").addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; S.pace = +b.dataset.v; render(true); });
  $("tpStart").addEventListener("change", function(){ if (!this.value) return; S.start = new Date(this.value + "T00:00:00"); S.here = -1; render(true); });
  $("tpReset").addEventListener("click", function(){ S = { type:"coop", pace:1, start:null, here:-1, sel:S.sel }; render(true); });
  $("tpPrev").addEventListener("click", function(){ stop(); S.sel = Math.max(0, group(S.sel)[0] - 1); detail(); });
  $("tpNext").addEventListener("click", function(){ stop(); var g = group(S.sel); S.sel = Math.min(8, g[g.length - 1] + 1); detail(); });
  $("tpHere").addEventListener("click", function(){ stop(); var g0 = group(S.sel)[0]; S.here = S.here >= 0 && group(S.here)[0] === g0 ? -1 : g0; if (S.here >= 0) S.start = null; render(true); });
  var rt; window.addEventListener("resize", function(){ clearTimeout(rt); rt = setTimeout(function(){ render(false); }, 150); });

  // ---- play: a cursor walks the timeline and opens each stage as it passes
  var raf = 0, playBtn = $("tpPlay"), cur = $("tpCur");
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  function stop(){ if (!raf) return; cancelAnimationFrame(raf); raf = 0; cur.classList.remove("on"); playBtn.innerHTML = PLAY + "<span>Play</span>"; }
  playBtn.addEventListener("click", function(){
    if (raf) { stop(); return; }
    playBtn.innerHTML = PAUSE + "<span>Pause</span>"; cur.classList.add("on");
    var t0 = performance.now(), dur = 9000;
    (function tick(now){
      var k = Math.min(1, (now - t0) / dur), day = k * P.total;
      at(cur, day);
      var pick = -1;
      for (var i = 0; i < 9; i++) if (!P.skip[i] && P.s[i] <= day && day < P.e[i] && (pick < 0 || P.s[i] > P.s[pick])) pick = i;
      if (k >= 1) pick = 8;
      if (pick >= 0 && pick !== S.sel) { S.sel = pick; detail(); }
      if (k < 1) raf = requestAnimationFrame(tick); else { raf = 0; setTimeout(function(){ cur.classList.remove("on"); playBtn.innerHTML = PLAY + "<span>Play again</span>"; }, 700); }
    })(t0);
  });

  S.sel = S.here >= 0 ? S.here : 0;
  render(false);
})();
