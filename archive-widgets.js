(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";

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
    .section-block { margin-bottom: 18px; }
    .section-block:last-child { margin-bottom: 0; }
    .heading {
      font-size: 13px;
      font-weight: 700;
      color: #000000;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin: 0 0 8px 0;
    }
    .heading-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin: 0 0 8px 0;
    }
    .heading-row .heading { margin: 0; }
    .mini-toggle {
      background: #ffffff;
      border: 1px solid #94a3b8;
      color: #1e293b;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
      cursor: pointer;
    }
    .mini-toggle:hover { background: #e2e8f0; }
    .collapse-toggle {
      background: none;
      border: none;
      padding: 0;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      text-align: left;
    }
    .collapse-toggle:hover .heading { text-decoration: underline; }
    .collapse-arrow {
      font-size: 13px;
      color: #1e293b;
      width: 12px;
      display: inline-block;
    }
    .section-block.is-collapsed .section-body,
    .section-block.is-collapsed .mini-toggle {
      display: none;
    }


    
    .chip-list { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
    .chip-wrap { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .item-chip {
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
    
    a.item-chip {
      background-color: #eff6ff;
      border-color: #93c5fd;
      color: #1d4ed8;
      text-decoration: underline;
    }
    a.item-chip:hover { background-color: #dbeafe; }
    .date-tag { font-weight: 500; margin-left: 4px; font-size: 13px; }
    .plain-list {
      margin: 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .plain-list li {
      font-size: 13px;
      font-weight: 400;
      color: #1e293b;
      line-height: 1.35;
    }
    .photo-title { color: #0f172a; }
    .hide-photo-titles .photo-title { display: none; }
    .photo-note { font-weight: 400; font-style: italic; color: #334155; }

 .photo-scope-note {
      font-size: 12px;
      font-style: italic;
      color: #475569;
      margin: 0 0 8px 0;
    }

    
    .status-note { font-size: 14px; color: #000000; margin: 0; }
    .event-nav-bar {
      display: flex;
      justify-content: space-between;
      align-items: stretch;
      gap: 10px;
      margin-top: 18px;
      padding-top: 14px;
      border-top: 2px solid #e5e7eb;
    }
    .event-nav-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background-color: #eff6ff;
      border: 1px solid #93c5fd;
      border-radius: 6px;
      padding: 8px 12px;
      text-decoration: none;
      color: #1d4ed8;
      line-height: 1.3;
    }
    .event-nav-btn:hover { background-color: #dbeafe; }
    .event-nav-btn.prev { text-align: left; }
    .event-nav-btn.next { text-align: right; }
    .event-nav-dir {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #1e3a8a;
      margin-bottom: 3px;
    }
    .event-nav-title {
      font-size: 14px;
      font-weight: 700;
      text-decoration: underline;
    }
    .event-nav-date {
      font-size: 12px;
      font-weight: 500;
      color: #334155;
      margin-top: 2px;
    }
    .event-nav-spacer { flex: 1; }
    @media (max-width: 520px) {
      .event-nav-bar { flex-direction: column; }
      .event-nav-btn.next { text-align: left; }
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = STYLES;
  document.head.appendChild(styleEl);

  const root = document.createElement("div");
  document.body.appendChild(root);

 root.addEventListener("click", e => {
    const collapseBtn = e.target.closest(".collapse-toggle");
    if (collapseBtn) {
      const section = collapseBtn.closest(".section-block");
      const arrow = collapseBtn.querySelector(".collapse-arrow");
      const isCollapsed = section.classList.toggle("is-collapsed");
      collapseBtn.setAttribute("aria-expanded", String(!isCollapsed));
      if (arrow) arrow.textContent = isCollapsed ? "▸" : "▾";
      return;
    }

    const btn = e.target.closest(".mini-toggle");
    if (!btn) return;
    const listEl = btn.closest(".section-block").querySelector(".plain-list");
    if (!listEl) return;
    const isHidden = listEl.classList.toggle("hide-photo-titles");
    btn.textContent = isHidden ? "Show Titles" : "Hide Titles";
  });

  const esc = s => String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const getCell = (r, i) => (i < 0 || !r.c || !r.c[i])
    ? ""
    : (r.c[i].f ? String(r.c[i].f).trim() : (r.c[i].v != null ? String(r.c[i].v).trim() : ""));

  const byAlpha = (a, b) => a.localeCompare(b, undefined, { sensitivity: "base" });
  const splitList = raw => String(raw || "").split(",").map(s => s.trim()).filter(Boolean);

  function normDate(raw, dec) {
    const p = String(raw || "").trim().match(/\d+/g);
    if (p && p.length) return p[0].padStart(4, "0") + "-" + (p[1] || "00").padStart(2, "0") + "-" + (p[2] || "00").padStart(2, "0");
    const m = String(dec || "").match(/\d{4}/);
    return m ? m[0] + "-99-99" : "9999-99-99";
  }

  function loadTab(tab, cb) {
    const s = document.createElement("script");
    s.src = "https://docs." + "google.com" + "/spreadsheets/d/" + SHEET_ID +
      "/gviz/tq?sheet=" + encodeURIComponent(tab) +
      "&tqx=out:json;responseHandler:" + cb + "&headers=1";
    s.onerror = () => {
      root.innerHTML = `<div class="widget-banner">${esc(displayTitle)}</div><p class="status-note">Could not load archive data right now.</p>`;
    };
    document.head.appendChild(s);
  }

  // layout: "stack" (default vertical chips), "wrap" (horizontal wrapped chips), "list" (compact bulleted text with optional title toggle)
  function buildSection(heading, items, emptyText, showDate, layout) {
    if (!items.length && !emptyText && layout !== "list") return "";
    if (!items.length && layout !== "list") {
      return `<div class="section-block"><p class="heading">${esc(heading)}</p><p class="status-note">${esc(emptyText)}</p></div>`;
    }

    if (layout === "list") {
      const hasAnyTitle = items.some(item => item.photoTitle);
      const toggleBtn = hasAnyTitle
        ? `<button type="button" class="mini-toggle">Hide Titles</button>`
        : "";
      const rows = items.map(item => {
        const titleHTML = item.photoTitle ? `<span class="photo-title"> &mdash; ${esc(item.photoTitle)}</span>` : "";
        const noteHTML = item.publicNote ? `<span class="photo-note"> &mdash; ${esc(item.publicNote)}</span>` : "";
        return `<li>${esc(item.title)}${titleHTML}${noteHTML}</li>`;
      }).join("");
      return `<div class="section-block is-collapsed">` +
        `<div class="heading-row">` +
          `<button type="button" class="collapse-toggle" aria-expanded="false">` +
            `<span class="collapse-arrow">▸</span>` +
            `<span class="heading">${esc(heading)}</span>` +
          `</button>` +
          `${toggleBtn}` +
        `</div>` +
        `<div class="section-body">` +
          `<p class="photo-scope-note">Cataloged archive files only; recent photos displayed above may not appear here.</p>` +
          (items.length ? `<ul class="plain-list">${rows}</ul>` : ``) +
        `</div>` +
      `</div>`;
    }


    
  
    const containerClass = layout === "wrap" ? "chip-wrap" : "chip-list";
    const chips = items.map(item => {
      const dateHTML = (showDate && item.labelDate) ? `<span class="date-tag">(${esc(item.labelDate)})</span>` : "";
      const noteHTML = item.publicNote ? `<span class="photo-note"> &mdash; ${esc(item.publicNote)}</span>` : "";
      return item.url
        ? `<a class="item-chip" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}${dateHTML}${noteHTML}</a>`
        : `<span class="item-chip">${esc(item.title)}${dateHTML}${noteHTML}</span>`;
    }).join("");
    return `<div class="section-block"><p class="heading">${esc(heading)}</p><div class="${containerClass}">${chips}</div></div>`;
  }

  function getFinalFolder(dirRaw) {
    const parts = String(dirRaw || "").trim().split(/[\\/]+/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "";
  }

  function parsePhotoRows(res, matchColNames) {
    if (!res || res.status === "error" || !res.table) return [];
    const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
    const idx = names => cols.findIndex(h => names.includes(h));

    const iFile = idx(["filename", "file_name", "file name"]);
    const iDir = idx(["directory", "folder", "path"]);
    const iTitle = idx(["title", "photo_title", "photo title"]);
    const iStatus = idx(["edit_status", "edit status", "status"]);
    const iPubNote = idx(["public_note", "public note"]);
    const iMatch = idx(matchColNames);

    if (iFile < 0 || iMatch < 0) return [];

    return (res.table.rows || [])
      .filter(r => {
        const fn = getCell(r, iFile);
        if (!fn || fn.toLowerCase() === "filename") return false;
        const st = iStatus >= 0 ? getCell(r, iStatus).toLowerCase() : "";
        if (st === "exclude") return false;
        return splitList(getCell(r, iMatch)).map(v => v.toLowerCase()).includes(target);
      })
      .map(r => {
        const fn = getCell(r, iFile);
        const folder = iDir >= 0 ? getFinalFolder(getCell(r, iDir)) : "";
        const label = folder ? `${folder} / ${fn}` : fn;
        const pTitle = iTitle >= 0 ? getCell(r, iTitle) : "";
        const pubNote = iPubNote >= 0 ? getCell(r, iPubNote) : "";
        return { title: label, url: "", photoTitle: pTitle, publicNote: pubNote };
      })
      .sort((a, b) => byAlpha(a.title, b.title));
  }

  const isEvent = typeof EVENT_TITLE !== "undefined";
  const isStory = typeof STORY_TITLE !== "undefined";
  const isPlace = typeof PLACE_NAME !== "undefined";
  const isPerson = typeof PERSON_NAME !== "undefined";
  const isRecipe = typeof RECIPE_NAME !== "undefined";

  const displayTitle = isEvent
    ? EVENT_TITLE.trim()
    : (isStory ? STORY_TITLE.trim() : (isPlace ? PLACE_NAME.trim() : (isPerson ? PERSON_NAME.trim() : (isRecipe ? RECIPE_NAME.trim() : ""))));
  const target = displayTitle.toLowerCase();

  const placeholders = [
    "event title here",
    "story title here",
    "story title",
    "paste place name here",
    "place name here",
    "paste person name here",
    "person name here",
    "paste recipe name here",
    "recipe name here"
  ];

  if (!target || placeholders.includes(target)) {
    root.innerHTML = `<p class="status-note">Set PERSON_NAME, EVENT_TITLE, STORY_TITLE, PLACE_NAME, or RECIPE_NAME on line 1 of this embed box.</p>`;
    return;
  }

  root.innerHTML = `<div class="widget-banner">${esc(displayTitle)}</div><p class="status-note">Loading archive links...</p>`;

  /* =========================================================
     MODE A: BOOK OF RECIPES (RECIPE_NAME)
     ========================================================= */
  if (isRecipe) {
    let personUrlMap = {};
    let photoList = [];
    let recipeTabsDone = 0;
    let recipeHtml = "";

    function renderRecipe() {
      recipeTabsDone++;
      if (recipeTabsDone < 2) return;
      const banner = `<div class="widget-banner">${esc(displayTitle)}</div>`;
      root.innerHTML = banner + recipeHtml + buildSection(`Related Photos (${photoList.length})`, photoList, "", false, "list");
    }

    window.archiveRecipeWho = res => {
      personUrlMap = {};
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const iN = cols.indexOf("name"), iU = cols.indexOf("who_url");
        (res.table.rows || []).forEach(r => {
          const n = getCell(r, iN), u = getCell(r, iU);
          if (n && u) personUrlMap[n.toLowerCase()] = u;
        });
      }
      loadTab("RECIPES", "archiveRecipeSelf");
    };

    window.archiveRecipeSelf = res => {
      if (!res || res.status === "error" || !res.table) {
        recipeHtml = `<p class="status-note">Could not load recipe details right now.</p>`;
        renderRecipe();
        return;
      }

      const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
      const idx = names => cols.findIndex(h => names.includes(h));
      const iName = idx(["recipe_name", "recipe name", "page_title", "title"]);
      const iPeople = idx(["people", "referenced people", "referenced_people"]);

      const row = (res.table.rows || []).find(r => getCell(r, iName).toLowerCase() === target);
      if (!row) {
        recipeHtml = `<p class="status-note">No matching recipe row found yet.</p>`;
        renderRecipe();
        return;
      }

      const people = Array.from(new Set(splitList(getCell(row, iPeople)))).sort(byAlpha)
        .map(p => ({ title: p, url: personUrlMap[p.toLowerCase()] || "" }));

      recipeHtml = buildSection("Associated People", people, "No people listed yet.", false, "wrap");
      renderRecipe();
    };

    window.archiveRecipePhotos = res => {
      photoList = parsePhotoRows(res, ["recipe", "recipes", "recipe_name", "recipe name"]);
      renderRecipe();
    };

    loadTab("Who", "archiveRecipeWho");
    loadTab("Photos", "archiveRecipePhotos");
    return;
  }

  /* =========================================================
     MODE B: BOOK OF WHO (PERSON_NAME)
     ========================================================= */
  if (isPerson) {
    let whenList = [];
    let storyList = [];
    let placeList = [];
    let recipeList = [];
    let photoList = [];
    let placeUrlMap = {};

    const hasPerson = raw => splitList(raw).map(p => p.toLowerCase()).includes(target);

    window.archiveWhoWhen = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iDec = idx(["decade"]), iDate = idx(["date"]), iT = idx(["page_title", "page title", "title"]),
              iU = idx(["event_url", "event url", "story_url", "when_url", "url"]),
              iP = idx(["people", "referenced people", "referenced_people"]);
        whenList = (res.table.rows || [])
          .filter(r => getCell(r, iT) && getCell(r, iT).toLowerCase() !== "page_title" && hasPerson(getCell(r, iP)))
          .map(r => {
            const dec = getCell(r, iDec), dt = getCell(r, iDate);
            return { title: getCell(r, iT), url: getCell(r, iU), labelDate: dt || dec, sortKey: normDate(dt, dec) };
          })
          .sort((a, b) => a.sortKey !== b.sortKey ? a.sortKey.localeCompare(b.sortKey) : byAlpha(a.title, b.title));
      }
      loadTab("Stories", "archiveWhoStories");
    };

    window.archiveWhoStories = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iDec = idx(["decade"]), iDate = idx(["date"]), iT = idx(["story_title", "story title", "page_title", "title"]),
              iU = idx(["story_url", "story url", "stories_url", "url"]),
              iP = idx(["people", "referenced people", "referenced_people"]);
        storyList = (res.table.rows || [])
          .filter(r => getCell(r, iT) && getCell(r, iT).toLowerCase() !== "story_title" && hasPerson(getCell(r, iP)))
          .map(r => {
            const dec = getCell(r, iDec), dt = getCell(r, iDate);
            return { title: getCell(r, iT), url: getCell(r, iU), labelDate: dt || dec, sortKey: normDate(dt, dec) };
          })
          .sort((a, b) => a.sortKey !== b.sortKey ? a.sortKey.localeCompare(b.sortKey) : byAlpha(a.title, b.title));
      }
      loadTab("WHERE", "archiveWhoWhere");
    };

    window.archiveWhoWhere = res => {
      placeUrlMap = {};
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iPl = idx(["place", "places", "location", "name", "page_title", "title"]),
              iU = idx(["place_url", "place url", "where_url", "url"]);
        (res.table.rows || []).forEach(r => {
          const pl = getCell(r, iPl), u = getCell(r, iU);
          if (pl && u) placeUrlMap[pl.toLowerCase()] = u;
        });
      }
      loadTab("Who", "archiveWhoSelf");
    };

    window.archiveWhoSelf = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iName = idx(["name"]), iPl = idx(["places", "place", "where"]);
        const row = (res.table.rows || []).find(r => getCell(r, iName).toLowerCase() === target);
        if (row) {
          placeList = Array.from(new Set(splitList(getCell(row, iPl)))).sort(byAlpha)
            .map(pl => ({ title: pl, url: placeUrlMap[pl.toLowerCase()] || "" }));
        }
      }
      loadTab("RECIPES", "archiveWhoRecipes");
    };

    window.archiveWhoRecipes = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iName = idx(["recipe_name", "recipe name", "page_title", "title"]),
              iUrl = idx(["recipe_url", "recipe url", "url"]),
              iPeople = idx(["people", "referenced people", "referenced_people"]);
        recipeList = (res.table.rows || [])
          .filter(r => getCell(r, iName) && getCell(r, iName).toLowerCase() !== "recipe_name" && hasPerson(getCell(r, iPeople)))
          .map(r => ({ title: getCell(r, iName), url: getCell(r, iUrl) }))
          .sort((a, b) => byAlpha(a.title, b.title));
      }
      loadTab("Photos", "archiveWhoPhotos");
    };

    window.archiveWhoPhotos = res => {
      photoList = parsePhotoRows(res, ["subject", "subjects", "people", "who"]);
      const banner = `<div class="widget-banner">${esc(displayTitle)}</div>`;
      const html = [
        buildSection("Featured in the Book of When", whenList, "", true, "stack"),
        buildSection("Featured in the Book of Stories", storyList, "", true, "stack"),
        buildSection("Related Places", placeList, "", false, "wrap"),
        buildSection("Associated Recipes", recipeList, "", false, "stack"),
        buildSection(`Related Photos (${photoList.length})`, photoList, "", false, "list")
      ].filter(Boolean).join("");
      root.innerHTML = banner + (html || `<p class="status-note">No events, stories, places, recipes, or photos linked yet.</p>`);
    };

    loadTab("When", "archiveWhoWhen");
    return;
  }

  /* =========================================================
     MODE C: BOOK OF WHERE (PLACE_NAME)
     ========================================================= */
  if (isPlace) {
    let placePersonMap = {};
    let directPlacePeople = [];
    let storyPlacePeople = [];
    let eventPlacePeople = [];
    let matchedEvents = [];
    let matchedStories = [];
    let photoList = [];
    let placeTabsDone = 0;

    const hasPlace = raw => splitList(raw).map(p => p.toLowerCase()).includes(target);

    function renderPlace() {
      placeTabsDone++;
      if (placeTabsDone < 4) return;

      const combinedMap = {};
      [...directPlacePeople, ...storyPlacePeople, ...eventPlacePeople].forEach(name => {
        const key = name.toLowerCase();
        if (!combinedMap[key]) {
          const info = placePersonMap[key];
          combinedMap[key] = {
            title: info ? info.name : name,
            url: info ? info.url : ""
          };
        }
      });

      const matchedPeople = Object.values(combinedMap).sort((a, b) => byAlpha(a.title, b.title));

      const banner = `<div class="widget-banner">${esc(displayTitle)}</div>`;
      const html = [
        buildSection("Connected People", matchedPeople, "", false, "wrap"),
        buildSection("Events at This Place", matchedEvents, "", true, "stack"),
        buildSection("Stories Mentioning This Place", matchedStories, "", true, "stack"),
        buildSection(`Related Photos (${photoList.length})`, photoList, "", false, "list")
      ].filter(Boolean).join("");
      root.innerHTML = banner + (html || `<p class="status-note">No people, events, stories, or photos linked to this place yet.</p>`);
    }

    window.archivePlaceWho = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iName = idx(["name"]), iUrl = idx(["who_url", "who url", "url"]), iPlaces = idx(["places", "place", "where"]);
        (res.table.rows || []).forEach(r => {
          const n = getCell(r, iName);
          if (!n || n.toLowerCase() === "name") return;
          const u = getCell(r, iUrl);
          placePersonMap[n.toLowerCase()] = { name: n, url: u };
          if (hasPlace(getCell(r, iPlaces))) {
            directPlacePeople.push(n);
          }
        });
      }
      renderPlace();
    };

    window.archivePlaceWhen = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iDec = idx(["decade"]), iDate = idx(["date"]), iTitle = idx(["page_title", "page title", "title"]),
              iUrl = idx(["event_url", "event url", "when_url", "url"]), iPlaces = idx(["places", "place", "where"]),
              iPeople = idx(["people", "referenced people", "referenced_people"]);
        const rows = (res.table.rows || [])
          .filter(r => getCell(r, iTitle) && getCell(r, iTitle).toLowerCase() !== "page_title" && hasPlace(getCell(r, iPlaces)));

        rows.forEach(r => {
          if (iPeople >= 0) {
            eventPlacePeople.push(...splitList(getCell(r, iPeople)));
          }
        });

        matchedEvents = rows
          .map(r => {
            const dec = getCell(r, iDec), dt = getCell(r, iDate);
            return { title: getCell(r, iTitle), url: getCell(r, iUrl), labelDate: dt || dec, sortKey: normDate(dt, dec) };
          })
          .sort((a, b) => a.sortKey !== b.sortKey ? a.sortKey.localeCompare(b.sortKey) : byAlpha(a.title, b.title));
      }
      renderPlace();
    };

    window.archivePlaceStories = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const idx = names => cols.findIndex(h => names.includes(h));
        const iDec = idx(["decade"]), iDate = idx(["date"]), iTitle = idx(["story_title", "story title", "page_title", "title"]),
              iUrl = idx(["story_url", "story url", "stories_url", "url"]), iPlaces = idx(["places", "place", "where"]),
              iPeople = idx(["people", "referenced people", "referenced_people"]);
        const rows = (res.table.rows || [])
          .filter(r => getCell(r, iTitle) && getCell(r, iTitle).toLowerCase() !== "story_title" && hasPlace(getCell(r, iPlaces)));

        rows.forEach(r => {
          if (iPeople >= 0) {
            storyPlacePeople.push(...splitList(getCell(r, iPeople)));
          }
        });

        matchedStories = rows
          .map(r => {
            const dec = getCell(r, iDec), dt = getCell(r, iDate);
            return { title: getCell(r, iTitle), url: getCell(r, iUrl), labelDate: dt || dec, sortKey: normDate(dt, dec) };
          })
          .sort((a, b) => a.sortKey !== b.sortKey ? a.sortKey.localeCompare(b.sortKey) : byAlpha(a.title, b.title));
      }
      renderPlace();
    };

    window.archivePlacePhotos = res => {
      photoList = parsePhotoRows(res, ["place", "places", "location", "where"]);
      renderPlace();
    };

    loadTab("Who", "archivePlaceWho");
    loadTab("When", "archivePlaceWhen");
    loadTab("Stories", "archivePlaceStories");
    loadTab("Photos", "archivePlacePhotos");
    return;
  }

  /* =========================================================
     MODE D & E: BOOK OF WHEN (EVENT_TITLE) & STORIES (STORY_TITLE)
     ========================================================= */
  let personUrlMap = {}, personInfoMap = {}, placeUrlMap = {}, storyUrlMap = {}, eventMap = {};
  let reverseMatchedStories = [];
  let photoList = [];
  let loaded = 0;

  function parseYear(raw) {
    const m = String(raw || "").match(/(?:^|\D)((?:17|18|19|20)\d{2})(?:\D|$)/);
    return m ? parseInt(m[1], 10) : null;
  }

  function formatApproxAge(personName, eventDateRaw, eventDecadeRaw) {
    const info = personInfoMap[personName.toLowerCase()];
    if (!info || info.birthYear === null) return "";
    const eventYear = parseYear(eventDateRaw) || parseYear(eventDecadeRaw);
    if (eventYear === null) return "";
    if (eventYear < info.birthYear) return "";
    if (info.deathYear !== null && eventYear > info.deathYear) return "";
    const diff = eventYear - info.birthYear;
    return diff === 0 ? " (infant)" : ` (age ~${diff})`;
  }

  function onLookupDone() {
    loaded++;
    if (loaded === 4) {
      loadTab(isEvent ? "When" : "Stories", "archiveRenderTarget");
    }
  }

  window.archiveLookupWho = res => {
    if (res && res.status !== "error" && res.table) {
      const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
      const idx = names => cols.findIndex(h => names.includes(h));
      const iN = idx(["name"]);
      const iU = idx(["who_url", "who url", "url"]);
      const iB = idx(["birth_year", "birth year", "birthyear"]);
      const iD = idx(["death_year", "death year", "deathyear"]);
      (res.table.rows || []).forEach(r => {
        const n = getCell(r, iN);
        if (!n || n.toLowerCase() === "name") return;
        const u = getCell(r, iU);
        if (u) personUrlMap[n.toLowerCase()] = u;
        personInfoMap[n.toLowerCase()] = {
          birthYear: parseYear(getCell(r, iB)),
          deathYear: parseYear(getCell(r, iD))
        };
      });
    }
    onLookupDone();
  };

  window.archiveLookupWhere = res => {
    if (res && res.status !== "error" && res.table) {
      const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
      const iP = cols.findIndex(h => ["place", "places", "location", "name", "page_title", "title"].includes(h));
      const iU = cols.findIndex(h => ["place_url", "where_url", "url"].includes(h));
      (res.table.rows || []).forEach(r => {
        const p = getCell(r, iP), u = getCell(r, iU);
        if (p && u) placeUrlMap[p.toLowerCase()] = u;
      });
    }
    onLookupDone();
  };

  window.archiveLookupThird = res => {
    if (res && res.status !== "error" && res.table) {
      const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
      if (isEvent) {
        const iT = cols.findIndex(h => ["story_title", "story title", "page_title", "title", "story"].includes(h));
        const iU = cols.findIndex(h => ["story_url", "stories_url", "url"].includes(h));
        const iE = cols.findIndex(h => ["events", "when", "referenced_events", "referenced events"].includes(h));
        (res.table.rows || []).forEach(r => {
          const t = getCell(r, iT), u = getCell(r, iU);
          if (t && u) storyUrlMap[t.toLowerCase()] = u;
          if (t && iE >= 0 && splitList(getCell(r, iE)).map(e => e.toLowerCase()).includes(target)) {
            reverseMatchedStories.push(t);
          }
        });
      } else {
        const iDec = cols.indexOf("decade"), iDate = cols.indexOf("date");
        const iT = cols.findIndex(h => ["page_title", "page title", "title"].includes(h));
        const iU = cols.findIndex(h => ["event_url", "event url", "when_url", "url"].includes(h));
        (res.table.rows || []).forEach(r => {
          const t = getCell(r, iT);
          if (t && t.toLowerCase() !== "page_title") {
            const dec = getCell(r, iDec), dt = getCell(r, iDate);
            eventMap[t.toLowerCase()] = { url: getCell(r, iU), labelDate: dt || dec, sortKey: normDate(dt, dec) };
          }
        });
      }
    }
    onLookupDone();
  };

  window.archiveLookupPhotos = res => {
    photoList = parsePhotoRows(
      res,
      isEvent
        ? ["event_title", "event title", "events", "event", "when"]
        : ["story_title", "story title", "stories", "story"]
    );
    onLookupDone();
  };

  window.archiveRenderTarget = res => {
    const banner = `<div class="widget-banner">${esc(displayTitle)}</div>`;
    if (!res || res.status === "error" || !res.table) {
      root.innerHTML = banner + `<p class="status-note">Could not load data right now.</p>`;
      return;
    }

    const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
    const idx = names => cols.findIndex(h => names.includes(h));

    if (isEvent) {
      const iT = idx(["page_title", "page title", "title"]);
      const iU = idx(["event_url", "event url", "when_url", "url"]);
      const iDate = idx(["date"]);
      const iDec = idx(["decade"]);
      const iSort = idx(["sort_order", "sort order"]);
      const iP = idx(["people", "referenced people", "referenced_people"]);
      const iPl = idx(["places", "where", "referenced places", "referenced_places"]);
      const iS = idx(["stories", "referenced stories", "referenced_stories"]);

      const allEventRows = (res.table.rows || [])
        .map((r, sheetIdx) => ({ r, sheetIdx, title: getCell(r, iT) }))
        .filter(item => item.title && item.title.toLowerCase() !== "page_title");

      const sortedEvents = [...allEventRows].sort((a, b) => {
        const rawA = iSort >= 0 ? getCell(a.r, iSort) : "";
        const rawB = iSort >= 0 ? getCell(b.r, iSort) : "";
        const numA = rawA !== "" && !isNaN(parseFloat(rawA)) ? parseFloat(rawA) : null;
        const numB = rawB !== "" && !isNaN(parseFloat(rawB)) ? parseFloat(rawB) : null;
        if (numA !== null && numB !== null) {
          return numA !== numB ? numA - numB : a.sheetIdx - b.sheetIdx;
        }
        if (numA !== null) return -1;
        if (numB !== null) return 1;
        return a.sheetIdx - b.sheetIdx;
      });

      const currentIdx = sortedEvents.findIndex(item => item.title.toLowerCase() === target);
      if (currentIdx === -1) {
        root.innerHTML = banner + `<p class="status-note">No matching event row found yet.</p>`;
        return;
      }

      const row = sortedEvents[currentIdx].r;
      const eventDateRaw = getCell(row, iDate);
      const eventDecadeRaw = getCell(row, iDec);
      const prevItem = currentIdx > 0 ? sortedEvents[currentIdx - 1] : null;
      const nextItem = currentIdx < sortedEvents.length - 1 ? sortedEvents[currentIdx + 1] : null;

      const people = Array.from(new Set(splitList(getCell(row, iP)))).sort(byAlpha)
        .map(p => ({
          title: p + formatApproxAge(p, eventDateRaw, eventDecadeRaw),
          url: personUrlMap[p.toLowerCase()] || ""
        }));
      const places = Array.from(new Set(splitList(getCell(row, iPl)))).sort(byAlpha)
        .map(p => ({ title: p, url: placeUrlMap[p.toLowerCase()] || "" }));
      const directStories = splitList(getCell(row, iS));
      const stories = Array.from(new Set(directStories.length ? directStories : reverseMatchedStories)).sort(byAlpha)
        .map(s => ({ title: s, url: storyUrlMap[s.toLowerCase()] || "" }));

      let navHTML = "";
      if (prevItem || nextItem) {
        const prevUrl = prevItem ? getCell(prevItem.r, iU) : "";
        const nextUrl = nextItem ? getCell(nextItem.r, iU) : "";
        const prevDate = prevItem ? (getCell(prevItem.r, iDate) || getCell(prevItem.r, iDec)) : "";
        const nextDate = nextItem ? (getCell(nextItem.r, iDate) || getCell(nextItem.r, iDec)) : "";

        if ((prevItem && prevUrl) || (nextItem && nextUrl)) {
          navHTML += `<div class="event-nav-bar">`;
          if (prevItem && prevUrl) {
            navHTML += `<a class="event-nav-btn prev" href="${esc(prevUrl)}" target="_blank" rel="noopener noreferrer">` +
              `<span class="event-nav-dir">&larr; Previous Event</span>` +
              `<span class="event-nav-title">${esc(prevItem.title)}</span>` +
              (prevDate ? `<span class="event-nav-date">${esc(prevDate)}</span>` : ``) +
              `</a>`;
          } else {
            navHTML += `<div class="event-nav-spacer"></div>`;
          }

          if (nextItem && nextUrl) {
            navHTML += `<a class="event-nav-btn next" href="${esc(nextUrl)}" target="_blank" rel="noopener noreferrer">` +
              `<span class="event-nav-dir">Next Event &rarr;</span>` +
              `<span class="event-nav-title">${esc(nextItem.title)}</span>` +
              (nextDate ? `<span class="event-nav-date">${esc(nextDate)}</span>` : ``) +
              `</a>`;
          } else {
            navHTML += `<div class="event-nav-spacer"></div>`;
          }
          navHTML += `</div>`;
        }
      }

      root.innerHTML = banner +
        buildSection("People Featured in This Event", people, "No people listed yet.", false, "wrap") +
        buildSection("Places Featured in This Event", places, "No places listed yet.", false, "wrap") +
        buildSection("Stories Referenced in This Event", stories, "No stories listed yet.", false, "wrap") +
        buildSection(`Related Photos (${photoList.length})`, photoList, "", false, "list") +
        navHTML;
    } else {
      const iT = idx(["story_title", "story title", "page_title", "title"]);
      const iP = idx(["people", "referenced people", "referenced_people"]);
      const iE = idx(["events", "event", "when", "referenced events", "referenced_events"]);
      const iPl = idx(["places", "place", "where"]);
      const row = (res.table.rows || []).find(r => getCell(r, iT).toLowerCase() === target);

      if (!row) {
        root.innerHTML = banner + `<p class="status-note">No matching story row found yet.</p>`;
        return;
      }

      const people = Array.from(new Set(splitList(getCell(row, iP)))).sort(byAlpha)
        .map(p => ({ title: p, url: personUrlMap[p.toLowerCase()] || "" }));
      const events = Array.from(new Set(splitList(getCell(row, iE)))).map(ev => {
        const info = eventMap[ev.toLowerCase()] || { url: "", labelDate: "", sortKey: "9999-99-99" };
        return { title: ev, url: info.url, labelDate: info.labelDate, sortKey: info.sortKey };
      }).sort((a, b) => a.sortKey !== b.sortKey ? a.sortKey.localeCompare(b.sortKey) : byAlpha(a.title, b.title));
      const places = Array.from(new Set(splitList(getCell(row, iPl)))).sort(byAlpha)
        .map(p => ({ title: p, url: placeUrlMap[p.toLowerCase()] || "" }));

      const html = [
        buildSection("People Featured in This Story", people, "", false, "wrap"),
        buildSection("Events Featured in This Story", events, "", true, "stack"),
        buildSection("Places Featured in This Story", places, "", false, "wrap"),
        buildSection(`Related Photos (${photoList.length})`, photoList, "", false, "list")
      ].filter(Boolean).join("");

      root.innerHTML = banner + (html || `<p class="status-note">No people, events, places, or photos linked yet.</p>`);
    }
  };

  loadTab("Who", "archiveLookupWho");
  loadTab("WHERE", "archiveLookupWhere");
  loadTab(isEvent ? "Stories" : "When", "archiveLookupThird");
  loadTab("Photos", "archiveLookupPhotos");
})();
