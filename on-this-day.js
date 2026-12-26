(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const WHEN_TAB = "WHEN";
  const MARRIAGES_TAB = "Marriages";

  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const FULL_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const STYLES = `
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body {
      margin: 0;
      padding: 4px 2px;
      background: transparent;
      color: #000000;
    }
    .otd-box {
      max-width: 780px;
      margin: 0 auto;
      padding: 18px;
      border: 1px solid #d6cfc2;
      border-radius: 10px;
      background: #faf8f5;
    }
    .otd-title {
      margin: 0 0 4px 0;
      font-size: 20px;
      font-weight: 700;
      color: #000000;
    }
    .otd-sub {
      margin: 0 0 14px 0;
      font-size: 14px;
      color: #444444;
    }
    ul.otd-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    ul.otd-list li {
      padding: 8px 10px;
      margin-bottom: 6px;
      border-radius: 6px;
      background: #ffffff;
      border: 1px solid #e0d8cb;
      font-size: 15px;
      line-height: 1.4;
    }
    ul.otd-list li a {
      color: #000000;
      font-weight: 700;
      text-decoration: underline;
    }
    .otd-date-tag {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 6px;
      margin-right: 6px;
      border-radius: 4px;
      background: #efeae1;
      color: #333333;
    }
    .otd-icon {
      margin-right: 4px;
    }
    .otd-empty {
      margin: 0;
      font-size: 14px;
      color: #444444;
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  root.className = "otd-box";
  root.innerHTML = `
    <p class="otd-title" id="otd-heading">On This Day in Family History</p>
    <p class="otd-sub" id="otd-sub">Checking family milestones...</p>
    <div id="otd-output"></div>
  `;
  document.body.appendChild(root);

  let whoRes = null;
  let whenRes = null;
  let marriagesRes = null;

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

  function parseMonthDayYear(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;

    // YYYY-MM-DD or YYYY/MM/DD
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
    }

    // YYYY-MON-DD (e.g., 1924-JUN-14)
    m = s.match(/^(\d{4})-([A-Za-z]{3})-(\d{1,2})$/);
    if (m) {
      const monIdx = MONTHS.indexOf(m[2].toUpperCase());
      if (monIdx > -1) return { year: Number(m[1]), month: monIdx + 1, day: Number(m[3]) };
    }

    // MM/DD/YYYY or MM-DD-YYYY
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (m) {
      return { year: Number(m[3]), month: Number(m[1]), day: Number(m[2]) };
    }

    // MM/DD or MM-DD
    m = s.match(/^(\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return { year: null, month: Number(m[1]), day: Number(m[2]) };
    }

    // Text dates like "June 14, 1924" or "June 14"
    const monthNames = [
      ["january", 1], ["jan", 1], ["february", 2], ["feb", 2],
      ["march", 3], ["mar", 3], ["april", 4], ["apr", 4],
      ["may", 5], ["june", 6], ["jun", 6], ["july", 7], ["jul", 7],
      ["august", 8], ["aug", 8], ["september", 9], ["sep", 9], ["sept", 9],
      ["october", 10], ["oct", 10], ["november", 11], ["nov", 11],
      ["december", 12], ["dec", 12]
    ];
    const lower = s.toLowerCase();
    for (const [label, monNum] of monthNames) {
      const rx = new RegExp(`\\b${label}\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(\\d{4}))?\\b`, "i");
      const hit = lower.match(rx);
      if (hit) {
        return {
          month: monNum,
          day: Number(hit[1]),
          year: hit[2] ? Number(hit[2]) : null
        };
      }
    }

    return null;
  }

  function daysUntil(targetMonth, targetDay, today) {
    const currentYear = today.getFullYear();
    const todayMidnight = new Date(currentYear, today.getMonth(), today.getDate());
    let candidate = new Date(currentYear, targetMonth - 1, targetDay);
    if (candidate < todayMidnight) {
      candidate = new Date(currentYear + 1, targetMonth - 1, targetDay);
    }
    return Math.round((candidate - todayMidnight) / 86400000);
  }

  function formatItemHTML(item, showDateBadge) {
    const badge = showDateBadge
      ? `<span class="otd-date-tag">${escapeHTML(MONTHS[item.month - 1])} ${String(item.day).padStart(2, "0")}</span> `
      : "";

    const yearNote = item.year ? ` (${item.year}${item.suffix ? " — " + item.suffix : ""})` : "";
    return `<li>${badge}<span class="otd-icon">${item.icon}</span> ${item.labelHTML}${escapeHTML(yearNote)}</li>`;
  }

  function renderAll() {
    if (!whoRes || !whenRes || !marriagesRes) return;
    const out = document.getElementById("otd-output");
    const headingEl = document.getElementById("otd-heading");
    const subEl = document.getElementById("otd-sub");
    if (!out) return;

    const today = new Date();
    const tMonth = today.getMonth() + 1;
    const tDay = today.getDate();
    const tYear = today.getFullYear();
    const todayLabel = `${FULL_MONTHS[tMonth - 1]} ${tDay}`;

    const milestones = [];
    const peopleMap = {};

    // 1. Parse WHO tab
    const whoCols = (whoRes.table && whoRes.table.cols ? whoRes.table.cols : []).map(c => (c.label || "").trim());
    const whoRows = (whoRes.table && whoRes.table.rows) ? whoRes.table.rows : [];
    const wIdx = names => whoCols.findIndex(h => names.includes(h.toLowerCase()));
    const iName = wIdx(["name"]);
    const iWhoUrl = wIdx(["who_url", "url"]);
    const iStatus = wIdx(["status"]);
    const iBirth = wIdx(["birth_date", "birth date", "birth_year", "birth year", "birth", "dob"]);
    const iDeath = wIdx(["death_date", "death date", "death_year", "death year", "death", "dod"]);

    whoRows.forEach(r => {
      const name = getCell(r, iName);
      if (!name || name.toLowerCase() === "name") return;
      const url = getCell(r, iWhoUrl);
      const status = getCell(r, iStatus).toLowerCase();

      peopleMap[name.toLowerCase()] = { name, url, status };

      const personLink = url
        ? `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>`
        : `<strong>${escapeHTML(name)}</strong>`;

      const bParsed = parseMonthDayYear(getCell(r, iBirth));
      if (bParsed && bParsed.month && bParsed.day) {
        const yrs = bParsed.year ? (tYear - bParsed.year) : null;
        const suffix = (yrs && yrs > 0)
          ? (status === "living" ? `turning ${yrs}` : `born ${yrs} yrs ago`)
          : "Birthday";
        milestones.push({
          icon: "🎂",
          labelHTML: `${personLink}'s Birthday`,
          month: bParsed.month,
          day: bParsed.day,
          year: bParsed.year,
          suffix
        });
      }

      const dParsed = parseMonthDayYear(getCell(r, iDeath));
      if (dParsed && dParsed.month && dParsed.day) {
        const yrs = dParsed.year ? (tYear - dParsed.year) : null;
        const suffix = (yrs && yrs > 0) ? `${yrs} yrs ago` : "In Memoriam";
        milestones.push({
          icon: "🕯️",
          labelHTML: `Remembering ${personLink}`,
          month: dParsed.month,
          day: dParsed.day,
          year: dParsed.year,
          suffix
        });
      }
    });

    // 2. Parse WHEN tab
    const eventUrlMap = {};
    const whenCols = (whenRes.table && whenRes.table.cols ? whenRes.table.cols : []).map(c => (c.label || "").trim());
    const whenRows = (whenRes.table && whenRes.table.rows) ? whenRes.table.rows : [];
    const eIdx = names => whenCols.findIndex(h => names.includes(h.toLowerCase()));
    const iDate = eIdx(["date"]);
    const iTitle = eIdx(["page_title", "event", "title"]);
    const iEventUrl = eIdx(["event_url", "url"]);

    whenRows.forEach(r => {
      const title = getCell(r, iTitle);
      if (!title || title.toLowerCase() === "page_title") return;
      const evUrl = getCell(r, iEventUrl);
      if (evUrl) eventUrlMap[title.toLowerCase()] = evUrl;

      const eParsed = parseMonthDayYear(getCell(r, iDate));
      if (eParsed && eParsed.month && eParsed.day) {
        const yrs = eParsed.year ? (tYear - eParsed.year) : null;
        const suffix = (yrs && yrs > 0) ? `${yrs} yrs ago` : "";
        const evLink = evUrl
          ? `<a href="${escapeHTML(evUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(title)}</a>`
          : `<strong>${escapeHTML(title)}</strong>`;
        milestones.push({
          icon: "📅",
          labelHTML: evLink,
          month: eParsed.month,
          day: eParsed.day,
          year: eParsed.year,
          suffix
        });
      }
    });

    // 3. Parse MARRIAGES tab (Person_1, Person_2, Marriage_date, Event_title)
    if (marriagesRes.status !== "error" && marriagesRes.table) {
      const mCols = (marriagesRes.table.cols || []).map(c => (c.label || "").trim());
      const mRows = marriagesRes.table.rows || [];
      const mIdx = names => mCols.findIndex(h => names.includes(h.toLowerCase()));
      const iP1 = mIdx(["person_1", "person 1"]);
      const iP2 = mIdx(["person_2", "person 2"]);
      const iMDate = mIdx(["marriage_date", "marriage date", "date"]);
      const iMEvent = mIdx(["event_title", "event title"]);

      mRows.forEach(r => {
        const p1Raw = getCell(r, iP1);
        const p2Raw = getCell(r, iP2);
        if (!p1Raw && !p2Raw) return;
        if (p1Raw.toLowerCase() === "person_1") return;

        const mParsed = parseMonthDayYear(getCell(r, iMDate));
        if (!mParsed || !mParsed.month || !mParsed.day) return;

        const p1 = peopleMap[p1Raw.toLowerCase()] || { name: p1Raw, url: "" };
        const p2 = peopleMap[p2Raw.toLowerCase()] || { name: p2Raw, url: "" };
        const p1Link = p1.url
          ? `<a href="${escapeHTML(p1.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(p1.name)}</a>`
          : `<strong>${escapeHTML(p1.name)}</strong>`;
        const p2Link = p2.url
          ? `<a href="${escapeHTML(p2.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(p2.name)}</a>`
          : `<strong>${escapeHTML(p2.name)}</strong>`;

        const evTitle = getCell(r, iMEvent);
        const evUrl = evTitle ? (eventUrlMap[evTitle.toLowerCase()] || "") : "";
        const evExtra = evTitle
          ? (evUrl
            ? ` — <a href="${escapeHTML(evUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(evTitle)}</a>`
            : ` — ${escapeHTML(evTitle)}`)
          : "";

        const yrs = mParsed.year ? (tYear - mParsed.year) : null;
        const suffix = (yrs && yrs > 0) ? `${yrs}${yrs === 1 ? "st" : yrs === 2 ? "nd" : yrs === 3 ? "rd" : "th"} anniversary` : "Wedding Anniversary";

        milestones.push({
          icon: "💍",
          labelHTML: `${p1Link} &amp; ${p2Link} Married${evExtra}`,
          month: mParsed.month,
          day: mParsed.day,
          year: mParsed.year,
          suffix
        });
      });
    }

    // Filter for exact match on today's Month + Day
    const todayHits = milestones
      .filter(m => m.month === tMonth && m.day === tDay)
      .sort((a, b) => (a.year || 9999) - (b.year || 9999));

    if (todayHits.length > 0) {
      if (headingEl) headingEl.textContent = `On This Day — ${todayLabel}`;
      if (subEl) subEl.textContent = "Family birthdays, anniversaries, and milestones from this date:";
      out.innerHTML = `<ul class="otd-list">${todayHits.map(m => formatItemHTML(m, false)).join("")}</ul>`;
      return;
    }

    // Fallback: Next 5 upcoming milestones
    const upcoming = milestones
      .map(m => ({ ...m, diff: daysUntil(m.month, m.day, today) }))
      .sort((a, b) => a.diff - b.diff || (a.year || 9999) - (b.year || 9999))
      .slice(0, 5);

    if (headingEl) headingEl.textContent = `On This Day (${todayLabel}) & Coming Up`;
    if (subEl) subEl.textContent = "No exact matches for today — here are the next milestones on the family calendar:";
    out.innerHTML = upcoming.length > 0
      ? `<ul class="otd-list">${upcoming.map(m => formatItemHTML(m, true)).join("")}</ul>`
      : `<p class="otd-empty">No dated milestones found yet.</p>`;
  }

  window.handleOtdWho = function (res) { whoRes = res; renderAll(); };
  window.handleOtdWhen = function (res) { whenRes = res; renderAll(); };
  window.handleOtdMarriages = function (res) { marriagesRes = res; renderAll(); };

  function init() {
    const base = "https://docs." + "google.com" + "/spreadsheets/d/" + SHEET_ID;

    [
      [WHO_TAB, "handleOtdWho"],
      [WHEN_TAB, "handleOtdWhen"],
      [MARRIAGES_TAB, "handleOtdMarriages"]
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
