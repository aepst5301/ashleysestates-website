/* Buyer's guide: purchasing timeline, buying requirements, closing cost calculator, preferred partners */
(function(){
  "use strict";
  var $ = function(id){ return document.getElementById(id); };
  var esc = function(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ================= PURCHASING TIMELINE ================= */
  // lane: seq | fin | bld | end. w = bar width (matches the printed timeline). c = color, t = text color on the bar
  var STAGES = [
    { lane: "seq", w: 1.7, c: "#f0d28f", t: "#3b2a10", s: "Lender", n: "Consult a mortgage broker or lending institution", d: "1 to 2 days",
      x: "Get pre-approved first so you know your real budget, and so sellers take your offer seriously" },
    { lane: "seq", w: 3.1, c: "#e2b563", t: "#3b2a10", s: "Find the home", n: "Discover the right property", d: "1 day to 2–3 months",
      x: "Tour homes, compare buildings and neighborhoods, and narrow it down to the one. Some buyers find it on day one, most take a few months" },
    { lane: "seq", w: 2.3, c: "#c98a4e", t: "#2b1808", s: "Negotiate", n: "Negotiations", d: "3 days to 1 week",
      x: "Offer, counteroffer and agreement on price and terms. Ashley sends your offer package with it so the seller can say yes with confidence" },
    { lane: "seq", w: 2.9, c: "#a9673b", t: "#fff", s: "Sign the contract", n: "Sign the contract", d: "1 to 3 weeks",
      x: "Your attorney reviews the building's financials and negotiates the contract. You sign and send the deposit, usually 10% of the price" },
    { lane: "fin", w: 1, c: "#4b6b8c", t: "#fff", s: "Mortgage application and commitment", n: "Mortgage application and commitment letter", d: "3 to 6 weeks",
      x: "The lender orders the appraisal, verifies your income and assets, and issues the commitment letter. This runs at the same time as the building approval" },
    { lane: "bld", w: 1.1, c: "#9cb385", t: "#1e2a14", s: "Application", n: "Co-op or condo application", d: "2 to 4 weeks",
      x: "Assemble the building's application: financial statement, tax returns, bank statements and reference letters. Ashley checks every page before it goes in" },
    { lane: "bld", w: 1, c: "#738f5a", t: "#fff", s: "Board review", n: "Board package review (co-op only)", d: "1 to 4 weeks",
      x: "The managing agent and the board read your package, then invite you to a short interview. Condos skip this and only need a waiver of the right of first refusal" },
    { lane: "bld", w: .75, c: "#4e5a3f", t: "#fff", s: "Approval", n: "Board approval granted", d: "1 day to 1 week", dn: "after the board interview",
      x: "Most boards send their decision within a few days of the interview. Once approved, the closing can be scheduled" },
    { lane: "end", w: 1, c: "#8b3a20", t: "#fff", s: "Closing", n: "Closing scheduled", d: "1 to 2 weeks", dn: "after board approval",
      x: "Final walkthrough, then everyone signs at the closing table: you, the seller, attorneys and the bank. You leave with the keys" }
  ];
  var LANE_NAME = { seq: "Step", fin: "Financing", bld: "Building approval", end: "Closing" };
  var tlRow = $("tlRow");
  if (tlRow) {
    var cur = 0, btns = [];
    var bar = function(st, i){
      return '<button type="button" class="tl__b" data-i="' + i + '" style="--c:' + st.c + ';--t:' + st.t + ';--w:' + st.w + '" aria-pressed="false" aria-label="' + esc(st.n + ", " + st.d + (st.dn ? " " + st.dn : "")) + '">' +
        '<span class="n num">' + String(i + 1).padStart(2, "0") + '</span><span class="s">' + esc(st.s) + '</span><span class="d">' + esc(st.d) + '</span><span class="x">' + (st.dn ? '<em>' + esc(st.d + " " + st.dn) + '</em>' : '') + esc(st.x) + '</span></button>';
    };
    var lane = function(name){ return STAGES.map(function(st, i){ return st.lane === name ? bar(st, i) : ""; }).join(""); };
    tlRow.innerHTML =
      '<div class="tl__seq">' + lane("seq") + '</div>' +
      '<div class="tl__fork">' +
        '<div class="tl__lane tl__lane--fin"><div class="tl__bars">' + lane("fin") + '</div><span class="tl__lbl">Financing</span></div>' +
        '<div class="tl__conc"><span>Running concurrently</span></div>' +
        '<div class="tl__lane tl__lane--bld"><span class="tl__lbl">Building approval</span><div class="tl__bars">' + lane("bld") + '</div></div>' +
      '</div>' +
      '<div class="tl__end">' + lane("end") + '</div>';
    btns = [].slice.call(tlRow.querySelectorAll(".tl__b")).sort(function(a, b){ return a.dataset.i - b.dataset.i; });
    var vertical = function(){ return matchMedia("(max-width:900px)").matches; };
    var pick = function(i, focus){
      cur = Math.max(0, Math.min(STAGES.length - 1, i));
      var st = STAGES[cur];
      btns.forEach(function(b, k){ b.setAttribute("aria-pressed", String(k === cur)); });
      var det = $("tlDetail"); det.style.setProperty("--c", st.c);
      $("tlBig").textContent = String(cur + 1).padStart(2, "0");
      $("tlTag").querySelector("span").textContent = (st.lane === "seq" ? "Step " + (cur + 1) + " of 9" : LANE_NAME[st.lane]) + (st.tag ? " · " + st.tag : "");
      $("tlName").textContent = st.n;
      $("tlDur").textContent = st.d + (st.dn ? " " + st.dn : "");
      $("tlDesc").textContent = st.x;
      $("tlPrev").disabled = cur === 0; $("tlNext").disabled = cur === STAGES.length - 1;
      if (focus) btns[cur].focus();
    };
    tlRow.addEventListener("click", function(e){
      var b = e.target.closest(".tl__b"); if (!b) return;
      var i = +b.dataset.i;
      // on phones a second tap on the open stage closes it
      if (vertical() && i === cur && b.getAttribute("aria-pressed") === "true") { b.setAttribute("aria-pressed", "false"); return; }
      pick(i);
    });
    tlRow.addEventListener("keydown", function(e){
      var d = (e.key === "ArrowRight" || e.key === "ArrowDown") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowUp") ? -1 : 0;
      if (!d) return; e.preventDefault(); pick(cur + d, true);
    });
    $("tlPrev").addEventListener("click", function(){ pick(cur - 1); });
    $("tlNext").addEventListener("click", function(){ pick(cur + 1); });
    pick(0);
  }

  /* ================= BUYING REQUIREMENTS ================= */
  var REQ = {
    coop: {
      t: "NYC Co-op", cap: "77 Bleecker Street, closed by Ashley",
      lede: "In a co-op you buy shares in the building, so the board reviews every buyer's finances before it approves the sale. Here's what goes into a strong package",
      facts: [["20%+", "Down payment", "Set by each building, some ask 25% or more"], ["25–30%", "Debt to income", "The most many boards will accept"], ["1–2 yrs", "Liquidity", "Carrying costs left in the bank after closing"]],
      list: [
        ["REBNY financial statement", "Assets, liabilities, income and expenses, with your debt to income and post-closing liquidity worked out", "", ["/financial-statement", "Fill out the financial statement"]],
        ["Buyer bio for the board", "A short letter on who you are, so the board sees a responsible, easy approval", "", ["/buyer-bio", "See sample bios and write yours"]],
        ["Pre-approval letter", "From your lender, showing you're cleared to finance", "If financing", ["/partners#lenders", "Meet Ashley's lenders"]],
        ["Proof of funds", "A recent bank or brokerage statement covering the down payment and closing costs", "", ["@mail", ""]],
        ["Extra documents", "Credit report, recent pay stubs and the last two years of tax returns", "If requested"]
      ]
    },
    condo: {
      t: "NYC Condo", cap: "The Caledonia, closed by Ashley",
      lede: "With a condo you own real property, so approval is simpler. There's no board interview, and the building's review is mostly a formality",
      facts: [["10%+", "Down payment", "Many buildings allow up to 90% financing"], ["None", "Board interview", "The board only holds a right of first refusal"], ["2–4 wks", "Approval", "Typical time for the building application"]],
      list: [
        ["Submit Offer Form", "Your offer, financing and a one-page financial summary, all in one place", "", ["/offer-form", "Fill out the offer form"]],
        ["Pre-approval letter", "From your lender, showing you're cleared to finance", "If financing", ["/partners#lenders", "Meet Ashley's lenders"]],
        ["Proof of funds", "A recent bank or brokerage statement covering the down payment and closing costs", "", ["@mail", ""]],
        ["Extra documents", "Credit report, recent pay stubs and the last two years of tax returns", "If requested"]
      ]
    }
  };
  var reqBody = $("reqBody");
  var MAIL = "a.epstein@casa-blanca.com";
  if (reqBody) reqBody.addEventListener("click", function(e){
    var b = e.target.closest(".req__copy"); if (!b) return;
    var done = function(){ var em = b.querySelector("em"); em.textContent = "Copied"; b.classList.add("is-done"); setTimeout(function(){ em.textContent = "Copy"; b.classList.remove("is-done"); }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(b.dataset.copy).then(done, function(){});
    else { var t = document.createElement("textarea"); t.value = b.dataset.copy; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch(x){} t.remove(); }
  });
  if (reqBody) {
    var paintReq = function(v){
      var R = REQ[v];
      reqBody.innerHTML =
        '<h3 class="req__t">' + R.t + '</h3><p class="req__lede">' + esc(R.lede) + '</p>' +
        '<div class="req__facts">' + R.facts.map(function(f){ return '<div><b class="num">' + f[0] + '</b><span>' + f[1] + '</span><small>' + esc(f[2]) + '</small></div>'; }).join("") + '</div>' +
        '<ol class="req__list">' + R.list.map(function(l){ var L = l[3]; return '<li' + (l[2] === "If requested" ? ' class="opt"' : '') + '><b>' + esc(l[0]) + '</b>' + (l[2] ? '<span class="tag">' + l[2] + '</span>' : '<span></span>') + '<p>' + esc(l[1]) + '</p>' +
          (L && L[0] === "@mail" ? '<div class="req__mail"><span>Send the PDF to</span><button type="button" class="req__copy" data-copy="' + MAIL + '">' + MAIL + '<em>Copy</em></button><a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=' + MAIL + '&amp;su=Proof%20of%20funds" target="_blank" rel="noopener">Open in Gmail</a></div>' : '') +
          (L && L[0] !== "@mail" ? '<a class="req__act" href="' + esc(L[0]) + '">' + esc(L[1]) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>' : '') + '</li>'; }).join("") + '</ol>';
      $("reqCap").textContent = R.cap;
      [].forEach.call(document.querySelectorAll(".req__pic img"), function(im){ im.classList.toggle("on", im.dataset.v === v); });
    };
    var seg = $("reqSeg"), req = $("req");
    seg.addEventListener("click", function(e){
      var b = e.target.closest("button"); if (!b || b.getAttribute("aria-pressed") === "true") return;
      var v = b.dataset.v;
      [].forEach.call(seg.querySelectorAll("button"), function(x, i){ var on = x === b; x.setAttribute("aria-pressed", String(on)); if (on) seg.style.setProperty("--i", i); });
      req.classList.add("swap");
      setTimeout(function(){ paintReq(v); req.classList.remove("swap"); }, 280);
    });
    var startV = /condo/i.test(location.hash) ? "condo" : "coop";
    if (startV === "condo") { [].forEach.call(seg.querySelectorAll("button"), function(x, i){ var on = x.dataset.v === "condo"; x.setAttribute("aria-pressed", String(on)); if (on) seg.style.setProperty("--i", i); }); }
    paintReq(startV);
    window.addEventListener("hashchange", function(){ var b = seg.querySelector('button[data-v="' + (/condo/i.test(location.hash) ? "condo" : "coop") + '"]'); if (b) b.click(); });
  }

  /* ================= CLOSING COST CALCULATOR (NYC, Hauseit math) ================= */
  if ($("ccPrice")) (function(){
    var API = "https://portal.gongrealty.com/api/coop-listing";
    var num = function(v){ var n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.]/g, "")); return isFinite(n) ? n : 0; };
    var usd = function(n){ return "$" + Math.round(n).toLocaleString("en-US"); };
    var pctTxt = function(n, p){ return p > 0 ? (Math.round(n / p * 10000) / 100).toFixed(2) + "%" : "--"; };
    var S = { type: "condo", fin: 80, addr: null, url: null };

    function mansionTax(p){
      var r = p >= 25e6 ? .039 : p >= 20e6 ? .0375 : p >= 15e6 ? .035 : p >= 10e6 ? .0325 : p >= 5e6 ? .0225 : p >= 3e6 ? .015 : p >= 2e6 ? .0125 : p >= 1e6 ? .01 : 0;
      return Math.round(p * r);
    }
    function buyer(p, type, loan, newDev, atty){
      var fin = loan > 0, coop = type === "coop", house = type === "house";
      var g = { tax: [], lender: [], title: [], bldg: [] };
      var add = function(grp, label, amt, show, extra){ if (show) g[grp].push(Object.assign({ l: label, a: amt }, extra || {})); };
      add("tax", "Mansion tax", mansionTax(p), true);
      add("tax", "Mortgage recording tax", loan >= 500000 ? Math.round(loan * .01925) : Math.round(loan * .018), !coop && fin);
      add("tax", "NYC transfer tax", p <= 500000 ? Math.round(p * .01) : Math.round(p * .01425), newDev, { tag: "New dev" });
      add("tax", "NY State transfer tax", p >= 3e6 ? Math.round(p * .0065) : Math.round(p * .004), newDev, { tag: "New dev" });
      add("lender", "Bank’s attorney", 1000, fin);
      add("lender", "Loan application fee", 1000, fin);
      add("lender", "Appraisal", 750, fin);
      add("lender", "Title insurance, lender’s policy", Math.round(loan * .0015), fin && !coop);
      add("lender", "Mortgage recording fee", 200, fin && !coop);
      add("lender", "Recognition agreement", 350, fin && coop);
      add("lender", "UCC-1 filing", 100, fin && coop);
      add("title", "Buyer’s attorney", atty, true);
      add("title", "Sponsor’s attorney", 3000, newDev, { tag: "New dev" });
      add("title", "Title insurance, owner’s policy", Math.round(p * .0045), !coop);
      add("title", "Title search", 600, !coop);
      add("title", "Title endorsements", 250, !coop);
      add("title", "Title closer", 300, !coop);
      add("title", "Deed recording", 200, !coop);
      add("title", "Survey", 300, house);
      add("title", "Lien search", 300, coop);
      add("bldg", "Board application", 500, !house);
      add("bldg", "Move-in fee", 500, !house);
      add("bldg", "Move-in deposit", 1000, !house, { tag: "Refundable" });
      add("bldg", "Building questionnaire", 350, !house);
      add("bldg", "Credit check", 100, true);
      return g;
    }
    function seller(p, type, hasMtg, poa, commPct, flipPct, atty, newDev){
      var coop = type === "coop", bldg = type !== "house";
      var cents = function(x){ return Math.round(x * 100) / 100; };
      var g = { comm: [], tax: [], title: [], bldg: [] };
      var add = function(grp, label, amt, show, extra){ if (show) g[grp].push(Object.assign({ l: label, a: amt }, extra || {})); };
      add("comm", "Broker commission (" + (Math.round(commPct * 100) / 100) + "%)", Math.max(0, cents(p * commPct / 100)), true);
      var rounded = Math.ceil(p / 500) * 500;
      if (newDev) {
        add("tax", "NYC transfer tax", 0, true, { tag: "Buyer pays" });
        add("tax", "NY State transfer tax", 0, true, { tag: "Buyer pays" });
      } else {
        add("tax", "NYC transfer tax", cents(p * (p <= 500000 ? .01 : .01425)), true);
        add("tax", "NY State transfer tax", cents(rounded * (p < 3e6 ? .004 : .0065)), true);
      }
      add("tax", "Co-op stock transfer tax", 50, coop);
      add("tax", "Co-op transfer tax filing", 100, coop);
      add("title", "Seller’s attorney", atty, true);
      add("title", "Loan payoff fee", 50, hasMtg);
      add("title", "Mortgage satisfaction recording", 100, hasMtg && !coop);
      add("title", "UCC-3 termination", 75, hasMtg && coop);
      add("title", "Power of attorney recording", 125, poa);
      add("bldg", "Flip tax (" + (Math.round(flipPct * 100) / 100) + "%)", cents(p * flipPct / 100), coop && flipPct > 0);
      add("bldg", "Managing agent closing fee", 500, bldg);
      add("bldg", "Move-out fee", 500, bldg);
      return g;
    }
    var BG = [["tax", "Taxes", "#5e1621"], ["lender", "Lender", "#4b6b8c"], ["title", "Attorney and title", "#1d1b19"], ["bldg", "Building", "#c9a27a"]];
    var SG = [["comm", "Commission", "#5e1621"], ["tax", "Transfer taxes", "#4b6b8c"], ["title", "Attorney and payoff", "#1d1b19"], ["bldg", "Building", "#c9a27a"]];
    function paint(g, groups, p, rowsEl, stackEl, legEl){
      var total = 0, sums = {}, html = "", stack = "", leg = "";
      groups.forEach(function(G){ sums[G[0]] = g[G[0]].reduce(function(s, r){ return s + r.a; }, 0); total += sums[G[0]]; });
      groups.forEach(function(G){
        var rows = g[G[0]]; if (!rows.length) return;
        if (sums[G[0]] > 0) { stack += '<i style="flex-grow:' + sums[G[0]] + ';background:' + G[2] + '"></i>'; leg += '<span style="--c:' + G[2] + '">' + G[1] + '</span>'; }
        html += '<div class="cc__grp"><div class="cc__gh" style="--c:' + G[2] + '"><span>' + G[1] + '</span><span class="num">' + usd(sums[G[0]]) + '</span></div>';
        rows.forEach(function(r){
          var tag = r.tag ? '<span class="t">' + esc(r.tag) + '</span>' : "";
          html += '<div class="cc__r' + (r.a === 0 ? " zero" : "") + '"><span class="l">' + esc(r.l) + tag + '</span><span class="a num">' + (r.a === 0 && r.tag === "Buyer pays" ? "--" : usd(r.a)) + '</span><span class="p num">' + pctTxt(r.a, p) + '</span></div>';
        });
        html += '</div>';
      });
      rowsEl.innerHTML = html; stackEl.innerHTML = stack; legEl.innerHTML = leg;
      return total;
    }
    var TYPE_NAME = { condo: "Condo", coop: "Co-op", house: "House, 1 to 3 family" };
    function read(){
      return { p: num($("ccPrice").value), loan: num($("ccLoan").value), newDev: $("newDev").checked, hasMtg: $("hasMtg").checked, poa: $("poa").checked,
        comm: num($("comm").value), flip: num($("flip").value), bAtty: num($("bAtty").value), sAtty: num($("sAtty").value) };
    }
    function calc(){
      var v = read(), p = v.p;
      $("flipBox").classList.toggle("hide", S.type !== "coop");
      $("finLab").textContent = S.type === "coop" ? "Buyer financing" : "Buyer mortgage";
      if (p < 1) {
        ["bTot","sTot","bKey","sKey","sumPrice","sumBuyer","sumSeller"].forEach(function(id){ $(id).textContent = "--"; });
        ["bRows","sRows","bStack","sStack","bLegend","sLegend"].forEach(function(id){ $(id).innerHTML = ""; });
        ["bPct","sPct","sumBuyerS","sumSellerS","sumLoan"].forEach(function(id){ $(id).textContent = "Enter a price"; });
        return;
      }
      var loan = Math.min(v.loan, p);
      var bt = paint(buyer(p, S.type, loan, v.newDev, v.bAtty), BG, p, $("bRows"), $("bStack"), $("bLegend"));
      var st = paint(seller(p, S.type, v.hasMtg, v.poa, v.comm, v.flip, v.sAtty, v.newDev), SG, p, $("sRows"), $("sStack"), $("sLegend"));
      var down = p - loan;
      $("bTot").textContent = usd(bt); $("bPct").textContent = pctTxt(bt, p) + " of the price";
      $("sTot").textContent = usd(st); $("sPct").textContent = pctTxt(st, p) + " of the price";
      $("bKeyL").textContent = loan > 0 ? "Cash needed at closing (" + usd(down) + " down)" : "Cash needed at closing (all cash)";
      $("bKey").textContent = usd(down + bt);
      $("sKey").textContent = usd(p - st);
      $("sumPrice").textContent = usd(p);
      $("sumLoan").textContent = loan > 0 ? usd(loan) + " " + (S.type === "coop" ? "financed" : "mortgage") : "All cash";
      $("sumBuyer").textContent = usd(bt); $("sumBuyerS").textContent = pctTxt(bt, p) + " · brings " + usd(down + bt);
      $("sumSeller").textContent = usd(st); $("sumSellerS").textContent = pctTxt(st, p) + " · nets " + usd(p - st);
      $("sumType").textContent = TYPE_NAME[S.type] + (v.newDev ? ", new development" : "");
      var a = $("sumAddr");
      if (S.addr) a.innerHTML = S.url ? '<a href="' + esc(S.url) + '" target="_blank" rel="noopener">' + esc(S.addr) + '</a>' : esc(S.addr);
      else a.textContent = usd(p) + " " + TYPE_NAME[S.type].split(",")[0].toLowerCase();
    }
    function pressSeg(el, val){
      var idx = -1;
      [].forEach.call(el.querySelectorAll("button"), function(b, i){ var on = b.dataset.v === String(val); if (on) idx = i; b.setAttribute("aria-pressed", String(on)); });
      el.classList.toggle("off", idx < 0);
      if (idx >= 0) el.style.setProperty("--i", idx);
    }
    pressSeg($("ccType"), S.type); pressSeg($("ccFin"), S.fin);
    function setFin(pct){ S.fin = pct; pressSeg($("ccFin"), pct); $("ccLoan").value = usd(num($("ccPrice").value) * pct / 100); }
    $("ccType").addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; S.type = b.dataset.v; pressSeg($("ccType"), S.type); calc(); });
    $("ccFin").addEventListener("click", function(e){ var b = e.target.closest("button"); if (!b) return; setFin(+b.dataset.v); calc(); });
    ["ccPrice", "ccLoan", "bAtty", "sAtty"].forEach(function(id){
      var el = $(id);
      el.addEventListener("input", function(){
        var n = num(el.value), fromEnd = el.value.length - (el.selectionEnd || 0);
        el.value = el.value.replace(/[^0-9]/g, "") ? usd(n) : "";
        try { var pos = Math.max(1, el.value.length - fromEnd); el.setSelectionRange(pos, pos); } catch (_) {}
        if (id === "ccPrice") { if (S.fin != null) $("ccLoan").value = usd(n * S.fin / 100); S.addr = null; S.url = null; }
        if (id === "ccLoan") { var p = num($("ccPrice").value); S.fin = null; pressSeg($("ccFin"), num(el.value) === 0 ? 0 : (p ? Math.round(num(el.value) / p * 100) : -1)); }
        calc();
      });
    });
    ["comm", "flip"].forEach(function(id){ $(id).addEventListener("input", calc); });
    ["newDev", "hasMtg", "poa"].forEach(function(id){ $(id).addEventListener("change", calc); });
    function mapType(t){
      t = (t || "").toLowerCase();
      if (/co-?op/.test(t) && !/condop/.test(t)) return "coop";
      if (/condo/.test(t)) return "condo";
      if (/house|town|family|multi/.test(t)) return "house";
      return null;
    }
    $("seForm").addEventListener("submit", function(e){
      e.preventDefault();
      var url = $("seUrl").value.trim(), st = $("seStatus"), btn = $("seBtn");
      st.className = "cc__st";
      if (!/streeteasy\.com\//i.test(url)) { st.className = "cc__st err"; st.textContent = "Paste a StreetEasy listing link, like streeteasy.com/building/…/4b"; $("seUrl").focus(); return; }
      btn.disabled = true; btn.textContent = "Looking it up…"; st.textContent = "Reading the listing on StreetEasy…";
      fetch(API + "?url=" + encodeURIComponent(url)).then(function(r){ return r.json(); }).then(function(d){
        if (!d || !d.ok) throw new Error((d && d.error) || "StreetEasy didn’t return this listing right now. Enter the price below instead");
        if (d.price) $("ccPrice").value = usd(d.price);
        var t = mapType(d.buildingType); if (t) { S.type = t; pressSeg($("ccType"), t); }
        var pct = S.fin == null ? 80 : S.fin;
        if (d.maxFinancingPercent > 0 && pct > d.maxFinancingPercent) pct = [90, 80, 75, 70].filter(function(x){ return x <= d.maxFinancingPercent; })[0] || 0;
        setFin(pct);
        S.addr = d.address || null; S.url = d.url || url;
        var bits = [];
        if (d.buildingType) bits.push(d.buildingType);
        if (d.maxFinancingPercent > 0) bits.push("building allows " + d.maxFinancingPercent + "% financing");
        if (d.maintenance) bits.push("maintenance " + usd(d.maintenance) + "/mo");
        if (d.commonCharges) bits.push("common charges " + usd(d.commonCharges) + "/mo");
        if (d.taxes) bits.push("taxes " + usd(d.taxes) + "/mo");
        st.className = "cc__st ok";
        st.textContent = "Filled in " + (d.address || "the listing") + (d.price ? " at " + usd(d.price) : "") + (bits.length ? ": " + bits.join(", ") : "") + (d.price ? "" : ". Add the price below");
        calc();
      }).catch(function(err){
        st.className = "cc__st err"; st.textContent = (err && err.message) || "Couldn’t reach StreetEasy. Enter the price below instead";
      }).then(function(){ btn.disabled = false; btn.textContent = "Fill from StreetEasy"; });
    });
    calc();
  })();

  /* ================= PREFERRED PARTNERS ================= */
  // Add people here. The section stays hidden while this list is empty.
  // { cat: "Finance", name: "", company: "", title: "", phone: "212-555-0100", email: "", web: "https://...", photo: "assets/partners/name.jpg" }
  var PARTNERS = [
    { cat:"Attorneys", name:"Wexler & Kaufman PLLC", title:"Real Estate Attorneys · Marc Kaufman", phone:"(516) 242-2404", email:"info@wlklegal.com", web:"https://wlklegal.com", photo:"/assets/partners/marc-kaufman.jpg" },
    { cat:"Attorneys", name:"Weidenbaum & Harari LLP", title:"Real Estate Attorneys · Barry Weidenbaum", phone:"(212) 832-7400", email:"bjw@whfirm.com", web:"https://whfirm.com", photo:"/assets/partners/barry-weidenbaum.jpg" },
    { cat:"Attorneys", name:"Romer Debbas LLP", title:"Real Estate Attorneys · Michael Romer", phone:"(212) 888-3100", email:"mromer@romerdebbas.com", web:"https://romerdebbas.com", photo:"/assets/partners/michael-romer.jpg" },
    { cat:"Lenders", name:"Christopher D. Ruddle", company:"Chase", title:"Sr. Home Lending Advisor II · NMLS #602271", phone:"(917) 682-4878", email:"christopher.d.ruddle@chase.com", web:"https://homelendingadvisor.chase.com/ny/new-york/1290-avenue-of-the-americas-hla-602271", photo:"/assets/partners/christopher-ruddle.jpg" },
    { cat:"Lenders", name:"Brian McNamara", company:"Wells Fargo", title:"Home Mortgage Consultant · NMLS #1233483", phone:"(646) 306-3037", email:"brian.p.mcnamara@wellsfargo.com", web:"https://homeloans.wellsfargo.com/mortgage/ny/new-york/brian-p-mcnamara", photo:"/assets/partners/brian-mcnamara.jpg" },
    { cat:"Lenders", name:"Brian Scott Cohen", company:"Origin Point", title:"SVP of Mortgage Lending · NMLS #410025", phone:"(646) 584-8009", email:"brianscottcohen@originpoint.com", web:"https://www.originpoint.com/bsc/home", photo:"/assets/partners/brian-scott-cohen.jpg" },
    { cat:"Lenders", name:"Ron Riemer", company:"Citibank", title:"AVP, Sr. Home Lending Officer · NMLS #33210", phone:"(212) 300-3739", email:"ron.riemer@citi.com", web:"https://www.citi.com/mortgage/lo-profile?nmlsid=33210", photo:"/assets/partners/ron-riemer.jpg" }
  ];
  var CAT_ORDER = ["Attorneys", "Lenders", "Finance", "Legal", "Title", "Inspections", "Insurance", "Design", "Home Improvement", "Moving", "Marketing"];
  var band = $("partnersBand");
  if (band && PARTNERS.length) {
    band.hidden = false;
    var cats = CAT_ORDER.filter(function(c){ return PARTNERS.some(function(p){ return p.cat === c; }); })
      .concat(PARTNERS.map(function(p){ return p.cat; }).filter(function(c, i, a){ return c && CAT_ORDER.indexOf(c) < 0 && a.indexOf(c) === i; }));
    var ico = {
      ph: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
      em: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="1.5"/><path d="m3 6 9 7 9-7"/></svg>',
      wb: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/></svg>'
    };
    var initials = function(n){ return String(n || "").split(/\s+/).filter(function(w){ return /^[A-Za-z]/.test(w) && !/^(P?LLC|LLP|PC|PLLC)$/i.test(w); }).map(function(w){ return w[0]; }).filter(function(c, i, a){ return i === 0 || i === a.length - 1; }).join("").toUpperCase(); };
    var card = function(p){
      var tel = String(p.phone || "").replace(/[^0-9+]/g, "");
      var host = p.web ? String(p.web).replace(/^https?:\/\/(www\.)?/, "").replace(/[\/?#].*$/, "") : "";
      return '<article class="pt" data-cat="' + esc(p.cat) + '">' +
        '<div class="pt__ph">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="' + esc(p.name) + '" width="112" height="112" loading="lazy">' : esc(initials(p.name))) + '</div>' +
        '<span class="pt__cat">' + esc(p.cat) + '</span><h3 class="pt__n">' + esc(p.name) + '</h3>' +
        (p.company ? '<p class="pt__co">' + esc(p.company) + '</p>' : '') + (p.title ? '<p class="pt__ti">' + esc(p.title) + '</p>' : '') +
        '<div class="pt__ln">' +
          (tel ? '<a href="tel:' + esc(tel) + '">' + ico.ph + '<span class="num">' + esc(p.phone) + '</span></a>' : '') +
          (p.email ? '<a href="mailto:' + esc(p.email) + '">' + ico.em + '<span>' + esc(p.email) + '</span></a>' : '') +
          (p.web ? '<a href="' + esc(p.web) + '" target="_blank" rel="noopener">' + ico.wb + '<span>' + esc(host) + '</span></a>' : '') +
          (!tel && !p.email && !p.web ? '<span class="pt__soon">Contact details coming soon</span>' : '') +
        '</div></article>';
    };
    var grid = $("ptGrid"), filt = $("ptFilter");
    var show = function(cat){
      grid.innerHTML = PARTNERS.filter(function(p){ return cat === "All" || p.cat === cat; }).map(card).join("");
      [].forEach.call(filt.querySelectorAll("button"), function(b){ b.setAttribute("aria-pressed", String(b.dataset.c === cat)); });
    };
    filt.innerHTML = ["All"].concat(cats).map(function(c){ return '<button type="button" data-c="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>'; }).join("");
    filt.hidden = cats.length < 2;
    filt.addEventListener("click", function(e){ var b = e.target.closest("button"); if (b) show(b.dataset.c); });
    $("ptCount").textContent = PARTNERS.length + (PARTNERS.length === 1 ? " partner" : " partners");
    var want = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    show(cats.filter(function(c){ return c.toLowerCase() === want; })[0] || "All");
  }
})();
