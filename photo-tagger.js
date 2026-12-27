(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";

  const STYLES = `
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body {
      margin: 0;
      padding: 8px;
      background: transparent;
      color: #111827;
    }
    .tagger-wrap {
      max-width: 100%;
      margin: 0 auto;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      overflow: hidden;
    }
    .photo-stage {
      position: relative;
      width: 100%;
      line-height: 0;
      background: #0f172a;
      user-select: none;
    }
    .photo-stage img {
      width: 100%;
      height: auto;
      display: block;
    }
    .face-pin {
      position: absolute;
      transform: translate(-50%, -50%);
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(29, 78, 216, 0.72);
      border: 2px solid #ffffff;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.55);
      cursor: pointer;
      padding: 0;
      z-index: 10;
      transition: transform 0.15s ease, background-color 0.15s ease, opacity 0.2s ease;
    }
    .face-pin:hover,
    .face-pin.active {
      transform: translate(-50%, -50%) scale(1.25);
      background: #1d4ed8;
      z-index: 30;
    }
    .pins-hidden .face-pin {
      opacity: 0;
      pointer-events: none;
    }
    .face-label {
      position: absolute;
      left: 50%;
      bottom: 30px;
      transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.94);
      color: #ffffff;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.25;
      padding: 5px 10px;
      border-radius: 6px;
      white-space: nowrap;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.25);
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition: opacity 0.15s ease;
      z-index: 40;
    }
    .face-label.near-top {
      bottom: auto;
      top: 30px;
    }
    .face-label.near-left {
      left: 0;
      transform: translateX(-10%);
    }
    .face-label.near-right {
      left: auto;
      right: 0;
      transform: translateX(10%);
    }
    .face-pin:hover .face-label,
    .face-pin.active .face-label,
    .show-all-names .face-label {
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
    }
    .face-label a {
      color: #93c5fd;
      text-decoration: underline;
    }
    .face-label a:hover {
      color: #dbeafe;
    }
    .tagger-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: #f1f5f9;
      border-top: 1px solid #cbd5e1;
      font-size: 13px;
    }
    .tagger-hint {
      color: #334155;
      font-weight: 500;
    }
    .tagger-btns {
      display: flex;
      gap: 6px;
    }
    .t-btn {
      background: #ffffff;
      border: 1px solid #94a3b8;
      color: #1e293b;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 5px;
      cursor: pointer;
    }
    .t-btn:hover {
      background: #e2e8f0;
    }
    .t-btn.on {
      background: #1d4ed8;
      border-color: #1d4ed8;
      color: #ffffff;
    }
    .status-msg {
      padding: 16px;
      font-size: 14px;
      color: #1e293b;
    }
  `;

  function init() {
    const styleEl = document.createElement("style");
    styleEl.textContent = STYLES;
    document.head.appendChild(styleEl);

    const esc = s => String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

    function normalizeImageUrl(raw) {
      const url = String(raw || "").trim();
      if (!url) return "";
      const m = url.match(/[-\w]{25,}/);
     if (url.includes("google.com") && m) {
  return "https://" + "lh3." + "googleusercontent.com" + "/d/" + m[0] + "=w1600";
}
      return url;
    }

    const rawImg = typeof IMAGE_URL !== "undefined" ? IMAGE_URL : "";
    const imgSrc = normalizeImageUrl(rawImg);
    const tagList = (typeof TAGS !== "undefined" && Array.isArray(TAGS)) ? TAGS : [];

    if (!imgSrc) {
      document.body.innerHTML = `<div class="status-msg">Set IMAGE_URL and TAGS at the top of this embed block.</div>`;
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "tagger-wrap";
    wrap.innerHTML = `
      <div class="photo-stage" id="photoStage">
        <img src="${esc(imgSrc)}" alt="Group Photo">
      </div>
      <div class="tagger-toolbar">
        <span class="tagger-hint">Hover or tap a blue pin to identify (${tagList.length} tagged)</span>
        <div class="tagger-btns">
          <button type="button" class="t-btn" id="btnShowAll">Show All Names</button>
          <button type="button" class="t-btn" id="btnHidePins">Hide Pins</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    const stage = document.getElementById("photoStage");
    const btnShowAll = document.getElementById("btnShowAll");
    const btnHidePins = document.getElementById("btnHidePins");

    let whoMap = {};

    function renderPins() {
      stage.querySelectorAll(".face-pin").forEach(el => el.remove());

      tagList.forEach(tag => {
        const name = String(tag.name || "").trim();
        if (!name) return;
        const x = Number(tag.x) || 50;
        const y = Number(tag.y) || 50;
        const lookupKey = String(tag.who || name).trim().toLowerCase();
        const profileUrl = whoMap[lookupKey] || "";

        const pin = document.createElement("button");
        pin.type = "button";
        pin.className = "face-pin";
        pin.style.left = x + "%";
        pin.style.top = y + "%";
        pin.setAttribute("aria-label", name);

        const posClasses = ["face-label"];
        if (y < 16) posClasses.push("near-top");
        if (x < 18) posClasses.push("near-left");
        if (x > 82) posClasses.push("near-right");

        const labelContent = profileUrl
          ? `<a href="${esc(profileUrl)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`
          : esc(name);

        pin.innerHTML = `<span class="${posClasses.join(" ")}">${labelContent}</span>`;

        pin.addEventListener("click", e => {
          if (e.target.tagName === "A") return;
          e.stopPropagation();
          const wasActive = pin.classList.contains("active");
          stage.querySelectorAll(".face-pin.active").forEach(p => p.classList.remove("active"));
          if (!wasActive) pin.classList.add("active");
        });

        stage.appendChild(pin);
      });
    }

    stage.addEventListener("click", () => {
      stage.querySelectorAll(".face-pin.active").forEach(p => p.classList.remove("active"));
    });

    btnShowAll.addEventListener("click", () => {
      const isOn = stage.classList.toggle("show-all-names");
      btnShowAll.classList.toggle("on", isOn);
      btnShowAll.textContent = isOn ? "Hide All Names" : "Show All Names";
      if (isOn) {
        stage.classList.remove("pins-hidden");
        btnHidePins.classList.remove("on");
        btnHidePins.textContent = "Hide Pins";
      }
    });

    btnHidePins.addEventListener("click", () => {
      const isHidden = stage.classList.toggle("pins-hidden");
      btnHidePins.classList.toggle("on", isHidden);
      btnHidePins.textContent = isHidden ? "Show Pins" : "Hide Pins";
      if (isHidden) {
        stage.classList.remove("show-all-names");
        btnShowAll.classList.remove("on");
        btnShowAll.textContent = "Show All Names";
      }
    });

    renderPins();

 // Pull Who tab links so tagged names automatically link to Book of Who
    window.photoTaggerWhoCb = res => {
      if (res && res.status !== "error" && res.table) {
        const cols = res.table.cols.map(c => (c.label || "").trim().toLowerCase());
        const iN = cols.indexOf("name");
        const iU = cols.indexOf("who_url");
        (res.table.rows || []).forEach(r => {
          const getVal = i => (i < 0 || !r.c || !r.c[i]) ? "" : (r.c[i].f || r.c[i].v || "").toString().trim();
          const n = getVal(iN), u = getVal(iU);
          if (n && u) whoMap[n.toLowerCase()] = u;
        });
        renderPins();
      }
    };

    const s = document.createElement("script");
    s.src = "https://" + "docs." + "google.com" + "/spreadsheets/d/" + SHEET_ID +
      "/gviz/tq?sheet=Who&tqx=out:json;responseHandler:photoTaggerWhoCb&headers=1";
    document.head.appendChild(s);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
