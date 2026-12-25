(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const CHARTS_PAGE_URL = "https://sites." + "google.com" + "/view/book-of-who2/who--index/family-charts";
  const RELATED_PAGE_URL = "https://sites." + "google.com" + "/view/book-of-who2/who--index/how-are-we-related";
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
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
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
    const relatedUrl = `${RELATED_PAGE_URL}?person=${encodeURIComponent(me.name)}`;
    const btnHTML = `
      <div class="chart-link-wrap">
        <a id="openChartsBtn" class="chart-btn" href="${escapeHTML(chartUrl)}" target="_blank" rel="noopener noreferrer">View Family Charts &rarr;</a>
        <a id="openRelatedBtn" class="chart-btn" href="${escapeHTML(relatedUrl)}" target="_blank" rel="noopener noreferrer">How Are We Related? &rarr;</a>
      </div>`;

    container.innerHTML = `${topHTML}<p class="heading">Family Connections</p>${listHTML}${btnHTML}`;

    const chartBtn = container.querySelector("#openChartsBtn");
    if (chartBtn) {
      chartBtn.addEventListener("mouseenter", () => sendToBridge(me.name));
      chartBtn.addEventListener("click", () => sendToBridge(me.name));
    }

    const relatedBtn = container.querySelector("#openRelatedBtn");
    if (relatedBtn) {
      relatedBtn.addEventListener("mouseenter", () => sendToBridge(me.name));
      relatedBtn.addEventListener("click", () => sendToBridge(me.name));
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
