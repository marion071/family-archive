(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const CHARTS_PAGE_URL = "https://sites." + "google.com" + "/view/book-of-who2/family-charts";
  const BRIDGE_URL = "https://" + "marion071.github.io" + "/family-archive/bridge.html";
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const STYLES = `
    * {
      box-sizing: border-box;
      font-family: Arial, Helvetica, sans-serif;
    }
    body {
      margin: 0;
      padding: 4px 2px;
      background: transparent;
      color: #000000;
    }
    .years-line {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 18px;
      font-weight: 600;
      color: #000000;
      margin: 0;
      line-height: 1.3;
    }
    .blank-gap {
      height: 18px;
    }
    .heading {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 13px;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0 0 8px 0;
    }
    ul.connections {
      font-family: Arial, Helvetica, sans-serif;
      margin: 0;
      padding-left: 18px;
      font-size: 15px;
      line-height: 1.55;
      color: #000000;
    }
    ul.connections li {
      margin-bottom: 4px;
    }
    a.rel-link {
      color: #000000;
      text-decoration: underline;
    }
    .chart-link-wrap {
      margin-top: 14px;
    }
    a.chart-btn {
      display: inline-block;
      font-size: 13px;
      font-weight: 700;
      color: #000000;
      text-decoration: none;
      border: 1.5px solid #000000;
      padding: 5px 10px;
      border-radius: 4px;
      background: #ffffff;
    }
    a.chart-btn:hover {
      background: #f2f2f2;
    }
    .status-note {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 14px;
      color: #000000;
      margin: 0;
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);

  const container = document.createElement("div");
  container.innerHTML = `<p class="status-note">Loading connections...</p>`;
  document.body.appendChild(container);

  const bridgeFrame = document.createElement("iframe");
  bridgeFrame.src = BRIDGE_URL;
  bridgeFrame.style.display = "none";
  document.body.appendChild(bridgeFrame);

  let latestPersonName = "";
  function sendToBridge(name) {
    if (!name) return;
    latestPersonName = name;
    try {
      if (bridgeFrame.contentWindow) {
        bridgeFrame.contentWindow.postMessage({ type: "SET_PERSON", name: name }, "*");
      }
    } catch (e) {}
  }

  window.addEventListener("message", function (e) {
    if (e.data && e.data.type === "BRIDGE_READY" && latestPersonName) {
      sendToBridge(latestPersonName);
    }
  });

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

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

  function formatDisplayDate(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) {
      const mon = MONTHS[Number(iso[2]) - 1];
      if (mon) return `${iso[1]}-${mon}-${iso[3].padStart(2, "0")}`;
    }
    const slash = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slash) {
      const mon = MONTHS[Number(slash[1]) - 1];
      if (mon) return `${slash[3]}-${mon}-${slash[2].padStart(2, "0")}`;
    }
    const parsed = new Date(s);
    if (!isNaN(parsed.getTime()) && /\d{4}/.test(s) && /[a-zA-Z]/.test(s)) {
      const y = parsed.getFullYear();
      const mon = MONTHS[parsed.getMonth()];
      const d = String(parsed.getDate()).padStart(2, "0");
      if (mon) return `${y}-${mon}-${d}`;
    }
    return s;
  }

  function getBirthYear(raw) {
    const match = String(raw || "").match(/\b(\d{4})\b/);
    return match ? match[1] : "";
  }

  function formatYears(birth, death, status) {
    const b = formatDisplayDate(birth);
    const d = formatDisplayDate(death);
    if (b && d) return `${b} – ${d}`;
    if (b && status.toLowerCase() === "living") return `b. ${b}`;
    if (b) return `b. ${b}`;
    if (d) return `d. ${d}`;
    return "";
  }

  function formatEntry(rawEntry, urlMap) {
    const text = String(rawEntry || "").trim();
    if (!text) return "";
    const noteMatch = text.match(/^(.*?)\s*(\([^)]*\))$/);
    const cleanName = (noteMatch ? noteMatch[1] : text).trim();
    const suffix = noteMatch ? ` ${escapeHTML(noteMatch[2])}` : "";
    const url = urlMap[cleanName.toLowerCase()];
    if (url) {
      return `<a class="rel-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(cleanName)}</a>${suffix}`;
    }
    return `${escapeHTML(cleanName)}${suffix}`;
  }

  const target = (typeof PERSON_NAME !== "undefined" ? PERSON_NAME : "").trim().toLowerCase();

  if (!target || target === "person name" || target === "paste person name here") {
    container.innerHTML = `<p class="status-note">Set PERSON_NAME on line 1 of this embed box.</p>`;
    return;
  }

  window.handleFamilyConnections = function (response) {
    if (!response || response.status === "error" || !response.table) {
      container.innerHTML = `<p class="status-note">Could not load family connections right now.</p>`;
      return;
    }

    const cols = response.table.cols.map(c => (c.label || "").trim());
    const rows = response.table.rows || [];
    const idx = names => cols.findIndex(h => names.includes(h.toLowerCase()));

    const iName = idx(["name"]);
    const iUrl = idx(["who_url"]);
    const iStatus = idx(["status"]);
    const iBirth = idx(["birth_year", "birth year", "birth_date", "birth date", "birth", "dob"]);
    const iDeath = idx(["death_year", "death year", "death_date", "death date", "death", "dod"]);
    const iMom = idx(["mom"]);
    const iDad = idx(["dad"]);
    const iSpouse = idx(["spouse", "spouses"]);
    const iOther = idx(["other connection", "other_connection", "other connections", "other_connections"]);

    const urlMap = {};
    const people = rows.map(r => {
      const name = getCell(r, iName);
      const url = getCell(r, iUrl);
      if (name && url) urlMap[name.toLowerCase()] = url;
      return {
        name,
        key: name.toLowerCase(),
        status: getCell(r, iStatus),
        birth: getCell(r, iBirth),
        death: getCell(r, iDeath),
        mom: getCell(r, iMom),
        momKey: getCell(r, iMom).toLowerCase(),
        dad: getCell(r, iDad),
        dadKey: getCell(r, iDad).toLowerCase(),
        spouse: getCell(r, iSpouse),
        other: getCell(r, iOther)
      };
    }).filter(p => p.name && p.key !== "name");

    const me = people.find(p => p.key === target);
    if (!me) {
      container.innerHTML = `<p class="status-note">No matching row found in Who yet.</p>`;
      return;
    }

    sendToBridge(me.name);

    const byFirst = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" });
    const items = [];

    const parents = [me.mom, me.dad].filter(Boolean).map(n => formatEntry(n, urlMap));
    if (parents.length > 0) {
      items.push(`<li><strong>Parents:</strong> ${parents.join(" &amp; ")}</li>`);
    }

    if (me.spouse) {
      const spouses = me.spouse.split(",").map(s => formatEntry(s, urlMap)).filter(Boolean);
      if (spouses.length > 0) {
        const label = spouses.length > 1 ? "Spouses" : "Spouse";
        items.push(`<li><strong>${label}:</strong> ${spouses.join(", ")}</li>`);
      }
    }

    const siblings = people
      .filter(p => p.key !== me.key && (
        (me.momKey && p.momKey === me.momKey) ||
        (me.dadKey && p.dadKey === me.dadKey)
      ))
      .map(p => p.name)
      .sort(byFirst)
      .map(n => formatEntry(n, urlMap));
    if (siblings.length > 0) {
      items.push(`<li><strong>Siblings:</strong> ${siblings.join(", ")}</li>`);
    }

    const children = people
      .filter(p => p.momKey === me.key || p.dadKey === me.key)
      .sort((a, b) => {
        const yA = Number(getBirthYear(a.birth)) || 9999;
        const yB = Number(getBirthYear(b.birth)) || 9999;
        return yA !== yB ? yA - yB : byFirst(a.name, b.name);
      })
      .map(p => {
        const yr = getBirthYear(p.birth);
        const label = yr ? `${p.name} (${yr})` : p.name;
        return formatEntry(label, urlMap);
      });
    if (children.length > 0) {
      items.push(`<li><strong>Children:</strong> ${children.join(", ")}</li>`);
    }

    if (me.other) {
      const others = me.other.split(",").map(o => formatEntry(o, urlMap)).filter(Boolean);
      if (others.length > 0) {
        const label = others.length > 1 ? "Other Connections" : "Other Connection";
        items.push(`<li><strong>${label}:</strong> ${others.join(", ")}</li>`);
      }
    }

    const yearsText = formatYears(me.birth, me.death, me.status);
    const topHTML = yearsText
      ? `<p class="years-line">${escapeHTML(yearsText)}</p><div class="blank-gap"></div>`
      : "";
    const listHTML = items.length > 0
      ? `<ul class="connections">${items.join("")}</ul>`
      : `<p class="status-note">No connections listed yet.</p>`;

    const chartUrl = `${CHARTS_PAGE_URL}?person=${encodeURIComponent(me.name)}`;
    const btnHTML = `<div class="chart-link-wrap"><a id="openChartsBtn" class="chart-btn" href="${escapeHTML(chartUrl)}" target="_blank" rel="noopener noreferrer">View Family Charts &rarr;</a></div>`;

    container.innerHTML = `${topHTML}<p class="heading">Family Connections</p>${listHTML}${btnHTML}`;

    const btn = container.querySelector("#openChartsBtn");
    if (btn) {
      btn.addEventListener("mouseenter", () => sendToBridge(me.name));
      btn.addEventListener("click", () => sendToBridge(me.name));
    }
  };

  const base = "https://docs." + "google.com" + "/spreadsheets/d/";
  const tail = `/gviz/tq?sheet=${encodeURIComponent(WHO_TAB)}&tqx=out:json;responseHandler:handleFamilyConnections&headers=1`;
  const script = document.createElement("script");
  script.src = base + SHEET_ID + tail;
  script.onerror = () => {
    container.innerHTML = `<p class="status-note">Could not load family connections right now.</p>`;
  };
  document.head.appendChild(script);
})();
Use code with caution.

Step 3: Update family-charts.js in GitHub

Replace your family-charts.js with this version. It asks bridge.html for the last viewed/clicked person as soon as the page opens, and switches the chart straight to them (or falls back to DEFAULT_PERSON / the first person if opened directly):
javascript
(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const BRIDGE_URL = "https://" + "marion071.github.io" + "/family-archive/bridge.html";

  const STYLES = `
    * {
      box-sizing: border-box;
      font-family: Arial, Helvetica, sans-serif;
    }
    body {
      margin: 0;
      padding: 8px;
      background: transparent;
      color: #111111;
    }
    .fc-wrap {
      max-width: 1100px;
      margin: 0 auto;
    }
    .fc-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      padding: 12px 14px;
      background: #f7f7f7;
      border: 1px solid #d4d4d4;
      border-radius: 6px;
      margin-bottom: 14px;
    }
    .fc-controls label {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .fc-search, .fc-select {
      padding: 7px 10px;
      font-size: 14px;
      border: 1px solid #999999;
      border-radius: 4px;
      background: #ffffff;
      color: #000000;
    }
    .fc-search {
      width: 190px;
    }
    .fc-select {
      min-width: 230px;
      max-width: 100%;
    }
    .fc-match-count {
      font-size: 12.5px;
      color: #444444;
    }
    .fc-profile-link {
      margin-left: auto;
      font-size: 13px;
      font-weight: 700;
      color: #000000;
      text-decoration: underline;
    }
    .fc-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      border-bottom: 2px solid #000000;
      margin-bottom: 16px;
      padding-bottom: 0;
    }
    .fc-tab {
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
    .fc-tab.active {
      background: #000000;
      color: #ffffff;
      border-color: #000000;
    }
    .fc-header-bar {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      margin-bottom: 14px;
    }
    .fc-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0;
    }
    .fc-sub {
      font-size: 13px;
      color: #444444;
      margin: 2px 0 0 0;
    }
    .fc-depth-ctrl {
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* Person Card Shared */
    .p-card {
      border: 1.5px solid #222222;
      border-radius: 5px;
      background: #ffffff;
      padding: 7px 10px;
      min-width: 155px;
      max-width: 210px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.06);
    }
    .p-card.root-card {
      border-width: 2.5px;
      background: #f9f9f9;
    }
    .p-card.empty-card {
      border: 1px dashed #bbbbbb;
      background: #fafafa;
      color: #888888;
      font-size: 12px;
      font-style: italic;
    }
    .p-name {
      font-size: 13.5px;
      font-weight: 700;
      line-height: 1.25;
      margin: 0;
    }
    .p-name a {
      color: #000000;
      text-decoration: underline;
    }
    .p-dates {
      font-size: 11.5px;
      color: #444444;
      margin-top: 2px;
    }
    .p-actions {
      margin-top: 4px;
    }
    .p-focus-btn {
      font-size: 11px;
      padding: 1px 6px;
      border: 1px solid #888888;
      border-radius: 3px;
      background: #f4f4f4;
      color: #111111;
      cursor: pointer;
    }
    .p-focus-btn:hover {
      background: #e2e2e2;
    }

    /* Ancestor Pedigree Layout */
    .ped-scroll {
      overflow-x: auto;
      padding-bottom: 12px;
    }
    .ped-grid {
      display: flex;
      gap: 24px;
      align-items: stretch;
      min-width: max-content;
    }
    .ped-col {
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      gap: 10px;
    }
    .ped-col-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      color: #555555;
      letter-spacing: 0.04em;
      margin-bottom: 6px;
      text-align: center;
    }
    .ped-slot {
      display: flex;
      align-items: center;
      position: relative;
    }

    /* Descendants Tree Layout */
    .desc-tree ul {
      list-style: none;
      margin: 0;
      padding-left: 24px;
      border-left: 1.5px solid #bbbbbb;
    }
    .desc-tree > ul {
      padding-left: 0;
      border-left: none;
    }
    .desc-tree li {
      position: relative;
      padding: 6px 0 6px 14px;
    }
    .desc-tree > ul > li {
      padding-left: 0;
    }
    .desc-tree li::before {
      content: "";
      position: absolute;
      top: 20px;
      left: 0;
      width: 12px;
      border-top: 1.5px solid #bbbbbb;
    }
    .desc-tree > ul > li::before {
      display: none;
    }
    .desc-node-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .toggle-btn {
      width: 22px;
      height: 22px;
      font-size: 14px;
      font-weight: 700;
      line-height: 1;
      border: 1px solid #666666;
      border-radius: 3px;
      background: #ffffff;
      cursor: pointer;
      padding: 0;
    }
    .spouse-tag {
      font-size: 12.5px;
      background: #f3f3f3;
      border: 1px solid #cccccc;
      border-radius: 4px;
      padding: 4px 8px;
    }
    .spouse-tag a {
      color: #000000;
      font-weight: 600;
      text-decoration: underline;
    }

    /* Kinship Grid Layout */
    .kin-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 14px;
    }
    .kin-box {
      border: 1.5px solid #222222;
      border-radius: 6px;
      background: #ffffff;
      padding: 12px 14px;
    }
    .kin-box-title {
      font-size: 13px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 1.5px solid #000000;
      padding-bottom: 5px;
      margin: 0 0 9px 0;
      display: flex;
      justify-content: space-between;
    }
    .kin-count {
      font-weight: 400;
      color: #555555;
    }
    .kin-list {
      list-style: none;
      margin: 0;
      padding: 0;
      font-size: 14px;
      line-height: 1.55;
    }
    .kin-list li {
      margin-bottom: 4px;
    }
    .kin-list a {
      color: #000000;
      text-decoration: underline;
      font-weight: 600;
    }
    .kin-meta {
      font-size: 12px;
      color: #555555;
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
  root.className = "fc-wrap";
  root.innerHTML = `<p class="status-note">Loading family archive data...</p>`;
  document.body.appendChild(root);

  const bridgeFrame = document.createElement("iframe");
  bridgeFrame.src = BRIDGE_URL;
  bridgeFrame.style.display = "none";
  document.body.appendChild(bridgeFrame);

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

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

  function getYear(raw) {
    const m = String(raw || "").match(/\b(\d{4})\b/);
    return m ? m[1] : "";
  }

  function yearSpan(p) {
    if (!p) return "";
    const b = getYear(p.birth);
    const d = getYear(p.death);
    if (b && d) return `${b} – ${d}`;
    if (b) return `b. ${b}`;
    if (d) return `d. ${d}`;
    return "";
  }

  function cleanNoteName(raw) {
    const m = String(raw || "").trim().match(/^(.*?)\s*(\([^)]*\))$/);
    return {
      name: (m ? m[1] : String(raw || "")).trim(),
      note: m ? m[2] : ""
    };
  }

  function getDefaultPerson() {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("person")) return params.get("person").trim();
    } catch (e) {}
    if (typeof DEFAULT_PERSON !== "undefined" && DEFAULT_PERSON) {
      return String(DEFAULT_PERSON).trim();
    }
    return "";
  }

  window.handleFamilyChartsData = function (response) {
    if (!response || response.status === "error" || !response.table) {
      root.innerHTML = `<p class="status-note">Could not load family data from Google Sheets.</p>`;
      return;
    }

    const cols = response.table.cols.map(c => (c.label || "").trim());
    const rows = response.table.rows || [];
    const idx = names => cols.findIndex(h => names.includes(h.toLowerCase()));

    const iName = idx(["name"]);
    const iUrl = idx(["who_url"]);
    const iStatus = idx(["status"]);
    const iBirth = idx(["birth_year", "birth year", "birth_date", "birth date", "birth", "dob"]);
    const iDeath = idx(["death_year", "death year", "death_date", "death date", "death", "dod"]);
    const iMom = idx(["mom"]);
    const iDad = idx(["dad"]);
    const iSpouse = idx(["spouse", "spouses"]);

    const peopleMap = {};
    const peopleList = [];

    rows.forEach(r => {
      const name = getCell(r, iName);
      if (!name || name.toLowerCase() === "name") return;
      const key = name.toLowerCase();
      const momRaw = cleanNoteName(getCell(r, iMom)).name;
      const dadRaw = cleanNoteName(getCell(r, iDad)).name;
      const person = {
        name,
        key,
        url: getCell(r, iUrl),
        status: getCell(r, iStatus),
        birth: getCell(r, iBirth),
        death: getCell(r, iDeath),
        mom: momRaw,
        momKey: momRaw.toLowerCase(),
        dad: dadRaw,
        dadKey: dadRaw.toLowerCase(),
        spouseRaw: getCell(r, iSpouse),
        children: []
      };
      peopleMap[key] = person;
      peopleList.push(person);
    });

    peopleList.forEach(p => {
      if (p.momKey && peopleMap[p.momKey]) {
        peopleMap[p.momKey].children.push(p);
      }
      if (p.dadKey && peopleMap[p.dadKey] && p.dadKey !== p.momKey) {
        peopleMap[p.dadKey].children.push(p);
      }
    });

    const byName = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    const byBirthThenName = (a, b) => {
      const yA = Number(getYear(a.birth)) || 9999;
      const yB = Number(getYear(b.birth)) || 9999;
      return yA !== yB ? yA - yB : byName(a, b);
    };

    peopleList.sort(byName);
    peopleList.forEach(p => p.children.sort(byBirthThenName));

    let activeTab = "ancestors";
    let pedGenerations = 4;
    const defName = getDefaultPerson().toLowerCase();
    let selectedKey = (defName && peopleMap[defName])
      ? defName
      : (peopleList[0] ? peopleList[0].key : "");

    function personNameHTML(p) {
      if (!p) return "";
      if (p.url) {
        return `<a href="${escapeHTML(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(p.name)}</a>`;
      }
      return escapeHTML(p.name);
    }

    function renderPersonCard(p, opts = {}) {
      if (!p) {
        return `<div class="p-card empty-card">${escapeHTML(opts.placeholder || "Unknown")}</div>`;
      }
      const dates = yearSpan(p);
      const focusBtn = opts.isRoot
        ? ""
        : `<div class="p-actions"><button type="button" class="p-focus-btn" data-focus="${escapeHTML(p.key)}">Focus chart here</button></div>`;
      return `
        <div class="p-card ${opts.isRoot ? "root-card" : ""}">
          <div class="p-name">${personNameHTML(p)}</div>
          ${dates ? `<div class="p-dates">${escapeHTML(dates)}</div>` : ""}
          ${focusBtn}
        </div>
      `;
    }

    function renderAncestors(me) {
      const genLabels = ["Selected Person", "Parents", "Grandparents", "Great-Grandparents", "2x Great-Grandparents", "3x Great-Grandparents"];
      let columns = [[me]];

      for (let g = 1; g < pedGenerations; g++) {
        const prev = columns[g - 1];
        const next = [];
        let anyFound = false;
        prev.forEach(person => {
          const dad = person && person.dadKey ? (peopleMap[person.dadKey] || (person.dad ? { name: person.dad, key: "" } : null)) : null;
          const mom = person && person.momKey ? (peopleMap[person.momKey] || (person.mom ? { name: person.mom, key: "" } : null)) : null;
          if (dad || mom) anyFound = true;
          next.push(dad, mom);
        });
        if (!anyFound && g > 1) break;
        columns.push(next);
      }

      const colsHTML = columns.map((col, gIdx) => {
        const cards = col.map((p, idxInCol) => {
          const roleHint = gIdx === 0 ? "" : (idxInCol % 2 === 0 ? "Father unknown" : "Mother unknown");
          return `<div class="ped-slot">${renderPersonCard(p, { isRoot: gIdx === 0, placeholder: roleHint })}</div>`;
        }).join("");
        return `
          <div class="ped-col">
            <div class="ped-col-label">${escapeHTML(genLabels[gIdx] || `Generation ${gIdx + 1}`)}</div>
            ${cards}
          </div>
        `;
      }).join("");

      return `
        <div class="fc-header-bar">
          <div>
            <h2 class="fc-title">Ancestors of ${escapeHTML(me.name)}</h2>
            <p class="fc-sub">Click any ancestor's "Focus chart here" button to trace their lineage further back.</p>
          </div>
          <div class="fc-depth-ctrl">
            <label for="pedDepth">Generations:</label>
            <select id="pedDepth" class="fc-select" style="min-width:auto;">
              <option value="3" ${pedGenerations === 3 ? "selected" : ""}>3 Generations</option>
              <option value="4" ${pedGenerations === 4 ? "selected" : ""}>4 Generations</option>
              <option value="5" ${pedGenerations === 5 ? "selected" : ""}>5 Generations</option>
              <option value="6" ${pedGenerations === 6 ? "selected" : ""}>6 Generations</option>
            </select>
          </div>
        </div>
        <div class="ped-scroll">
          <div class="ped-grid">${colsHTML}</div>
        </div>
      `;
    }

    function renderDescendantNode(p, visited, depth) {
      if (!p || visited.has(p.key)) return "";
      const nextVisited = new Set(visited);
      nextVisited.add(p.key);

      const spouses = (p.spouseRaw || "")
        .split(",")
        .map(s => cleanNoteName(s))
        .filter(s => s.name)
        .map(s => {
          const spObj = peopleMap[s.name.toLowerCase()];
          const label = spObj ? personNameHTML(spObj) : escapeHTML(s.name);
          const note = s.note ? ` ${escapeHTML(s.note)}` : "";
          return `<span class="spouse-tag">m. ${label}${note}</span>`;
        }).join(" ");

      const hasKids = p.children && p.children.length > 0;
      const toggleBtn = hasKids
        ? `<button type="button" class="toggle-btn" data-toggle="true" aria-expanded="true">−</button>`
        : "";

      const kidsHTML = hasKids
        ? `<ul>${p.children.map(c => renderDescendantNode(c, nextVisited, depth + 1)).join("")}</ul>`
        : "";

      return `
        <li>
          <div class="desc-node-row">
            ${toggleBtn}
            ${renderPersonCard(p, { isRoot: depth === 0 })}
            ${spouses}
          </div>
          ${kidsHTML}
        </li>
      `;
    }

    function renderDescendants(me) {
      const treeHTML = renderDescendantNode(me, new Set(), 0);
      return `
        <div class="fc-header-bar">
          <div>
            <h2 class="fc-title">Descendants of ${escapeHTML(me.name)}</h2>
            <p class="fc-sub">Listed chronologically by birth year. Use − / + to collapse or expand branches.</p>
          </div>
        </div>
        <div class="desc-tree">
          <ul>${treeHTML}</ul>
        </div>
      `;
    }

    function getAncestorsWithDist(startPerson) {
      const anc = new Map();
      const queue = [{ key: startPerson.key, dist: 0 }];
      while (queue.length > 0) {
        const { key, dist } = queue.shift();
        if (anc.has(key)) continue;
        anc.set(key, dist);
        const curr = peopleMap[key];
        if (!curr) continue;
        if (curr.momKey && peopleMap[curr.momKey]) queue.push({ key: curr.momKey, dist: dist + 1 });
        if (curr.dadKey && peopleMap[curr.dadKey]) queue.push({ key: curr.dadKey, dist: dist + 1 });
      }
      return anc;
    }

    function ordinal(n) {
      if (n === 1) return "1st";
      if (n === 2) return "2nd";
      if (n === 3) return "3rd";
      return `${n}th`;
    }

    function greatPrefix(count) {
      if (count <= 0) return "";
      if (count === 1) return "Great-";
      return `${count}x Great-`;
    }

    function classifyBloodRelation(up, down) {
      if (up === 0 && down === 0) return null;
      if (down === 0) {
        if (up === 1) return { order: 1, label: "Parents" };
        if (up === 2) return { order: 2, label: "Grandparents" };
        return { order: 3, label: `${greatPrefix(up - 2)}Grandparents` };
      }
      if (up === 0) {
        if (down === 1) return { order: 10, label: "Children" };
        if (down === 2) return { order: 11, label: "Grandchildren" };
        return { order: 12, label: `${greatPrefix(down - 2)}Grandchildren` };
      }
      if (up === 1 && down === 1) {
        return { order: 4, label: "Siblings" };
      }
      if (up === 1 && down >= 2) {
        if (down === 2) return { order: 13, label: "Nieces & Nephews" };
        return { order: 14, label: `${greatPrefix(down - 2)}Nieces & Nephews` };
      }
      if (down === 1 && up >= 2) {
        if (up === 2) return { order: 5, label: "Aunts & Uncles" };
        return { order: 6, label: `${greatPrefix(up - 2)}Aunts & Uncles` };
      }
      const degree = Math.min(up, down) - 1;
      const removed = Math.abs(up - down);
      const base = `${ordinal(degree)} Cousins`;
      const remText = removed === 0 ? "" : (removed === 1 ? " Once Removed" : (removed === 2 ? " Twice Removed" : ` ${removed}x Removed`));
      return {
        order: 20 + degree * 5 + removed,
        label: `${base}${remText}`
      };
    }

    function renderKinship(me) {
      const myAnc = getAncestorsWithDist(me);
      const groups = {};

      function addToGroup(order, label, person, note) {
        if (!groups[label]) groups[label] = { order, label, members: [] };
        groups[label].members.push({ person, note });
      }

      if (me.spouseRaw) {
        me.spouseRaw.split(",").forEach(s => {
          const parsed = cleanNoteName(s);
          if (!parsed.name) return;
          const sp = peopleMap[parsed.name.toLowerCase()] || { name: parsed.name, key: "", url: "", birth: "", death: "" };
          addToGroup(0, "Spouse", sp, parsed.note);
        });
      }

      peopleList.forEach(other => {
        if (other.key === me.key) return;
        const otherAnc = getAncestorsWithDist(other);
        let bestPair = null;
        let bestScore = 9999;

        myAnc.forEach((up, ancKey) => {
          if (otherAnc.has(ancKey)) {
            const down = otherAnc.get(ancKey);
            const score = up + down;
            if (score < bestScore) {
              bestScore = score;
              bestPair = { up, down };
            }
          }
        });

        if (bestPair) {
          const rel = classifyBloodRelation(bestPair.up, bestPair.down);
          if (rel) {
            addToGroup(rel.order, rel.label, other, "");
          }
        }
      });

      const sortedGroups = Object.values(groups).sort((a, b) => a.order - b.order);

      if (sortedGroups.length === 0) {
        return `<p class="status-note">No connected relatives found in the Who sheet for ${escapeHTML(me.name)} yet. Make sure Mom and Dad columns match exact Names.</p>`;
      }

      const boxesHTML = sortedGroups.map(g => {
        g.members.sort((a, b) => byBirthThenName(a.person, b.person));
        const items = g.members.map(m => {
          const yr = yearSpan(m.person);
          const meta = [yr, m.note].filter(Boolean).join(" ");
          return `<li>${personNameHTML(m.person)}${meta ? ` <span class="kin-meta">(${escapeHTML(meta)})</span>` : ""}</li>`;
        }).join("");

        return `
          <div class="kin-box">
            <h3 class="kin-box-title">
              <span>${escapeHTML(g.label)}</span>
              <span class="kin-count">${g.members.length}</span>
            </h3>
            <ul class="kin-list">${items}</ul>
          </div>
        `;
      }).join("");

      return `
        <div class="fc-header-bar">
          <div>
            <h2 class="fc-title">Relatives &amp; Kinship Map for ${escapeHTML(me.name)}</h2>
            <p class="fc-sub">Automatically calculated from shared parents and ancestors in your Who sheet.</p>
          </div>
        </div>
        <div class="kin-grid">${boxesHTML}</div>
      `;
    }

    function buildOptionsHTML(filterText) {
      const q = (filterText || "").trim().toLowerCase();
      const matches = peopleList.filter(p => !q || p.name.toLowerCase().includes(q));
      if (matches.length === 0) {
        return {
          count: 0,
          singleKey: "",
          html: `<option value="">No matching names</option>`
        };
      }
      const html = matches.map(p => {
        const yr = getYear(p.birth);
        const label = yr ? `${p.name} (b. ${yr})` : p.name;
        return `<option value="${escapeHTML(p.key)}" ${p.key === selectedKey ? "selected" : ""}>${escapeHTML(label)}</option>`;
      }).join("");
      return {
        count: matches.length,
        singleKey: matches.length === 1 ? matches[0].key : "",
        html
      };
    }

    function renderChartBody() {
      const me = peopleMap[selectedKey] || peopleList[0];
      if (!me) return;

      const profileWrap = root.querySelector("#fcProfileWrap");
      if (profileWrap) {
        profileWrap.innerHTML = me.url
          ? `<a class="fc-profile-link" href="${escapeHTML(me.url)}" target="_blank" rel="noopener noreferrer">Open ${escapeHTML(me.name)}'s Profile Page &rarr;</a>`
          : "";
      }

      const bodyWrap = root.querySelector("#fcBodyWrap");
      if (!bodyWrap) return;

      if (activeTab === "ancestors") bodyWrap.innerHTML = renderAncestors(me);
      else if (activeTab === "descendants") bodyWrap.innerHTML = renderDescendants(me);
      else bodyWrap.innerHTML = renderKinship(me);

      bodyWrap.querySelectorAll("[data-focus]").forEach(btn => {
        btn.addEventListener("click", () => {
          selectedKey = btn.getAttribute("data-focus");
          renderShell();
        });
      });

      const depthEl = bodyWrap.querySelector("#pedDepth");
      if (depthEl) {
        depthEl.addEventListener("change", e => {
          pedGenerations = Number(e.target.value);
          renderChartBody();
        });
      }

      bodyWrap.querySelectorAll("[data-toggle]").forEach(btn => {
        btn.addEventListener("click", () => {
          const li = btn.closest("li");
          const childUl = li ? li.querySelector(":scope > ul") : null;
          if (!childUl) return;
          const isHidden = childUl.style.display === "none";
          childUl.style.display = isHidden ? "" : "none";
          btn.textContent = isHidden ? "−" : "+";
        });
      });
    }

    function renderShell() {
      const me = peopleMap[selectedKey] || peopleList[0];
      if (!me) {
        root.innerHTML = `<p class="status-note">No people found in the Who sheet.</p>`;
        return;
      }

      const opts = buildOptionsHTML("");

      root.innerHTML = `
        <div class="fc-controls">
          <label for="fcSearch">Person:</label>
          <input id="fcSearch" class="fc-search" type="text" placeholder="Type to filter list..." value="" />
          <select id="fcSelect" class="fc-select">${opts.html}</select>
          <span id="fcMatchCount" class="fc-match-count"></span>
          <span id="fcProfileWrap" style="margin-left:auto;"></span>
        </div>
        <div class="fc-tabs">
          <button type="button" class="fc-tab ${activeTab === "ancestors" ? "active" : ""}" data-tab="ancestors">Ancestors (Pedigree)</button>
          <button type="button" class="fc-tab ${activeTab === "descendants" ? "active" : ""}" data-tab="descendants">Descendants</button>
          <button type="button" class="fc-tab ${activeTab === "kinship" ? "active" : ""}" data-tab="kinship">All Relatives (Kinship Map)</button>
        </div>
        <div id="fcBodyWrap"></div>
      `;

      const searchInput = root.querySelector("#fcSearch");
      const selectEl = root.querySelector("#fcSelect");
      const countEl = root.querySelector("#fcMatchCount");

      searchInput.addEventListener("input", () => {
        const q = searchInput.value;
        const res = buildOptionsHTML(q);
        selectEl.innerHTML = res.html;
        if (q.trim() === "") {
          countEl.textContent = "";
          selectEl.value = selectedKey;
        } else if (res.count === 0) {
          countEl.textContent = "0 matches";
        } else if (res.count === 1) {
          countEl.textContent = "1 match";
          selectedKey = res.singleKey;
          selectEl.value = selectedKey;
          renderChartBody();
        } else {
          countEl.textContent = `${res.count} matches`;
          if (selectEl.value) {
            selectedKey = selectEl.value;
            renderChartBody();
          }
        }
      });

      selectEl.addEventListener("change", () => {
        if (selectEl.value) {
          selectedKey = selectEl.value;
          renderChartBody();
        }
      });

      root.querySelectorAll(".fc-tab").forEach(btn => {
        btn.addEventListener("click", () => {
          activeTab = btn.getAttribute("data-tab");
          root.querySelectorAll(".fc-tab").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          renderChartBody();
        });
      });

      renderChartBody();
    }

    renderShell();

    // Ask bridge for any person selected from a profile page
    window.addEventListener("message", function (e) {
      if (e.data && e.data.type === "BRIDGE_READY") {
        try {
          bridgeFrame.contentWindow.postMessage({ type: "GET_PERSON" }, "*");
        } catch (err) {}
      } else if (e.data && e.data.type === "PERSON_RESULT" && e.data.name) {
        const key = String(e.data.name).trim().toLowerCase();
        if (peopleMap[key] && key !== selectedKey) {
          selectedKey = key;
          renderShell();
        }
      }
    });
    try {
      if (bridgeFrame.contentWindow) {
        bridgeFrame.contentWindow.postMessage({ type: "GET_PERSON" }, "*");
      }
    } catch (err) {}
  };

  const base = "https://docs." + "google.com" + "/spreadsheets/d/";
  const tail = `/gviz/tq?sheet=${encodeURIComponent(WHO_TAB)}&tqx=out:json;responseHandler:handleFamilyChartsData&headers=1`;
  const script = document.createElement("script");
  script.src = base + SHEET_ID + tail;
  script.onerror = () => {
    root.innerHTML = `<p class="status-note">Could not load family data right now.</p>`;
  };
  document.head.appendChild(script);
})();
