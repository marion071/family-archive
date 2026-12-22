(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const MONTH_ABBR = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const STYLES = `
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body {
      margin: 0;
      padding: 14px;
      background-color: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      color: #000000;
    }
    .widget-banner {
      font-size: 16px;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0 0 14px 0;
      padding-bottom: 8px;
      border-bottom: 2px solid #e5e7eb;
    }
    .current-spotlight {
      background-color: #ffffff;
      border: 1.5px solid #93c5fd;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 20px;
    }
    .heading-row {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 8px 0;
    }
    .heading {
      font-size: 13px;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0;
    }
    .month-block {
      margin-bottom: 18px;
    }
    .month-block > .heading {
      margin-bottom: 8px;
    }
    .month-block:last-child {
      margin-bottom: 0;
    }
    .current-badge {
      display: inline-block;
      background-color: #1d4ed8;
      color: #ffffff;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 2px 7px;
      border-radius: 999px;
    }
    .bday-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      align-items: flex-start;
    }
    .bday-chip {
      display: inline-block;
      background-color: #f3f4f6;
      color: #000000;
      border: 1px solid #e5e7eb;
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      padding: 6px 10px;
      border-radius: 6px;
      line-height: 1.3;
    }
    a.bday-chip {
      background-color: #eff6ff;
      border-color: #93c5fd;
      color: #1d4ed8;
      text-decoration: underline;
    }
    a.bday-chip:hover {
      background-color: #dbeafe;
    }
    .day-tag {
      font-weight: 700;
      margin-right: 6px;
    }
    .year-tag {
      font-weight: 500;
      margin-left: 5px;
      font-size: 13px;
    }
    .status-note {
      font-size: 14px;
      color: #000000;
      margin: 0;
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  root.innerHTML = `<div class="widget-banner">Living Family Birthdays</div><p class="status-note">Loading birthdays...</p>`;
  document.body.appendChild(root);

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

  function parseMonthDay(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;

    const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) {
      const m = Number(iso[2]);
      const d = Number(iso[3]);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return { month: m, day: d, year: iso[1] };
      }
    }

    const yMonD = s.match(/^(\d{4})-([A-Za-z]{3})-(\d{1,2})$/);
    if (yMonD) {
      const mIdx = MONTH_ABBR.indexOf(yMonD[2].toUpperCase());
      const d = Number(yMonD[3]);
      if (mIdx >= 0 && d >= 1 && d <= 31) {
        return { month: mIdx + 1, day: d, year: yMonD[1] };
      }
    }

    const slash = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);
    if (slash) {
      const m = Number(slash[1]);
      const d = Number(slash[2]);
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return { month: m, day: d, year: slash[3] || "" };
      }
    }

    const parsed = new Date(s);
    if (!isNaN(parsed.getTime()) && /[a-zA-Z]/.test(s)) {
      return {
        month: parsed.getMonth() + 1,
        day: parsed.getDate(),
        year: (s.match(/\b(\d{4})\b/) || ["", ""])[1]
      };
    }

    return null;
  }

  function renderChips(entries, mIdx) {
    return entries.map(p => {
      const dayLabel = `${MONTH_ABBR[mIdx]} ${String(p.day).padStart(2, "0")}:`;
      const yearHTML = p.year ? `<span class="year-tag">(b. ${esc(p.year)})</span>` : "";
      const inner = `<span class="day-tag">${esc(dayLabel)}</span>${esc(p.name)}${yearHTML}`;
      return p.url
        ? `<a class="bday-chip" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : `<span class="bday-chip">${inner}</span>`;
    }).join("");
  }

  window.handleFamilyBirthdays = function (response) {
    const banner = `<div class="widget-banner">Living Family Birthdays</div>`;
    if (!response || response.status === "error" || !response.table) {
      root.innerHTML = banner + `<p class="status-note">Could not load family birthdays right now.</p>`;
      return;
    }

    const cols = response.table.cols.map(c => (c.label || "").trim().toLowerCase());
    const idx = names => cols.findIndex(h => names.includes(h));

    const iName = idx(["name"]);
    const iUrl = idx(["who_url", "who url", "url"]);
    const iStatus = idx(["status"]);
    const iBirth = idx(["birth_year", "birth year", "birth_date", "birth date", "birth", "dob"]);

    const byMonth = Array.from({ length: 12 }, () => []);

    (response.table.rows || []).forEach(r => {
      const name = getCell(r, iName);
      if (!name || name.toLowerCase() === "name") return;

      const status = getCell(r, iStatus).toLowerCase();
      if (status !== "living") return;

      const parsed = parseMonthDay(getCell(r, iBirth));
      if (!parsed) return;

      byMonth[parsed.month - 1].push({
        name,
        url: getCell(r, iUrl),
        day: parsed.day,
        year: parsed.year
      });
    });

    byMonth.forEach(entries => {
      entries.sort((a, b) => a.day !== b.day
        ? a.day - b.day
        : a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    });

    const currentMonthIdx = new Date().getMonth();
    const currentEntries = byMonth[currentMonthIdx] || [];
    const currentBody = currentEntries.length
      ? `<div class="bday-list">${renderChips(currentEntries, currentMonthIdx)}</div>`
      : `<p class="status-note">No family birthdays in ${esc(MONTH_NAMES[currentMonthIdx])}.</p>`;

    const spotlightHTML = `
      <div class="current-spotlight">
        <div class="heading-row">
          <p class="heading">${esc(MONTH_NAMES[currentMonthIdx])}</p>
          <span class="current-badge">This Month</span>
        </div>
        ${currentBody}
      </div>
    `;

    const fullCalendarHTML = byMonth.map((entries, mIdx) => {
      if (!entries.length) return "";
      const isCurrent = mIdx === currentMonthIdx;
      const headingHTML = isCurrent
        ? `<div class="heading-row"><p class="heading">${esc(MONTH_NAMES[mIdx])}</p><span class="current-badge">This Month</span></div>`
        : `<p class="heading">${esc(MONTH_NAMES[mIdx])}</p>`;
      return `<div class="month-block">${headingHTML}<div class="bday-list">${renderChips(entries, mIdx)}</div></div>`;
    }).filter(Boolean).join("");

    root.innerHTML = banner + spotlightHTML + (fullCalendarHTML || `<p class="status-note">No living birthdays with month and day found yet.</p>`);
  };

  const base = "https://docs." + "google.com" + "/spreadsheets/d/";
  const tail = `/gviz/tq?sheet=${encodeURIComponent(WHO_TAB)}&tqx=out:json;responseHandler:handleFamilyBirthdays&headers=1`;
  const script = document.createElement("script");
  script.src = base + SHEET_ID + tail;
  script.onerror = () => {
    root.innerHTML = `<div class="widget-banner">Living Family Birthdays</div><p class="status-note">Could not load family birthdays right now.</p>`;
  };
  document.head.appendChild(script);
})();
