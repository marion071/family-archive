(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const WHEN_TAB = "WHEN";
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const FULL_MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  let whoRows = null;
  let whenRows = null;
  let whoCols = null;
  let whenCols = null;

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

  // Extract { month (1-12), day (1-31), year (number or null) } from various date formats
  function parseMonthDayYear(raw) {
    const s = String(raw || "").trim();
    if (!s) return null;

    // YYYY-MM-DD or YYYY/MM/DD
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
    }

    // YYYY-MON-DD (e.g., 1897-FEB-12)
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

    // MM/DD or MM-DD (living person without year)
    m = s.match(/^(\d{1,2})[-/](\d{1,2})$/);
    if (m) {
      return { year: null, month: Number(m[1]), day: Number(m[2]) };
    }

    // Text dates like "February 12, 1897", "Feb 12 1897", or "February 12"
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
    const link = item.url
      ? `<a href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.title)}</a>`
      : `<strong>${escapeHTML(item.title)}</strong>`;

    const badge = showDateBadge
      ? `<span class="otd-date-tag">${escapeHTML(FULL_MONTHS[item.month - 1].slice(0, 3))} ${item.day}</span> `
      : "";

    const yearNote = item.year ? ` (${item.year}${item.suffix ? " — " + item.suffix : ""})` : "";
    return `<li>${badge}<span class="otd-icon">${item.icon}</span> ${link}${escapeHTML(yearNote)}</li>`;
  }

  function renderAll() {
    if (!whoRows || !whenRows) return;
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

    // 1. Parse WHO tab (birthdays & passing anniversaries)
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

      const bParsed = parseMonthDayYear(getCell(r, iBirth));
      if (bParsed && bParsed.month && bParsed.day) {
        const yrs = bParsed.year ? (tYear - bParsed.year) : null;
        const suffix = (yrs && yrs > 0)
          ? (status === "living" ? `turning ${yrs}` : `born ${yrs} yrs ago`)
          : "Birthday";
        milestones.push({
          type: "birth",
          icon: "🎂",
          title: `${name}'s Birthday`,
          url,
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
          type: "death",
          icon: "🕯️",
          title: `Remembering ${name}`,
          url,
          month: dParsed.month,
          day: dParsed.day,
          year: dParsed.year,
          suffix
        });
      }
    });

    // 2. Parse WHEN tab (historical family events)
    const eIdx = names => whenCols.findIndex(h => names.includes(h.toLowerCase()));
    const iDate = eIdx(["date"]);
    const iTitle = eIdx(["page_title", "event", "title"]);
    const iEventUrl = eIdx(["event_url", "url"]);

    whenRows.forEach(r => {
      const title = getCell(r, iTitle);
      if (!title || title.toLowerCase() === "page_title") return;
      const eParsed = parseMonthDayYear(getCell(r, iDate));
      if (eParsed && eParsed.month && eParsed.day) {
        const yrs = eParsed.year ? (tYear - eParsed.year) : null;
        const suffix = (yrs && yrs > 0) ? `${yrs} yrs ago` : "";
        milestones.push({
          type: "event",
          icon: "📅",
          title,
          url: getCell(r, iEventUrl),
          month: eParsed.month,
          day: eParsed.day,
          year: eParsed.year,
          suffix
        });
      }
    });

    // Filter for exact match on today's Month + Day
    const todayHits = milestones
      .filter(m => m.month === tMonth && m.day === tDay)
      .sort((a, b) => (a.year || 9999) - (b.year || 9999));

    if (todayHits.length > 0) {
      if (headingEl) headingEl.textContent = `On This Day — ${todayLabel}`;
      if (subEl) subEl.textContent = "Family birthdays, milestones, and memories from this date:";
      out.innerHTML = `<ul class="otd-list">${todayHits.map(m => formatItemHTML(m, false)).join("")}</ul>`;
      return;
    }

    // Fallback: Next 5 upcoming milestones if nothing falls on today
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

  window.handleOtdWho = function (res) {
    whoCols = (res && res.table && res.table.cols) ? res.table.cols.map(c => (c.label || "").trim()) : [];
    whoRows = (res && res.table && res.table.rows) ? res.table.rows : [];
    renderAll();
  };

  window.handleOtdWhen = function (res) {
    whenCols = (res && res.table && res.table.cols) ? res.table.cols.map(c => (c.label || "").trim()) : [];
    whenRows = (res && res.table && res.table.rows) ? res.table.rows : [];
    renderAll();
  };

  function init() {
    const base = "https://docs." + "google.com" + "/spreadsheets/d/" + SHEET_ID;

    const sWho = document.createElement("script");
    sWho.src = `${base}/gviz/tq?sheet=${encodeURIComponent(WHO_TAB)}&tqx=out:json;responseHandler:handleOtdWho&headers=1`;
    document.body.appendChild(sWho);

    const sWhen = document.createElement("script");
    sWhen.src = `${base}/gviz/tq?sheet=${encodeURIComponent(WHEN_TAB)}&tqx=out:json;responseHandler:handleOtdWhen&headers=1`;
    document.body.appendChild(sWhen);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
