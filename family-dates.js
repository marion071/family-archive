(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const WHEN_TAB = "WHEN";
  const MARRIAGES_TAB = "Marriages";
  const WHERE_TAB = "WHERE";

  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const MONTH_ABBR = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const STYLES = `
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body {
      margin: 0;
      padding: 8px;
      background: transparent;
      color: #111111;
    }
    .fd-wrap {
      max-width: 1050px;
      margin: 0 auto;
    }
    .fd-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      border-bottom: 2px solid #000000;
      margin-bottom: 14px;
    }
    .fd-tab {
      padding: 9px 16px;
      font-size: 14px;
      font-weight: 700;
      border: 1px solid #cccccc;
      border-bottom: none;
      border-radius: 5px 5px 0 0;
      background: #f0f0f0;
      color: #333333;
      cursor: pointer;
    }
    .fd-tab.active {
      background: #000000;
      color: #ffffff;
      border-color: #000000;
    }
    .fd-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      padding: 12px 14px;
      background: #f7f7f7;
      border: 1px solid #d4d4d4;
      border-radius: 6px;
      margin-bottom: 16px;
    }
    .fd-ctrl-group {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .fd-ctrl-group label {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: #333333;
    }
    .fd-input, .fd-select {
      padding: 6px 9px;
      font-size: 13.5px;
      border: 1px solid #999999;
      border-radius: 4px;
      background: #ffffff;
      color: #000000;
    }
    .fd-input {
      width: 185px;
    }
    .fd-summary {
      font-size: 13px;
      color: #444444;
      margin: 0 0 12px 0;
    }
    .fd-month-section {
      margin-bottom: 22px;
    }
    .fd-month-heading {
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 1.5px solid #000000;
      padding-bottom: 4px;
      margin: 0 0 8px 0;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
    }
    .fd-month-heading a {
      color: #000000;
      text-decoration: underline;
    }
    .fd-place-note {
      font-size: 13px;
      color: #444444;
      margin: -2px 0 10px 0;
      font-style: italic;
    }
    .fd-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .fd-row {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 8px;
      padding: 8px 11px;
      border: 1px solid #d8d8d8;
      border-radius: 5px;
      background: #ffffff;
      font-size: 14.5px;
    }
    .fd-date {
      font-weight: 700;
      font-family: Arial, Helvetica, sans-serif;
      color: #000000;
      min-width: 105px;
    }
    .fd-row a {
      color: #000000;
      font-weight: 700;
      text-decoration: underline;
    }
    .fd-tag {
      font-size: 12px;
      padding: 2px 7px;
      border-radius: 999px;
      background: #f0f0f0;
      color: #333333;
      border: 1px solid #d4d4d4;
    }
    .fd-burial-meta {
      margin-left: auto;
      font-size: 13px;
      color: #333333;
      background: #f7f7f7;
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      padding: 2px 8px;
    }
    .fd-burial-meta a {
      font-weight: 600;
    }
    .fd-event-link {
      margin-left: auto;
      font-size: 13px;
    }
    .status-note {
      font-size: 14px;
      margin: 8px 0;
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  root.className = "fd-wrap";
  root.innerHTML = `<p class="status-note">Loading family dates...</p>`;
  document.body.appendChild(root);

  let whoData = null;
  let whenData = null;
  let marriagesData = null;
  let whereData = null;

  const esc = s => String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  function getCell(row, colIndex) {
    if (colIndex < 0 || !row.c || !row.c[colIndex]) return "";
    const cell = row.c[colIndex];
    if (cell.f !== null && cell.f !== undefined && String(cell.f).trim() !== "") {
      return String(cell.f).trim();
    }
    const raw = cell.v;
    if (raw === null || raw === undefined) return "";
    const str = String(raw).trim();
    const gvizDate = str.match(/^Date\((\d{4}),(\d+),(\d+)\)$/);
    if (gvizDate) {
      const y = gvizDate[1];
      const m = String(Number(gvizDate[2]) + 1).padStart(2, "0");
      const d = String(Number(gvizDate[3])).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return str;
  }

  function parseDateParts(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;

    // YYYY-MM-DD
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), raw: s };
    }

    // YYYY-MON-DD (e.g., 1924-JUN-14)
    m = s.match(/^(\d{4})-([A-Za-z]{3})-(\d{1,2})$/);
    if (m) {
      const mIdx = MONTH_ABBR.indexOf(m[2].toUpperCase());
      if (mIdx >= 0) {
        return { year: Number(m[1]), month: mIdx + 1, day: Number(m[3]), raw: s };
      }
    }

    // MM/DD/YYYY or MM/DD
    m = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
    if (m) {
      return { year: m[3] ? Number(m[3]) : null, month: Number(m[1]), day: Number(m[2]), raw: s };
    }

    // Year only (e.g., 1924 or c. 1924)
    m = s.match(/^(?:c\.|circa|~)?\s*(\d{4})$/i);
    if (m) {
      return { year: Number(m[1]), month: null, day: null, raw: s };
    }

    // Text date like "June 14, 1924" or "June 14"
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime()) && /[a-zA-Z]/.test(s)) {
      const yrMatch = s.match(/\b(\d{4})\b/);
      return {
        year: yrMatch ? Number(yrMatch[1]) : null,
        month: parsed.getMonth() + 1,
        day: parsed.getDate(),
        raw: s
      };
    }

    return { year: null, month: null, day: null, raw: s };
  }

  function formatYMD(parts) {
    if (!parts) return "";
    if (parts.year && parts.month && parts.day) {
      return `${parts.year}-${MONTH_ABBR[parts.month - 1]}-${String(parts.day).padStart(2, "0")}`;
    }
    if (parts.month && parts.day) {
      return `${MONTH_ABBR[parts.month - 1]}-${String(parts.day).padStart(2, "0")}`;
    }
    if (parts.year) return String(parts.year);
    return parts.raw;
  }

  function buildReport() {
    if (!whoData || !whenData || !marriagesData || !whereData) return;

    const peopleMap = {};
    const whereMap = {};
    const births = [];
    const deaths = [];
    const burials = [];
    const marriages = [];

    // 0. Process WHERE (Place -> Place_URL & Public_Note)
    if (whereData.status !== "error" && whereData.table) {
      const pCols = (whereData.table.cols || []).map(c => (c.label || "").trim().toLowerCase());
      const pIdx = names => pCols.findIndex(h => names.includes(h));
      const iPlace = pIdx(["place", "name", "where"]);
      const iPlaceUrl = pIdx(["place_url", "place url", "where_url", "url"]);
      const iPublicNote = pIdx(["public_note", "public note", "address", "note", "notes"]);

      (whereData.table.rows || []).forEach(r => {
        const placeName = getCell(r, iPlace);
        if (!placeName || placeName.toLowerCase() === "place") return;
        whereMap[placeName.toLowerCase()] = {
          name: placeName,
          url: getCell(r, iPlaceUrl),
          note: getCell(r, iPublicNote)
        };
      });
    }

    // 1. Process WHO
    const wCols = (whoData.table && whoData.table.cols ? whoData.table.cols : []).map(c => (c.label || "").trim().toLowerCase());
    const wIdx = names => wCols.findIndex(h => names.includes(h));
    const iName = wIdx(["name"]);
    const iUrl = wIdx(["who_url", "url"]);
    const iStatus = wIdx(["status"]);
    const iBirth = wIdx(["birth_date", "birth date", "birth_year", "birth year", "birth", "dob"]);
    const iDeath = wIdx(["death_date", "death date", "death_year", "death year", "death", "dod"]);
    const iBurialPlace = wIdx(["burial_place", "burial place", "burial", "cemetery"]);
    const iPlotId = wIdx(["plot_id", "plot id", "plot", "grave"]);

    const cemeterySet = new Set();

    (whoData.table && whoData.table.rows ? whoData.table.rows : []).forEach(r => {
      const name = getCell(r, iName);
      if (!name || name.toLowerCase() === "name") return;
      const url = getCell(r, iUrl);
      const rawStatus = getCell(r, iStatus).toLowerCase();
      const status = rawStatus === "living" ? "living" : "deceased";
      const burialPlace = getCell(r, iBurialPlace);
      const plotId = getCell(r, iPlotId);
      const whereInfo = burialPlace ? (whereMap[burialPlace.toLowerCase()] || null) : null;

      if (burialPlace) cemeterySet.add(burialPlace);

      peopleMap[name.toLowerCase()] = { name, url, status };

      const bParts = parseDateParts(getCell(r, iBirth));
      if (bParts) {
        births.push({ name, url, status, parts: bParts, dateStr: formatYMD(bParts) });
      }

      const dParts = parseDateParts(getCell(r, iDeath));
      if (dParts) {
        deaths.push({
          name,
          url,
          status: "deceased",
          parts: dParts,
          dateStr: formatYMD(dParts),
          burialPlace,
          burialUrl: whereInfo ? whereInfo.url : "",
          plotId
        });
      }

      if (status === "deceased" || burialPlace || plotId) {
        burials.push({
          name,
          url,
          status: "deceased",
          parts: dParts,
          dateStr: dParts ? formatYMD(dParts) : "Date unknown",
          burialPlace: burialPlace || "",
          burialUrl: whereInfo ? whereInfo.url : "",
          burialNote: whereInfo ? whereInfo.note : "",
          plotId
        });
      }
    });

    // 2. Build WHEN event title -> event_url map
    const eventUrlMap = {};
    const eCols = (whenData.table && whenData.table.cols ? whenData.table.cols : []).map(c => (c.label || "").trim().toLowerCase());
    const eIdx = names => eCols.findIndex(h => names.includes(h));
    const iEventTitle = eIdx(["page_title", "event_title", "title"]);
    const iEventUrl = eIdx(["event_url", "url"]);

    (whenData.table && whenData.table.rows ? whenData.table.rows : []).forEach(r => {
      const title = getCell(r, iEventTitle);
      const url = getCell(r, iEventUrl);
      if (title && url) {
        eventUrlMap[title.toLowerCase()] = url;
      }
    });

    // 3. Process MARRIAGES
    if (marriagesData.status !== "error" && marriagesData.table) {
      const mCols = (marriagesData.table.cols || []).map(c => (c.label || "").trim().toLowerCase());
      const mIdx = names => mCols.findIndex(h => names.includes(h));
      const iP1 = mIdx(["person_1", "person 1"]);
      const iP2 = mIdx(["person_2", "person 2"]);
      const iMDate = mIdx(["marriage_date", "marriage date", "date"]);
      const iMEvent = mIdx(["event_title", "event title"]);

      (marriagesData.table.rows || []).forEach(r => {
        const p1Raw = getCell(r, iP1);
        const p2Raw = getCell(r, iP2);
        if (!p1Raw && !p2Raw) return;
        if (p1Raw.toLowerCase() === "person_1") return;

        const p1Obj = peopleMap[p1Raw.toLowerCase()] || { name: p1Raw, url: "", status: "deceased" };
        const p2Obj = peopleMap[p2Raw.toLowerCase()] || { name: p2Raw, url: "", status: "deceased" };
        const mParts = parseDateParts(getCell(r, iMDate));
        const evTitle = getCell(r, iMEvent);
        const evUrl = evTitle ? (eventUrlMap[evTitle.toLowerCase()] || "") : "";

        const pairStatus = (p1Obj.status === "living" && p2Obj.status === "living") ? "living" : "deceased";

        marriages.push({
          p1: p1Obj,
          p2: p2Obj,
          searchName: `${p1Obj.name} ${p2Obj.name}`.toLowerCase(),
          status: pairStatus,
          parts: mParts,
          dateStr: mParts ? formatYMD(mParts) : "Date unknown",
          eventTitle: evTitle,
          eventUrl: evUrl
        });
      });
    }

    const sortedCemeteries = Array.from(cemeterySet).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    const knownBurialsCount = burials.filter(b => b.burialPlace !== "").length;

    let activeTab = "births";
    let filterName = "";
    let filterMonth = "all";
    let filterStatus = "all";
    let filterCemetery = "all";
    let sortMode = "calendar";
    const thisMonth = new Date().getMonth() + 1;

    function personLinkHTML(p) {
      if (!p || !p.name) return "";
      return p.url
        ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a>`
        : `<strong>${esc(p.name)}</strong>`;
    }

    function placeLinkHTML(name, url) {
      if (!name) return "";
      return url
        ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`
        : esc(name);
    }

    function renderView() {
      const q = filterName.trim().toLowerCase();
      const source = activeTab === "births"
        ? births
        : activeTab === "deaths"
          ? deaths
          : activeTab === "marriages"
            ? marriages
            : burials;

      const filtered = source.filter(item => {
        if (q) {
          const hay = activeTab === "marriages"
            ? item.searchName
            : activeTab === "cemeteries"
              ? `${item.name} ${item.burialPlace} ${item.plotId}`.toLowerCase()
              : item.name.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (activeTab === "cemeteries") {
          if (filterCemetery === "known" && !item.burialPlace) return false;
          if (filterCemetery === "unknown" && item.burialPlace) return false;
          if (filterCemetery !== "all" && filterCemetery !== "known" && filterCemetery !== "unknown") {
            if (item.burialPlace.toLowerCase() !== filterCemetery.toLowerCase()) return false;
          }
          return true;
        }
        if (activeTab !== "deaths" && filterStatus !== "all" && item.status !== filterStatus) {
          return false;
        }
        if (filterMonth !== "all") {
          const targetM = filterMonth === "this" ? thisMonth : Number(filterMonth);
          if (!item.parts || item.parts.month !== targetM) return false;
        }
        return true;
      });

      const statusOptions = activeTab === "deaths"
        ? `<option value="all">Deceased (All)</option>`
        : `
          <option value="all" ${filterStatus === "all" ? "selected" : ""}>All Statuses</option>
          <option value="living" ${filterStatus === "living" ? "selected" : ""}>${activeTab === "marriages" ? "Both Living" : "Living Only"}</option>
          <option value="deceased" ${filterStatus === "deceased" ? "selected" : ""}>${activeTab === "marriages" ? "One or Both Deceased" : "Deceased Only"}</option>
        `;

      const monthOptions = [
        `<option value="all" ${filterMonth === "all" ? "selected" : ""}>All Months</option>`,
        `<option value="this" ${filterMonth === "this" ? "selected" : ""}>This Month (${MONTH_NAMES[thisMonth - 1]})</option>`,
        ...MONTH_NAMES.map((m, idx) => `<option value="${idx + 1}" ${filterMonth === String(idx + 1) ? "selected" : ""}>${m}</option>`)
      ].join("");

      const cemeteryOptions = [
        `<option value="all" ${filterCemetery === "all" ? "selected" : ""}>All Deceased (${burials.length})</option>`,
        `<option value="known" ${filterCemetery === "known" ? "selected" : ""}>Known Burial Sites (${knownBurialsCount})</option>`,
        ...sortedCemeteries.map(c => `<option value="${esc(c)}" ${filterCemetery === c ? "selected" : ""}>${esc(c)}</option>`),
        `<option value="unknown" ${filterCemetery === "unknown" ? "selected" : ""}>Unspecified Cemetery</option>`
      ].join("");

      const tabsHTML = `
        <div class="fd-tabs">
          <button type="button" class="fd-tab ${activeTab === "births" ? "active" : ""}" data-tab="births">Birthdays (${births.length})</button>
          <button type="button" class="fd-tab ${activeTab === "deaths" ? "active" : ""}" data-tab="deaths">Memorials / Deaths (${deaths.length})</button>
          <button type="button" class="fd-tab ${activeTab === "marriages" ? "active" : ""}" data-tab="marriages">Marriages (${marriages.length})</button>
          <button type="button" class="fd-tab ${activeTab === "cemeteries" ? "active" : ""}" data-tab="cemeteries">Cemeteries (${sortedCemeteries.length})</button>
        </div>
      `;

      const controlsHTML = activeTab === "cemeteries"
        ? `
          <div class="fd-controls">
            <div class="fd-ctrl-group">
              <label for="fdName">Search:</label>
              <input id="fdName" class="fd-input" type="text" placeholder="Name, cemetery, or plot..." value="${esc(filterName)}" />
            </div>
            <div class="fd-ctrl-group">
              <label for="fdCemetery">Cemetery:</label>
              <select id="fdCemetery" class="fd-select">${cemeteryOptions}</select>
            </div>
          </div>
        `
        : `
          <div class="fd-controls">
            <div class="fd-ctrl-group">
              <label for="fdName">Name:</label>
              <input id="fdName" class="fd-input" type="text" placeholder="Filter by name..." value="${esc(filterName)}" />
            </div>
            <div class="fd-ctrl-group">
              <label for="fdMonth">Month:</label>
              <select id="fdMonth" class="fd-select">${monthOptions}</select>
            </div>
            <div class="fd-ctrl-group">
              <label for="fdStatus">Status:</label>
              <select id="fdStatus" class="fd-select" ${activeTab === "deaths" ? "disabled" : ""}>${statusOptions}</select>
            </div>
            <div class="fd-ctrl-group">
              <label for="fdSort">Sort:</label>
              <select id="fdSort" class="fd-select">
                <option value="calendar" ${sortMode === "calendar" ? "selected" : ""}>By Calendar Month</option>
                <option value="year" ${sortMode === "year" ? "selected" : ""}>Chronological (Year)</option>
              </select>
            </div>
          </div>
        `;

      let bodyHTML = `<p class="fd-summary">Showing <strong>${filtered.length}</strong> record${filtered.length === 1 ? "" : "s"}.</p>`;

      if (filtered.length === 0) {
        bodyHTML += `<p class="status-note">No records match these filters yet.</p>`;
      } else if (activeTab === "cemeteries") {
        // Group by Burial_Place
        const groupsMap = {};
        const unknownGroup = [];

        filtered.forEach(item => {
          if (!item.burialPlace) {
            unknownGroup.push(item);
          } else {
            const key = item.burialPlace.toLowerCase();
            if (!groupsMap[key]) {
              groupsMap[key] = {
                name: item.burialPlace,
                url: item.burialUrl,
                note: item.burialNote,
                items: []
              };
            }
            groupsMap[key].items.push(item);
          }
        });

        const groupList = Object.values(groupsMap).sort((a, b) =>
          a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
        );

        groupList.forEach(g => {
          g.items.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
          const noteHTML = g.note ? `<p class="fd-place-note">${esc(g.note)}</p>` : "";
          bodyHTML += `
            <div class="fd-month-section">
              <h3 class="fd-month-heading"><span>${placeLinkHTML(g.name, g.url)}</span><span>${g.items.length}</span></h3>
              ${noteHTML}
              <ul class="fd-list">${g.items.map(renderRowHTML).join("")}</ul>
            </div>
          `;
        });

        if (unknownGroup.length) {
          unknownGroup.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
          bodyHTML += `
            <div class="fd-month-section">
              <h3 class="fd-month-heading"><span>Unspecified Cemetery / Burial Place Unknown</span><span>${unknownGroup.length}</span></h3>
              <ul class="fd-list">${unknownGroup.map(renderRowHTML).join("")}</ul>
            </div>
          `;
        }
      } else if (sortMode === "year") {
        const sorted = [...filtered].sort((a, b) => {
          const yA = (a.parts && a.parts.year) || 9999;
          const yB = (b.parts && b.parts.year) || 9999;
          if (yA !== yB) return yA - yB;
          const mA = (a.parts && a.parts.month) || 99;
          const mB = (b.parts && b.parts.month) || 99;
          if (mA !== mB) return mA - mB;
          const dA = (a.parts && a.parts.day) || 99;
          const dB = (b.parts && b.parts.day) || 99;
          return dA - dB;
        });
        bodyHTML += `<ul class="fd-list">${sorted.map(renderRowHTML).join("")}</ul>`;
      } else {
        // Group by calendar month (plus a "Year Only / No Month" bucket at bottom)
        const buckets = Array.from({ length: 12 }, () => []);
        const yearOnly = [];
        filtered.forEach(item => {
          if (item.parts && item.parts.month) {
            buckets[item.parts.month - 1].push(item);
          } else {
            yearOnly.push(item);
          }
        });

        buckets.forEach((items, mIdx) => {
          if (!items.length) return;
          items.sort((a, b) => {
            const dA = (a.parts && a.parts.day) || 99;
            const dB = (b.parts && b.parts.day) || 99;
            if (dA !== dB) return dA - dB;
            const nA = activeTab === "marriages" ? a.p1.name : a.name;
            const nB = activeTab === "marriages" ? b.p1.name : b.name;
            return nA.localeCompare(nB, undefined, { sensitivity: "base" });
          });
          bodyHTML += `
            <div class="fd-month-section">
              <h3 class="fd-month-heading"><span>${esc(MONTH_NAMES[mIdx])}</span><span>${items.length}</span></h3>
              <ul class="fd-list">${items.map(renderRowHTML).join("")}</ul>
            </div>
          `;
        });

        if (yearOnly.length) {
          yearOnly.sort((a, b) => ((a.parts && a.parts.year) || 9999) - ((b.parts && b.parts.year) || 9999));
          bodyHTML += `
            <div class="fd-month-section">
              <h3 class="fd-month-heading"><span>Year Only / Exact Month Unknown</span><span>${yearOnly.length}</span></h3>
              <ul class="fd-list">${yearOnly.map(renderRowHTML).join("")}</ul>
            </div>
          `;
        }
      }

      root.innerHTML = tabsHTML + controlsHTML + bodyHTML;

      root.querySelectorAll(".fd-tab").forEach(btn => {
        btn.addEventListener("click", () => {
          activeTab = btn.getAttribute("data-tab");
          renderView();
        });
      });

      const nameEl = root.querySelector("#fdName");
      nameEl.addEventListener("input", () => {
        const pos = nameEl.selectionStart;
        filterName = nameEl.value;
        renderView();
        const nextInput = root.querySelector("#fdName");
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });

      const monthEl = root.querySelector("#fdMonth");
      if (monthEl) {
        monthEl.addEventListener("change", e => {
          filterMonth = e.target.value;
          renderView();
        });
      }

      const statusEl = root.querySelector("#fdStatus");
      if (statusEl) {
        statusEl.addEventListener("change", e => {
          filterStatus = e.target.value;
          renderView();
        });
      }

      const sortEl = root.querySelector("#fdSort");
      if (sortEl) {
        sortEl.addEventListener("change", e => {
          sortMode = e.target.value;
          renderView();
        });
      }

      const cemEl = root.querySelector("#fdCemetery");
      if (cemEl) {
        cemEl.addEventListener("change", e => {
          filterCemetery = e.target.value;
          renderView();
        });
      }
    }

    function renderRowHTML(item) {
      if (activeTab === "marriages") {
        const evLink = item.eventTitle
          ? (item.eventUrl
            ? `<span class="fd-event-link"><a href="${esc(item.eventUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.eventTitle)} &rarr;</a></span>`
            : `<span class="fd-event-link">${esc(item.eventTitle)}</span>`)
          : "";
        return `
          <li class="fd-row">
            <span class="fd-date">${esc(item.dateStr)}</span>
            <span>${personLinkHTML(item.p1)} &amp; ${personLinkHTML(item.p2)}</span>
            ${evLink}
          </li>
        `;
      }

      if (activeTab === "cemeteries") {
        const plotTag = item.plotId
          ? `<span class="fd-burial-meta">Plot: ${esc(item.plotId)}</span>`
          : "";
        return `
          <li class="fd-row">
            <span class="fd-date">${esc(item.dateStr)}</span>
            <span>${personLinkHTML(item)}</span>
            ${plotTag}
          </li>
        `;
      }

      if (activeTab === "deaths") {
        const burialParts = [];
        if (item.burialPlace) burialParts.push(placeLinkHTML(item.burialPlace, item.burialUrl));
        if (item.plotId) burialParts.push(`Plot: ${esc(item.plotId)}`);
        const burialMeta = burialParts.length
          ? `<span class="fd-burial-meta">${burialParts.join(" &bull; ")}</span>`
          : "";
        return `
          <li class="fd-row">
            <span class="fd-date">${esc(item.dateStr)}</span>
            <span>${personLinkHTML(item)}</span>
            ${burialMeta}
          </li>
        `;
      }

      const statusTag = `<span class="fd-tag">${item.status === "living" ? "Living" : "Deceased"}</span>`;
      return `
        <li class="fd-row">
          <span class="fd-date">${esc(item.dateStr)}</span>
          <span>${personLinkHTML(item)}</span>
          ${statusTag}
        </li>
      `;
    }

    renderView();
  }

  window.handleFdWho = function (res) { whoData = res; buildReport(); };
  window.handleFdWhen = function (res) { whenData = res; buildReport(); };
  window.handleFdMarriages = function (res) { marriagesData = res; buildReport(); };
  window.handleFdWhere = function (res) { whereData = res; buildReport(); };

  function init() {
    const base = "https://docs." + "google.com" + "/spreadsheets/d/" + SHEET_ID;

    [
      [WHO_TAB, "handleFdWho"],
      [WHEN_TAB, "handleFdWhen"],
      [MARRIAGES_TAB, "handleFdMarriages"],
      [WHERE_TAB, "handleFdWhere"]
    ].forEach(([tab, handler]) => {
      const s = document.createElement("script");
      s.src = `${base}/gviz/tq?sheet=${encodeURIComponent(tab)}&tqx=out:json;responseHandler:${handler}&headers=1`;
      document.body.appendChild(s);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

