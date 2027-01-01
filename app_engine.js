(function(){
  const CHAPTERS = {};
  (window.CHAPTER_LIST || []).forEach(c => {
    CHAPTERS[c.id] = Object.assign({ loaded: false, data: null }, c);
  });

  // Render chapter picker cards dynamically from registered chapter files
  function renderChapterCards() {
    const grid = document.getElementById("chapGrid");
    if (!grid) return;
    grid.innerHTML = "";
    Object.values(CHAPTERS).forEach((cfg, idx) => {
      const btn = document.createElement("button");
      btn.className = "chap-card";
      btn.type = "button";
      btn.dataset.openChapter = cfg.id;
      const pillsHtml = (cfg.pills || []).map(p => `<span class="chap-pill">${p}</span>`).join("");
      btn.innerHTML = `
        <span class="chap-tag">${cfg.tag || ("CHAPTER " + (idx + 1))}</span>
        <h2>${cfg.name || cfg.title}</h2>
        <p class="chap-desc">${cfg.desc || ""}</p>
        <div class="chap-meta">${pillsHtml}</div>
        <div class="chap-go">Open ${cfg.name || cfg.title} →</div>
      `;
      btn.onclick = () => openChapter(cfg.id, true);
      grid.appendChild(btn);
    });
  }
  renderChapterCards();

  // Theme sync
  const homeThemeBtn = document.getElementById("homeThemeBtn");
  const appThemeBtn = document.getElementById("btnTheme");
  function syncThemeUI() {
    const isLight = document.body.classList.contains("light");
    const lbl = isLight ? "Dark Mode" : "Light Mode";
    homeThemeBtn.textContent = lbl;
    appThemeBtn.textContent = lbl;
    const mt = document.getElementById("metaThemeColor");
    if (mt) mt.setAttribute("content", isLight ? "#f1f5f9" : "#0b0f19");
  }
  if (localStorage.getItem("phys_theme") === "light") document.body.classList.add("light");
  syncThemeUI();
  function toggleTheme() {
    const l = document.body.classList.toggle("light");
    localStorage.setItem("phys_theme", l ? "light" : "dark");
    syncThemeUI();
  }
  homeThemeBtn.onclick = toggleTheme;
  appThemeBtn.onclick = toggleTheme;

  // Lightbox
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  window.openLB = src => { lbImg.src = src; lb.classList.add("open"); };
  document.getElementById("lbClose").onclick = () => lb.classList.remove("open");
  lb.onclick = e => { if (e.target === lb) lb.classList.remove("open"); };

  const homeView = document.getElementById("homeView");
  const loaderView = document.getElementById("loaderView");
  const appView = document.getElementById("appView");
  const loadTitle = document.getElementById("loadTitle");
  const loadSub = document.getElementById("loadSub");
  const loadBar = document.getElementById("loadBar");

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.body.appendChild(s);
    });
  }

  function stripTags(h) {
    return String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function buildStandardChapterData(M, SL, CO, DD, EG, QR, AIS) {
    const getSl = sid => (SL && SL[sid]) || (CO && CO[sid]) || "";
    const qs = M.questions.map(q => ({
      n: q.n,
      kind: q.kind,
      lec: q.lec || 0,
      text: q.text || "",
      opts: q.opts || [],
      ostyle: q.ostyle || "A",
      cols: q.cols || 2,
      dimg: q.dkey && DD ? (DD[q.dkey] || "") : "",
      dsvg: q.dsvg || "",
      egimg: q.qimg && EG ? (EG[q.qimg] || "") : "",
      solImgs: q.simg ? [getSl(q.simg)].filter(Boolean) : [],
      tid: q.tid,
      lv: q.lv || 3,
      mode: q.mode,
      ans: q.ans || "",
      numstr: q.numstr || "",
      corr: q.corr || [],
      num: q.num,
      yr: q.yr || "",
      yrn: q.yrn || 0,
      yrCode: "",
      oos: !!q.oos,
      egurl: q.egurl || "",
      qrimg: q.qrkey && QR ? (QR[q.qrkey] || "") : "",
      cimg: q.csid ? getSl(q.csid) : "",
      ctitle: q.ctitle || "",
      aisol: (AIS && AIS[String(q.n)]) || "",
      gurl: q.gurl || "",
      kw: q.kw || "",
    }));
    const fmHtml = M.subtopics.map(s => {
      const fm = M.formulas[s.id];
      if (!fm) return "";
      return `<div class="fm-card" data-fm-topic="${s.id}"><h4>${fm.title}</h4><ul>${fm.items.map(it => `<li>${it}</li>`).join("")}</ul></div>`;
    }).join("");
    return {
      qs,
      topics: M.subtopics,
      topicMap: Object.fromEntries(M.subtopics.map(s => [s.id, s.name])),
      formulaHtml: fmHtml,
      formulaCount: M.subtopics.length,
    };
  }
  function buildChapterData(key) {
    const cfg = CHAPTERS[key];
    if (!cfg || typeof cfg.buildData !== "function") return null;
    return cfg.buildData({ buildStandardChapterData, stripTags });
  }

  // Active chapter state
  let curKey = null;
  let curCfg = null;
  let curData = null;
  let bookmarks = new Set();

  // User-scoped storage + optional Firebase Cloud Sync
  let curUser = null;
  let fbAuth = null;
  let fbDb = null;
  let syncTimer = null;
  function storageKey(baseKey) {
    return curUser ? ("u_" + curUser.uid + "_" + baseKey) : baseKey;
  }
  function scheduleCloudSync() {
    if (!curUser || !fbDb) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { pushAllToCloud().catch(() => {}); }, 600);
  }

  // Offline Error Reporter (saved per user or guest in localStorage + synced when signed in)
  const ERR_KEY = "phys_error_reports_v1";
  const ERR_TYPES = ["Wrong Answer", "Wrong Solution", "Diagram / Screenshot", "Question Text / Typo", "Other"];
  let errorReports = {};
  function loadErrorReportsFromStorage() {
    try { errorReports = JSON.parse(localStorage.getItem(storageKey(ERR_KEY)) || "{}"); } catch(e) { errorReports = {}; }
  }
  loadErrorReportsFromStorage();
  function saveErrorReports() {
    localStorage.setItem(storageKey(ERR_KEY), JSON.stringify(errorReports));
    updateErrCount();
    scheduleCloudSync();
  }
  function stripTags(s) {
    const d = document.createElement("div");
    d.innerHTML = s || "";
    return (d.textContent || d.innerText || "").replace(/\s+/g, " ").trim();
  }
  function updateErrCount() {
    const n = Object.keys(errorReports).length;
    const b = document.getElementById("btnErrorReports");
    if (b) {
      b.textContent = `🚩 Errors (${n})`;
      b.classList.toggle("has-err", n > 0);
    }
  }
  function formatErrorsForGemini() {
    const list = Object.values(errorReports).sort((a, b) => a.chapter.localeCompare(b.chapter) || (a.q - b.q));
    return JSON.stringify({ exportedAt: new Date().toISOString(), totalErrors: list.length, reports: list }, null, 2);
  }
  function openErrModal() {
    const modal = document.getElementById("errModal");
    const listEl = document.getElementById("errModalList");
    const titleEl = document.getElementById("errModalTitle");
    const copyMsg = document.getElementById("errCopyMsg");
    if (copyMsg) copyMsg.textContent = "";
    const items = Object.entries(errorReports).sort((a, b) => a[1].chapter.localeCompare(b[1].chapter) || (a[1].q - b[1].q));
    titleEl.textContent = `Reported Errors (${items.length})`;
    if (!items.length) {
      listEl.innerHTML = `<p style="color:var(--muted);font-size:13.5px;margin:8px 0;">No errors reported yet. Click <b>🚩 Report Error</b> on any question card to log a mistake.</p>`;
    } else {
      listEl.innerHTML = items.map(([k, r]) => `
        <div class="err-item">
          <div class="err-item-top">
            <span>${r.chapterTitle} — Q${r.q}${r.lecture ? ' (' + r.lecture + ')' : ''}</span>
            <button class="btn" data-del-err="${k}" type="button" style="padding:3px 8px;font-size:11.5px;">Remove</button>
          </div>
          <div class="err-item-tags">${(r.types || []).map(t => `<span class="err-item-tag">${t}</span>`).join("")}</div>
          ${r.currentAns ? `<div style="font-size:11.5px;color:var(--muted);">Current Ans: ${r.currentAns.slice(0, 120)}</div>` : ""}
          ${r.note ? `<div class="err-item-note">Note: ${r.note.replace(/</g, "&lt;")}</div>` : ""}
        </div>`).join("");
      listEl.querySelectorAll("[data-del-err]").forEach(btn => {
        btn.onclick = () => {
          delete errorReports[btn.dataset.delErr];
          saveErrorReports();
          openErrModal();
          if (curCfg) render();
        };
      });
    }
    modal.classList.add("open");
  }

  let state = { mode: "all", lec: -1, tid: "", lv: 0, yr: "", search: "", renderCap: 35 };

  const listEl = document.getElementById("list");
  const btnMore = document.getElementById("btnMore");
  const activeCount = document.getElementById("activeCount");
  const mAll = document.getElementById("mAll");
  const mInt = document.getElementById("mInt");
  const mClass = document.getElementById("mClass");
  const mPyq = document.getElementById("mPyq");
  const mBm = document.getElementById("mBm");
  const lecRow = document.getElementById("lecRow");
  const lvRow = document.getElementById("lvRow");
  const yrRow = document.getElementById("yrRow");
  const topicGrid = document.getElementById("topicGrid");
  const formulaGrid = document.getElementById("formulaGrid");
  const btnTopics = document.getElementById("btnTopics");
  const btnFormulas = document.getElementById("btnFormulas");
  const searchBox = document.getElementById("searchBox");

  function updateBmCount() { mBm.textContent = `Bookmarked (${bookmarks.size})`; }

  function yrMatch(q, y) {
    if (!y) return true;
    if (y === "older") return q.yrCode === "older" || (q.yrn > 0 && q.yrn < 2022);
    if (y === "class_only") return q.kind === "base" && !q.yrn && !q.yr;
    if (y === "oos") return !!q.oos;
    return String(q.yrn) === y;
  }

  function filtered() {
    const SUB_MAP = curData.topicMap;
    return curData.qs.filter(q => {
      if (state.mode === "interactive" && !(q.mode === "single" || q.mode === "multi" || q.mode === "numeric")) return false;
      if (state.mode === "class" && q.kind !== "base") return false;
      if (state.mode === "pyq" && !q.egurl) return false;
      if (state.mode === "bm" && !bookmarks.has(q.n)) return false;
      if (state.lec !== -1 && q.lec !== state.lec) return false;
      if (state.tid && q.tid !== state.tid) return false;
      if (state.lv && q.lv !== state.lv) return false;
      if (state.yr && !yrMatch(q, state.yr)) return false;
      if (state.search) {
        const hay = `q${q.n} ${q.n} ${q.lec ? 'l'+q.lec : 'oos'} ${SUB_MAP[q.tid] || ''} ${q.yr} ${q.kw} ${q.ctitle} ${q.oos ? 'out of syllabus oos' : ''}`.toLowerCase();
        if (!hay.includes(state.search)) return false;
      }
      return true;
    });
  }

  function buildCard(q) {
    const SUB_MAP = curData.topicMap;
    const card = document.createElement("div");
    card.className = "qcard";
    card.id = `q-${q.n}`;

    const isBase = q.kind === "base";
    const isBm = bookmarks.has(q.n);
    const lecLabel = q.lec > 0 ? `L${String(q.lec).padStart(2,'0')}` : (q.oos ? "OOS" : "PYQ");
    const lecBadge = (q.lec > 0 || q.oos) ? `<span class="badge lec meta">${lecLabel}</span>` : "";
    const topicName = SUB_MAP[q.tid] || "";
    const topicBadge = topicName ? `<span class="badge meta">${topicName}</span>` : "";
    const yrBadge = q.yr ? `<span class="badge yr meta">${q.yr}</span>` : "";
    const oosBadge = q.oos ? `<span class="badge oos meta">Out of Syllabus</span>` : "";
    const modeLabel = q.mode === "single" ? "MCQ" : q.mode === "multi" ? "MSQ" : q.mode === "numeric" ? "Numeric" : "Class Example";

    let bodyHtml = "";
    if (isBase) {
      const diagHtml = q.dimg
        ? `<div class="q-diag-wrap"><img class="q-diag" loading="lazy" src="${q.dimg}" alt="Diagram Q${q.n}" onclick="openLB(this.src)"></div>`
        : q.dsvg
        ? `<div class="q-diag-wrap"><div class="q-diag-svg">${q.dsvg}</div></div>`
        : "";
      bodyHtml = `<div class="q-content"><div class="q-text">${q.text}</div>${diagHtml}</div>`;
    } else if (q.egimg) {
      bodyHtml = `<img class="slide-img eg-img" loading="lazy" src="${q.egimg}" alt="Question ${q.n}" onclick="openLB(this.src)">`;
    }

    const solBtns = [];
    if (q.aisol) solBtns.push(`<button class="btn primary btn-aisol" type="button">Step-by-Step Solution</button>`);
    if (q.solImgs.length) solBtns.push(`<button class="btn btn-sol" type="button">Show Handwritten Solution</button>`);
    if (q.egurl || q.qrimg) solBtns.push(`<button class="btn primary btn-qr" type="button">Show QR &amp; ExamGOAL Link</button>`);

    const solPanels = [];
    if (q.solImgs.length) {
      solPanels.push(`
        <div class="panel sol-panel">
          <div class="panel-title">Handwritten Solution — ${lecLabel}</div>
          <div class="sol-imgs"></div>
        </div>`);
    }
    if (q.egurl || q.qrimg) {
      solPanels.push(`
        <div class="panel qr-panel">
          <div class="panel-title">Step-by-Step Solution — Scan QR or Open ExamGOAL Link</div>
          <div class="qr-wrap">
            ${q.qrimg ? `<img class="qr-img" data-qr="1" alt="QR Code Q${q.n}">` : ""}
            <div>
              <p style="margin:0 0 8px;font-size:12.5px;color:var(--muted);">Open the verified step-by-step solution on ExamSide directly or scan the QR code from another device.</p>
              ${q.egurl ? `<a class="btn primary" href="${q.egurl}" target="_blank" rel="noopener">Open Full Solution ↗</a>` : ""}
            </div>
          </div>
        </div>`);
    }

    card.innerHTML = `
      <div class="qhead">
        <div class="qtitle">
          <span class="q-pill">Question ${q.n}</span>
          ${lecBadge}
          ${topicBadge}
          <span class="badge meta">${modeLabel}</span>
          ${yrBadge}
          ${oosBadge}
        </div>
        <button class="btn bm ${isBm ? 'saved' : ''}" type="button">${isBm ? '★ Revisit' : '☆ Revisit'}</button>
      </div>
      ${bodyHtml}
      <div class="opts-host"></div>
      <div class="actions">
        <button class="btn btn-ans" type="button">Show Answer</button>
        ${solBtns.join("")}
        ${q.cimg ? `<button class="btn concept btn-con" type="button">Revise Concept</button>` : ""}
        ${q.gurl ? `<a class="btn goog" href="${q.gurl}" target="_blank" rel="noopener">Search on Google ↗</a>` : ""}
        <button class="btn err-btn btn-err-toggle ${errorReports[curKey + '#' + q.n] ? 'reported' : ''}" type="button">${errorReports[curKey + '#' + q.n] ? '🚩 Reported' : '🚩 Report Error'}</button>
      </div>
      <div class="panel ans-panel"><div class="ans-box">Answer: ${q.ans}</div></div>
      <div class="panel err-panel">
        <div class="panel-title">Report an Error in Question ${q.n}</div>
        <div class="err-chips"></div>
        <textarea class="err-note" placeholder="Describe the issue (e.g., Answer should be Option (B), diagram is cropped, typo in formula...)"></textarea>
        <div class="err-actions">
          <button class="btn primary btn-err-save" type="button">Save Report</button>
          <button class="btn btn-err-del" type="button" style="display:none;">Remove Report</button>
          <span class="err-status"></span>
        </div>
      </div>
      ${q.aisol ? `<div class="panel aisol-panel"><div class="panel-title">Step-by-Step Solution (Offline)</div>${q.aisol}</div>` : ""}
      ${solPanels.join("")}
      ${q.cimg ? `<div class="panel concept-panel con-panel">
        <div class="panel-title">Major Concept Notes${q.ctitle ? ' — ' + q.ctitle : ''}</div>
        <img class="slide-img con-img" loading="lazy" alt="Concept ${q.n}" onclick="openLB(this.src)">
      </div>` : ""}
    `;

    const bmBtn = card.querySelector(".bm");
    bmBtn.onclick = () => {
      if (bookmarks.has(q.n)) bookmarks.delete(q.n); else bookmarks.add(q.n);
      localStorage.setItem(storageKey(curCfg.bmKey), JSON.stringify([...bookmarks])); scheduleCloudSync();
      bmBtn.classList.toggle("saved", bookmarks.has(q.n));
      bmBtn.textContent = bookmarks.has(q.n) ? "★ Revisit" : "☆ Revisit";
      updateBmCount();
    };

    const errKey = curKey + "#" + q.n;
    const errToggleBtn = card.querySelector(".btn-err-toggle");
    const errPanel = card.querySelector(".err-panel");
    const errChipsHost = errPanel.querySelector(".err-chips");
    const errNoteEl = errPanel.querySelector(".err-note");
    const errSaveBtn = errPanel.querySelector(".btn-err-save");
    const errDelBtn = errPanel.querySelector(".btn-err-del");
    const errStatusEl = errPanel.querySelector(".err-status");
    const errSelected = new Set((errorReports[errKey] && errorReports[errKey].types) || []);

    ERR_TYPES.forEach(t => {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "err-chip" + (errSelected.has(t) ? " active" : "");
      c.textContent = t;
      c.onclick = () => {
        if (errSelected.has(t)) errSelected.delete(t); else errSelected.add(t);
        c.classList.toggle("active", errSelected.has(t));
      };
      errChipsHost.appendChild(c);
    });
    if (errorReports[errKey]) {
      errNoteEl.value = errorReports[errKey].note || "";
      errDelBtn.style.display = "inline-flex";
    }
    errToggleBtn.onclick = () => {
      errPanel.classList.toggle("open");
      errStatusEl.textContent = "";
    };
    errSaveBtn.onclick = () => {
      const types = [...errSelected];
      const note = errNoteEl.value.trim();
      if (!types.length && !note) {
        errStatusEl.textContent = "Pick an issue type or write a note first.";
        errStatusEl.style.color = "#f87171";
        return;
      }
      errorReports[errKey] = {
        chapter: curKey,
        chapterTitle: curCfg.title,
        q: q.n,
        lecture: q.l || "",
        topic: q.t || "",
        currentAns: stripTags(q.ans || ""),
        types: types.length ? types : ["Other"],
        note,
        ts: new Date().toISOString()
      };
      saveErrorReports();
      errToggleBtn.classList.add("reported");
      errToggleBtn.textContent = "🚩 Reported";
      errDelBtn.style.display = "inline-flex";
      errStatusEl.style.color = "";
      errStatusEl.textContent = "Saved! Export from the top bar anytime.";
    };
    errDelBtn.onclick = () => {
      delete errorReports[errKey];
      saveErrorReports();
      errSelected.clear();
      errChipsHost.querySelectorAll(".err-chip").forEach(x => x.classList.remove("active"));
      errNoteEl.value = "";
      errToggleBtn.classList.remove("reported");
      errToggleBtn.textContent = "🚩 Report Error";
      errDelBtn.style.display = "none";
      errStatusEl.textContent = "Report removed.";
    };

    const host = card.querySelector(".opts-host");
    const conBtn = card.querySelector(".btn-con");
    const highlightConcept = () => { if (conBtn) conBtn.classList.add("highlight"); };

    const letters = ["A","B","C","D"];
    const dispLabels = q.ostyle === "1" ? ["1","2","3","4"] : letters;

    if (q.mode === "single" || q.mode === "multi") {
      const hasFullOpts = isBase && q.opts && q.opts.length >= 2 && !(q.opts.length === 4 && q.opts.every((o,i) => o === letters[i]));
      const wrap = document.createElement("div");
      wrap.className = hasFullOpts ? ("opts-grid" + (q.cols === 1 ? " cols-1" : "")) : "opts-row-compact";
      const msg = document.createElement("div");
      msg.className = "status-msg";
      msg.style.marginTop = "4px";
      const count = hasFullOpts ? q.opts.length : 4;
      const sel = new Set();

      for (let i = 0; i < count; i++) {
        const key = letters[i] || String(i+1);
        const lbl = dispLabels[i] || key;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt-btn";
        b.dataset.key = key;
        b.innerHTML = hasFullOpts ? `<span class="opt-lbl">${lbl}</span><span>${q.opts[i]}</span>` : `${lbl}`;

        if (q.mode === "single") {
          b.onclick = () => {
            wrap.querySelectorAll(".opt-btn").forEach(x => x.classList.remove("correct","wrong","selected"));
            if (q.corr.includes(key)) {
              b.classList.add("correct"); msg.className = "status-msg ok"; msg.textContent = `✓ Correct (${lbl})`;
            } else {
              b.classList.add("wrong"); msg.className = "status-msg bad"; msg.textContent = `✗ Try again or check solution`;
            }
            highlightConcept();
          };
        } else {
          b.onclick = () => {
            if (sel.has(key)) sel.delete(key); else sel.add(key);
            b.classList.toggle("selected", sel.has(key));
          };
        }
        wrap.appendChild(b);
      }

      host.appendChild(wrap);
      if (q.mode === "multi") {
        const bar = document.createElement("div");
        bar.className = "num-row";
        const chk = document.createElement("button");
        chk.type = "button"; chk.className = "btn primary"; chk.textContent = "Check Answer";
        chk.onclick = () => {
          const picked = [...sel].sort().join(",");
          const target = [...q.corr].sort().join(",");
          wrap.querySelectorAll(".opt-btn").forEach(x => {
            const k = x.dataset.key;
            x.classList.remove("correct","wrong");
            if (q.corr.includes(k)) x.classList.add("correct");
            else if (sel.has(k)) x.classList.add("wrong");
          });
          if (picked === target) { msg.className = "status-msg ok"; msg.textContent = `✓ Correct (${target})`; }
          else { msg.className = "status-msg bad"; msg.textContent = `✗ Correct options: ${target}`; }
          highlightConcept();
        };
        bar.appendChild(chk); bar.appendChild(msg);
        host.appendChild(bar);
      } else {
        host.appendChild(msg);
      }
    } else if (q.mode === "numeric") {
      const row = document.createElement("div");
      row.className = "num-row";
      const inp = document.createElement("input");
      inp.className = "num-inp"; inp.type = "text"; inp.placeholder = "Enter value...";
      const chk = document.createElement("button");
      chk.type = "button"; chk.className = "btn primary"; chk.textContent = "Check Answer";
      const msg = document.createElement("span"); msg.className = "status-msg";
      chk.onclick = () => {
        const v = parseFloat(inp.value.trim());
        const validNums = [];
        if (q.num !== null && q.num !== undefined && !isNaN(q.num)) validNums.push(Number(q.num));
        String(q.numstr || "").split(/or|,/i).forEach(part => {
          const m = part.match(/-?\d+(?:\.\d+)?/);
          if (m) {
            const n = parseFloat(m[0]);
            if (!isNaN(n) && !validNums.includes(n)) validNums.push(n);
          }
        });
        const ok = !isNaN(v) && validNums.some(t => Math.abs(v - t) <= Math.max(0.05, Math.abs(t)*0.02));
        if (ok) { msg.className = "status-msg ok"; msg.innerHTML = `✓ Correct (${q.ans})`; }
        else { msg.className = "status-msg bad"; msg.innerHTML = `✗ Expected: ${q.ans}`; }
        highlightConcept();
      };
      row.appendChild(inp); row.appendChild(chk); row.appendChild(msg);
      host.appendChild(row);
    }

    const ansBtn = card.querySelector(".btn-ans");
    const aisolBtn = card.querySelector(".btn-aisol");
    const aisolPanel = card.querySelector(".aisol-panel");
    if (aisolBtn && aisolPanel) {
      aisolBtn.onclick = () => {
        const open = aisolPanel.classList.toggle("open");
        aisolBtn.textContent = open ? "Hide Step-by-Step Solution" : "Step-by-Step Solution";
      };
    }
    const ansPanel = card.querySelector(".ans-panel");
    ansBtn.onclick = () => {
      const o = ansPanel.classList.toggle("open");
      ansBtn.textContent = o ? "Hide Answer" : "Show Answer";
      if (o) highlightConcept();
    };

    const solBtn = card.querySelector(".btn-sol");
    if (solBtn) {
      const solPanel = card.querySelector(".sol-panel");
      const solBox = solPanel.querySelector(".sol-imgs");
      solBtn.onclick = () => {
        if (!solBox.dataset.loaded) {
          solBox.innerHTML = q.solImgs.map(src => `<img class="slide-img" loading="lazy" src="${src}" alt="Solution ${q.n}" onclick="openLB(this.src)">`).join("");
          solBox.dataset.loaded = "1";
        }
        const o = solPanel.classList.toggle("open");
        solBtn.textContent = o ? "Hide Handwritten Solution" : "Show Handwritten Solution";
      };
    }

    const qrBtn = card.querySelector(".btn-qr");
    if (qrBtn) {
      const qrPanel = card.querySelector(".qr-panel");
      qrBtn.onclick = () => {
        const qim = qrPanel.querySelector("img.qr-img");
        if (qim && !qim.src) qim.src = q.qrimg;
        const o = qrPanel.classList.toggle("open");
        qrBtn.textContent = o ? "Hide QR & ExamGOAL Link" : "Show QR & ExamGOAL Link";
      };
    }

    if (conBtn) {
      const conPanel = card.querySelector(".con-panel");
      conBtn.onclick = () => {
        const img = conPanel.querySelector("img.con-img");
        if (img && !img.src) img.src = q.cimg;
        const o = conPanel.classList.toggle("open");
        conBtn.textContent = o ? "Hide Concept" : "Revise Concept";
      };
    }

    return card;
  }

  function render() {
    const items = filtered();
    activeCount.textContent = `Showing ${Math.min(state.renderCap, items.length)} of ${items.length}`;
    listEl.innerHTML = "";
    if (!items.length) {
      listEl.innerHTML = `<div class="empty">No matching questions found. Clear a filter or search term.</div>`;
      btnMore.style.display = "none";
      return;
    }
    const slice = items.slice(0, state.renderCap);
    const frag = document.createDocumentFragment();
    slice.forEach(q => frag.appendChild(buildCard(q)));
    listEl.appendChild(frag);
    btnMore.style.display = items.length > state.renderCap ? "block" : "none";
    btnMore.textContent = `Load More (${items.length - state.renderCap} remaining)`;
  }

  function highlightFormula(tid) {
    formulaGrid.querySelectorAll(".fm-card").forEach(c => c.classList.toggle("active", tid && c.dataset.fmTopic === tid));
  }

  function selectTopic(tid) {
    state.tid = tid; state.renderCap = 35;
    topicGrid.querySelectorAll(".topic-btn").forEach(x => x.classList.toggle("active", (x.dataset.tid || "") === tid));
    btnTopics.textContent = tid ? `Topic: ${curData.topicMap[tid]} ▾` : `See Topic-Wise Revision (${curData.topics.length} Topics) ▾`;
    document.getElementById("topicDrawer").classList.remove("open");
    highlightFormula(tid);
    render();
  }

  function mountChapter(key) {
    curKey = key;
    curCfg = CHAPTERS[key];
    curData = curCfg.data;
    document.title = curCfg.title;
    document.getElementById("appTitle").textContent = curCfg.title;
    document.getElementById("appSub").textContent = curCfg.sub;

    try {
      bookmarks = new Set(JSON.parse(localStorage.getItem(storageKey(curCfg.bmKey)) || "[]").map(Number));
    } catch (_) { bookmarks = new Set(); }

    state = { mode: "all", lec: -1, tid: "", lv: 0, yr: "", search: "", renderCap: 35 };
    searchBox.value = "";
    document.getElementById("topicDrawer").classList.remove("open");
    document.getElementById("formulaDrawer").classList.remove("open");

    const QS = curData.qs;
    mAll.textContent = `All (${QS.length})`;
    mInt.textContent = `Interactive (${QS.filter(q => q.mode === "single" || q.mode === "multi" || q.mode === "numeric").length})`;
    mClass.textContent = `Class Notes (${QS.filter(q => q.kind === "base").length})`;
    mPyq.textContent = `PYQs w/ Link (${QS.filter(q => !!q.egurl).length})`;
    updateBmCount();
    ["mAll","mInt","mClass","mPyq","mBm"].forEach(id => document.getElementById(id).classList.toggle("active", id === "mAll"));

    // Lecture pills
    lecRow.innerHTML = "";
    const mkLec = (lec, lbl) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pill" + (lec === -1 ? " active" : "");
      b.textContent = lbl; b.dataset.lec = lec;
      b.onclick = () => {
        state.lec = lec; state.renderCap = 35;
        lecRow.querySelectorAll(".pill").forEach(x => x.classList.toggle("active", +x.dataset.lec === lec));
        render();
      };
      lecRow.appendChild(b);
    };
    mkLec(-1, `All L1–L${curCfg.maxLec}`);
    for (let l = 1; l <= curCfg.maxLec; l++) mkLec(l, `L${l}`);
    if (curCfg.hasOos) mkLec(0, "Out of Syllabus");

    // Level pills (silent header bar only)
    lvRow.innerHTML = '<span class="lbl">Level:</span>';
    const lvCounts = {1:0,2:0,3:0,4:0,5:0};
    QS.forEach(q => { if (lvCounts[q.lv] !== undefined) lvCounts[q.lv]++; });
    const mkLv = (lv, lbl) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pill lv" + (lv === 0 ? " active" : "");
      b.textContent = lbl; b.dataset.lv = lv;
      b.onclick = () => {
        state.lv = lv; state.renderCap = 35;
        lvRow.querySelectorAll(".pill").forEach(x => x.classList.toggle("active", +x.dataset.lv === lv));
        render();
      };
      lvRow.appendChild(b);
    };
    mkLv(0, "All");
    for (let lv = 1; lv <= 5; lv++) mkLv(lv, `Level ${lv} (${lvCounts[lv]})`);

    // Year pills
    yrRow.innerHTML = '<span class="lbl">Year:</span>';
    const yrOpts = [["","All"],["2026","2026"],["2025","2025"],["2024","2024"],["2023","2023"],["2022","2022"],["older","Older PYQs"]];
    if (curCfg.hasOos) yrOpts.push(["oos","Out of Syllabus"]);
    yrOpts.push(["class_only","Class Only"]);
    yrOpts.forEach(([val, lbl]) => {
      const cnt = val ? QS.filter(q => yrMatch(q, val)).length : QS.length;
      if (val && cnt === 0) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "pill yrp" + (val === "" ? " active" : "");
      b.textContent = val ? `${lbl} (${cnt})` : lbl; b.dataset.yr = val;
      b.onclick = () => {
        state.yr = val; state.renderCap = 35;
        yrRow.querySelectorAll(".pill").forEach(x => x.classList.toggle("active", x.dataset.yr === val));
        render();
      };
      yrRow.appendChild(b);
    });

    // Topic drawer
    topicGrid.innerHTML = "";
    const tCounts = {};
    QS.forEach(q => { tCounts[q.tid] = (tCounts[q.tid] || 0) + 1; });
    const allT = document.createElement("button");
    allT.type = "button"; allT.className = "topic-btn active";
    allT.innerHTML = `<span>All Topics</span><span>${QS.length}</span>`;
    allT.onclick = () => selectTopic("");
    topicGrid.appendChild(allT);
    curData.topics.forEach(s => {
      if (!tCounts[s.id]) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "topic-btn"; b.dataset.tid = s.id;
      b.innerHTML = `<span>${s.name}</span><span>${tCounts[s.id]}</span>`;
      b.onclick = () => selectTopic(s.id);
      topicGrid.appendChild(b);
    });
    btnTopics.textContent = `See Topic-Wise Revision (${curData.topics.length} Topics) ▾`;

    // Formula drawer
    formulaGrid.innerHTML = curData.formulaHtml;
    btnFormulas.textContent = `Formula Sheets (${curData.formulaCount}) ▾`;

    homeView.style.display = "none";
    loaderView.style.display = "none";
    appView.style.display = "block";
    window.scrollTo(0, 0);
    render();
  }

  async function openChapter(key, pushUrl) {
    const cfg = CHAPTERS[key];
    if (!cfg) return showHome(false);
    if (pushUrl) {
      const u = new URL(window.location.href);
      u.searchParams.set("chapter", key);
      history.pushState({ chapter: key }, "", u.pathname + u.search);
    }
    if (!cfg.loaded) {
      homeView.style.display = "none";
      appView.style.display = "none";
      loaderView.style.display = "flex";
      const chDisplay = cfg.name || (key === "ray-optics" ? "Ray Optics" : "Current Electricity");
      loadTitle.textContent = "Loading " + chDisplay + "...";
      loadBar.style.width = "4%";
      try {
        for (let i = 0; i < cfg.scripts.length; i++) {
          loadSub.textContent = `Loading data file ${i + 1} of ${cfg.scripts.length}...`;
          await loadScript(cfg.scripts[i]);
          loadBar.style.width = Math.round(((i + 1) / cfg.scripts.length) * 100) + "%";
        }
        cfg.data = buildChapterData(key);
        cfg.loaded = true;
      } catch (err) {
        loadTitle.textContent = "Could not load chapter files";
        loadSub.textContent = err.message + " — verify all data .js files are uploaded in the same folder as index.html.";
        return;
      }
    }
    mountChapter(key);
  }

  function showHome(pushUrl) {
    document.title = "Physics — Interactive Solution Books";
    appView.style.display = "none";
    loaderView.style.display = "none";
    homeView.style.display = "flex";
    window.scrollTo(0, 0);
    if (pushUrl) {
      const u = new URL(window.location.href);
      u.searchParams.delete("chapter");
      history.pushState({ chapter: "" }, "", u.pathname + u.search);
    }
  }

  // Wire static controls
  // Chapter card click handlers attached dynamically in renderChapterCards()
  document.getElementById("btnAllChapters").onclick = () => showHome(true);

  document.getElementById("btnErrorReports").onclick = openErrModal;
  document.getElementById("btnCloseErrModal").onclick = () => document.getElementById("errModal").classList.remove("open");
  document.getElementById("errModal").onclick = e => { if (e.target.id === "errModal") e.target.classList.remove("open"); };
  document.getElementById("btnCopyErrs").onclick = async () => {
    const txt = formatErrorsForGemini();
    const msg = document.getElementById("errCopyMsg");
    try {
      await navigator.clipboard.writeText(txt);
      msg.textContent = "Copied! Paste it directly in Gemini.";
    } catch(e) {
      const ta = document.createElement("textarea");
      ta.value = txt; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); document.body.removeChild(ta);
      msg.textContent = "Copied! Paste it directly in Gemini.";
    }
  };
  document.getElementById("btnDownloadErrs").onclick = () => {
    const blob = new Blob([formatErrorsForGemini()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "physics_error_report.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  document.getElementById("btnClearErrs").onclick = () => {
    if (!Object.keys(errorReports).length) return;
    if (confirm("Clear all saved error reports?")) {
      errorReports = {};
      saveErrorReports();
      openErrModal();
      if (curCfg) render();
    }
  };
  updateErrCount();
  document.getElementById("btnToggleFilters").onclick = e => {
    const col = document.getElementById("filtersWrap").classList.toggle("collapsed");
    e.target.textContent = col ? "Show Filters ▾" : "Hide Filters ▴";
  };
  btnTopics.onclick = () => {
    document.getElementById("formulaDrawer").classList.remove("open");
    document.getElementById("topicDrawer").classList.toggle("open");
  };
  btnFormulas.onclick = () => {
    document.getElementById("topicDrawer").classList.remove("open");
    document.getElementById("formulaDrawer").classList.toggle("open");
    if (state.tid) highlightFormula(state.tid);
  };
  document.getElementById("btnHideBadges").onclick = e => {
    const h = document.body.classList.toggle("hide-badges");
    e.target.textContent = h ? "Show Badges" : "Hide Badges";
  };
  ["mAll","mInt","mClass","mPyq","mBm"].forEach(id => {
    document.getElementById(id).onclick = e => {
      state.mode = e.target.dataset.mode; state.renderCap = 35;
      ["mAll","mInt","mClass","mPyq","mBm"].forEach(x => document.getElementById(x).classList.toggle("active", x === id));
      render();
    };
  });
  searchBox.oninput = e => { state.search = e.target.value.trim().toLowerCase(); state.renderCap = 35; render(); };
  btnMore.onclick = () => { state.renderCap += 40; render(); };

  // Handle browser Back/Forward + direct chapter URLs
  window.addEventListener("popstate", () => {
    const ch = new URLSearchParams(window.location.search).get("chapter");
    if (ch && CHAPTERS[ch]) openChapter(ch, false);
    else showHome(false);
  });

  const initCh = new URLSearchParams(window.location.search).get("chapter");
  // --- PWA: Service Worker, Install Prompt & Full Offline Cache ---
  const PWA_CACHE = "phys-books-pwa-v2";
  const btnInstallApp = document.getElementById("btnInstallApp");
  const btnOfflineCache = document.getElementById("btnOfflineCache");
  const offlineBadge = document.getElementById("offlineBadge");
  let deferredInstallPrompt = null;

  function updateOnlineStatus() {
    if (!offlineBadge) return;
    offlineBadge.classList.toggle("show", !navigator.onLine);
  }
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (btnInstallApp) btnInstallApp.style.display = "inline-flex";
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (btnInstallApp) btnInstallApp.style.display = "none";
  });
  if (btnInstallApp) {
    btnInstallApp.onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch (_) {}
      deferredInstallPrompt = null;
      btnInstallApp.style.display = "none";
    };
  }

  function getAllChapterScripts() {
    const set = new Set();
    Object.values(CHAPTERS).forEach(ch => (ch.scripts || []).forEach(s => set.add(s)));
    return Array.from(set);
  }

  async function checkOfflineReady() {
    if (!("caches" in window) || !btnOfflineCache) return;
    try {
      const cache = await caches.open(PWA_CACHE);
      const scripts = getAllChapterScripts();
      let cachedCount = 0;
      for (const s of scripts) {
        const hit = await cache.match(s) || await cache.match("./" + s);
        if (hit) cachedCount++;
      }
      if (cachedCount === scripts.length && scripts.length > 0) {
        btnOfflineCache.textContent = "✓ Ready Offline";
        btnOfflineCache.classList.add("ready");
      } else if (cachedCount > 0) {
        btnOfflineCache.textContent = `⬇ Save Offline (${cachedCount}/${scripts.length})`;
      }
    } catch (_) {}
  }
  checkOfflineReady();

  if (btnOfflineCache) {
    btnOfflineCache.onclick = async () => {
      if (!("caches" in window)) {
        alert("Offline caching requires HTTPS (works automatically on your Vercel site).");
        return;
      }
      const scripts = getAllChapterScripts();
      const runners = Object.values(CHAPTERS).map(c => c.runnerFile).filter(Boolean);
      const assets = ["./index.html", "./app_styles.css", "./app_engine.js", "./manifest.json", "./icon-192.png", "./icon-512.png", ...runners, ...scripts];
      btnOfflineCache.disabled = true;
      btnOfflineCache.classList.remove("ready");
      let done = 0, failed = 0;
      try {
        const cache = await caches.open(PWA_CACHE);
        const batchSize = 4;
        for (let i = 0; i < assets.length; i += batchSize) {
          const batch = assets.slice(i, i + batchSize);
          await Promise.all(batch.map(async url => {
            try {
              const existing = await cache.match(url);
              if (!existing) {
                const res = await fetch(url);
                if (res && res.ok) await cache.put(url, res);
                else failed++;
              }
            } catch (_) {
              failed++;
            } finally {
              done++;
              btnOfflineCache.textContent = `Saving ${done}/${assets.length}…`;
            }
          }));
        }
        if (failed === 0) {
          btnOfflineCache.textContent = "✓ Ready Offline";
          btnOfflineCache.classList.add("ready");
        } else {
          btnOfflineCache.textContent = `⚠ Saved (${assets.length - failed}/${assets.length})`;
        }
      } catch (_) {
        btnOfflineCache.textContent = "⬇ Retry Save Offline";
      } finally {
        btnOfflineCache.disabled = false;
      }
    };
  }

  // --- Optional Firebase Auth & Private Cloud Sync ---
  const firebaseConfig = {
    apiKey: "AIzaSyBDllKlhasTZiuVMqCpnuHSZC555Y8ieW0",
    authDomain: "phynotespyqs.firebaseapp.com",
    projectId: "phynotespyqs",
    storageBucket: "phynotespyqs.firebasestorage.app",
    messagingSenderId: "67338449018",
    appId: "1:67338449018:web:9bc85f47e2af3199150bc3",
    measurementId: "G-SP0J9Q9RNY"
  };

  const authModal = document.getElementById("authModal");
  const btnHomeAuth = document.getElementById("btnHomeAuth");
  const btnAppAuth = document.getElementById("btnAppAuth");
  const authSignedOutView = document.getElementById("authSignedOutView");
  const authSignedInView = document.getElementById("authSignedInView");
  const authForm = document.getElementById("authForm");
  const authEmail = document.getElementById("authEmail");
  const authPassword = document.getElementById("authPassword");
  const chkMergeGuest = document.getElementById("chkMergeGuest");
  const authMsg = document.getElementById("authMsg");
  const authSignedInMsg = document.getElementById("authSignedInMsg");
  const authUserEmail = document.getElementById("authUserEmail");
  const authSyncStatus = document.getElementById("authSyncStatus");
  const tabSignIn = document.getElementById("tabSignIn");
  const tabSignUp = document.getElementById("tabSignUp");
  const btnAuthSubmit = document.getElementById("btnAuthSubmit");
  let authMode = "signin";
  let pendingMergeGuest = false;

  function setAuthMsg(el, text, kind) {
    if (!el) return;
    if (!text) { el.className = "auth-msg"; el.textContent = ""; return; }
    el.className = "auth-msg " + (kind || "err");
    el.textContent = text;
  }

  function updateAuthButtons() {
    const label = curUser
      ? ("👤 " + (curUser.email ? curUser.email.split("@")[0].slice(0, 14) : "Account") + " ☁")
      : "👤 Sign In";
    [btnHomeAuth, btnAppAuth].forEach(b => {
      if (!b) return;
      b.textContent = label;
      b.classList.toggle("signed-in", !!curUser);
    });
    if (curUser) {
      authSignedOutView.style.display = "none";
      authSignedInView.style.display = "flex";
      authUserEmail.textContent = curUser.email || "Signed-in User";
      authSyncStatus.textContent = navigator.onLine ? "☁ Cloud sync active" : "⚡ Offline — changes will sync when online";
    } else {
      authSignedOutView.style.display = "block";
      authSignedInView.style.display = "none";
    }
  }

  function setAuthTab(mode) {
    authMode = mode;
    tabSignIn.classList.toggle("active", mode === "signin");
    tabSignUp.classList.toggle("active", mode === "signup");
    btnAuthSubmit.textContent = mode === "signin" ? "Sign In" : "Create Account";
    authPassword.setAttribute("autocomplete", mode === "signin" ? "current-password" : "new-password");
    chkMergeGuest.checked = (mode === "signup");
    setAuthMsg(authMsg, "");
  }
  tabSignIn.onclick = () => setAuthTab("signin");
  tabSignUp.onclick = () => setAuthTab("signup");

  function openAuthModal() {
    setAuthMsg(authMsg, "");
    setAuthMsg(authSignedInMsg, "");
    updateAuthButtons();
    authModal.classList.add("open");
  }
  function closeAuthModal() { authModal.classList.remove("open"); }
  if (btnHomeAuth) btnHomeAuth.onclick = openAuthModal;
  if (btnAppAuth) btnAppAuth.onclick = openAuthModal;
  document.getElementById("btnCloseAuthModal").onclick = closeAuthModal;
  document.getElementById("btnContinueGuest").onclick = closeAuthModal;
  authModal.onclick = e => { if (e.target === authModal) closeAuthModal(); };

  function collectAllLocalForCurrentScope() {
    const bmObj = {};
    Object.entries(CHAPTERS).forEach(([k, cfg]) => {
      try {
        const arr = JSON.parse(localStorage.getItem(storageKey(cfg.bmKey)) || "[]").map(Number);
        bmObj[k] = Array.from(new Set(arr)).sort((a, b) => a - b);
      } catch (_) { bmObj[k] = []; }
    });
    let errs = {};
    try { errs = JSON.parse(localStorage.getItem(storageKey(ERR_KEY)) || "{}"); } catch (_) {}
    return { bookmarks: bmObj, errorReports: errs };
  }

  async function pushAllToCloud() {
    if (!curUser || !fbDb) return;
    const payload = collectAllLocalForCurrentScope();
    await fbDb.collection("users").doc(curUser.uid).set({
      bookmarks: payload.bookmarks,
      errorReports: payload.errorReports,
      updatedAt: Date.now()
    }, { merge: true });
  }

  function reloadActiveUserData() {
    loadErrorReportsFromStorage();
    updateErrCount();
    if (curCfg) {
      try {
        bookmarks = new Set(JSON.parse(localStorage.getItem(storageKey(curCfg.bmKey)) || "[]").map(Number));
      } catch (_) { bookmarks = new Set(); }
      updateBmCount();
      render();
    }
  }

  async function pullFromCloud(mergeGuest) {
    if (!curUser || !fbDb) return;
    let cloudBm = {};
    let cloudErrs = {};
    try {
      const snap = await fbDb.collection("users").doc(curUser.uid).get();
      if (snap.exists) {
        const d = snap.data() || {};
        cloudBm = d.bookmarks || {};
        cloudErrs = d.errorReports || {};
      }
    } catch (_) {}

    let shouldPush = false;
    Object.entries(CHAPTERS).forEach(([k, cfg]) => {
      const merged = new Set((cloudBm[k] || []).map(Number));
      try {
        const localScoped = JSON.parse(localStorage.getItem(storageKey(cfg.bmKey)) || "[]").map(Number);
        localScoped.forEach(n => { if (!merged.has(n)) { merged.add(n); shouldPush = true; } });
      } catch (_) {}
      if (mergeGuest) {
        try {
          const guestArr = JSON.parse(localStorage.getItem(cfg.bmKey) || "[]").map(Number);
          guestArr.forEach(n => { if (!merged.has(n)) { merged.add(n); shouldPush = true; } });
        } catch (_) {}
      }
      localStorage.setItem(storageKey(cfg.bmKey), JSON.stringify(Array.from(merged).sort((a, b) => a - b)));
    });

    const mergedErrs = Object.assign({}, cloudErrs);
    try {
      const localErrs = JSON.parse(localStorage.getItem(storageKey(ERR_KEY)) || "{}");
      Object.keys(localErrs).forEach(k => { if (!mergedErrs[k]) { mergedErrs[k] = localErrs[k]; shouldPush = true; } });
    } catch (_) {}
    if (mergeGuest) {
      try {
        const guestErrs = JSON.parse(localStorage.getItem(ERR_KEY) || "{}");
        Object.keys(guestErrs).forEach(k => { if (!mergedErrs[k]) { mergedErrs[k] = guestErrs[k]; shouldPush = true; } });
      } catch (_) {}
    }
    localStorage.setItem(storageKey(ERR_KEY), JSON.stringify(mergedErrs));

    reloadActiveUserData();
    if (shouldPush || mergeGuest) {
      await pushAllToCloud().catch(() => {});
    }
  }

  function friendlyAuthError(err) {
    const code = (err && err.code) || "";
    if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
      return "Incorrect email or password.";
    }
    if (code.includes("email-already-in-use")) return "An account with this email already exists. Try Sign In instead.";
    if (code.includes("weak-password")) return "Password must be at least 6 characters.";
    if (code.includes("invalid-email")) return "Please enter a valid email address.";
    if (code.includes("network-request-failed")) return "No internet connection. You can keep practicing in Guest Mode.";
    if (code.includes("operation-not-allowed")) return "Email/Password sign-in is not enabled yet in Firebase Console.";
    return (err && err.message) ? err.message : "Could not complete request. Please try again.";
  }

  function initFirebase() {
    if (!window.firebase) return;
    try {
      if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
      fbAuth.onAuthStateChanged(async user => {
        curUser = user || null;
        updateAuthButtons();
        if (curUser) {
          const doMerge = pendingMergeGuest;
          pendingMergeGuest = false;
          await pullFromCloud(doMerge);
          if (authSyncStatus) authSyncStatus.textContent = "☁ Synced with your private cloud";
        } else {
          reloadActiveUserData();
        }
      });
    } catch (_) {}
  }
  window.addEventListener("load", initFirebase);
  window.addEventListener("online", () => {
    updateAuthButtons();
    if (curUser && fbDb) pushAllToCloud().catch(() => {});
  });
  window.addEventListener("offline", updateAuthButtons);

  authForm.onsubmit = async e => {
    e.preventDefault();
    if (!fbAuth) {
      initFirebase();
      if (!fbAuth) {
        setAuthMsg(authMsg, "You're offline right now — connect to the internet to sign in, or continue in Guest Mode.", "err");
        return;
      }
    }
    const email = authEmail.value.trim();
    const pass = authPassword.value;
    pendingMergeGuest = !!chkMergeGuest.checked;
    btnAuthSubmit.disabled = true;
    setAuthMsg(authMsg, "");
    try {
      if (authMode === "signin") {
        await fbAuth.signInWithEmailAndPassword(email, pass);
      } else {
        await fbAuth.createUserWithEmailAndPassword(email, pass);
      }
      authPassword.value = "";
      closeAuthModal();
    } catch (err) {
      pendingMergeGuest = false;
      setAuthMsg(authMsg, friendlyAuthError(err), "err");
    } finally {
      btnAuthSubmit.disabled = false;
    }
  };

  document.getElementById("btnSyncNow").onclick = async () => {
    if (!curUser || !fbDb) return;
    setAuthMsg(authSignedInMsg, "");
    const btn = document.getElementById("btnSyncNow");
    btn.disabled = true;
    btn.textContent = "Syncing…";
    try {
      await pushAllToCloud();
      await pullFromCloud(false);
      setAuthMsg(authSignedInMsg, "✓ Synced successfully!", "ok");
    } catch (_) {
      setAuthMsg(authSignedInMsg, "Could not sync right now — check your internet connection or Firestore rules.", "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "🔄 Sync Now";
    }
  };

  document.getElementById("btnSignOut").onclick = async () => {
    if (!fbAuth) return;
    try {
      await fbAuth.signOut();
      closeAuthModal();
    } catch (_) {}
  };

  if (initCh && CHAPTERS[initCh]) openChapter(initCh, false);
  else showHome(false);
})();
