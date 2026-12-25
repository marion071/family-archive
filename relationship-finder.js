(function () {
  const SHEET_ID = "1_IHXOvPBATeyn3RsoAbLDqd0mWnsqSx4dzeewhQC3Cw";
  const WHO_TAB = "Who";
  const CHARTS_PAGE_URL = "https://sites." + "google.com" + "/view/book-of-who2/who--index/family-charts";
  const BRIDGE_URL = "https://" + "marion071.github.io" + "/family-archive/bridge.html";

  let bridgedPersonName = "";
  let applyPrefillCallback = null;

  const bridgeFrame = document.createElement("iframe");
  bridgeFrame.src = BRIDGE_URL;
  bridgeFrame.style.display = "none";
  document.body.appendChild(bridgeFrame);

  function sendToBridge(name) {
    if (!name) return;
    try {
      if (bridgeFrame.contentWindow) {
        bridgeFrame.contentWindow.postMessage({ type: "SET_PERSON", name: name }, "*");
      }
    } catch (e) {}
  }

  window.addEventListener("message", function (e) {
    if (!e.data) return;
    if (e.data.type === "BRIDGE_READY" && bridgeFrame.contentWindow) {
      try {
        bridgeFrame.contentWindow.postMessage({ type: "GET_PERSON" }, "*");
      } catch (err) {}
    } else if ((e.data.type === "PERSON_RESULT" || e.data.type === "SET_PERSON") && e.data.name) {
      bridgedPersonName = String(e.data.name).trim();
      if (applyPrefillCallback) applyPrefillCallback(bridgedPersonName);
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
    if (cell.v === null || cell.v === undefined) return "";
    return String(cell.v).trim();
  }

  function cleanNoteName(raw) {
    const m = String(raw || "").trim().match(/^(.*?)\s*(\([^)]*\))$/);
    return (m ? m[1] : String(raw || "")).trim();
  }

  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function formatRemoved(r) {
    if (r === 0) return "";
    if (r === 1) return ", once removed";
    if (r === 2) return ", twice removed";
    return `, ${r} times removed`;
  }

  function describeBloodRelationship(up, down) {
    if (up === 0 && down === 0) return "Same person";
    if (down === 0) {
      if (up === 1) return "Parent";
      if (up === 2) return "Grandparent";
      if (up === 3) return "Great-Grandparent";
      return `${ordinal(up - 2)} Great-Grandparent`;
    }
    if (up === 0) {
      if (down === 1) return "Child";
      if (down === 2) return "Grandchild";
      if (down === 3) return "Great-Grandchild";
      return `${ordinal(down - 2)} Great-Grandchild`;
    }
    if (up === 1 && down === 1) return "Sibling";
    if (down === 1) {
      if (up === 2) return "Aunt / Uncle";
      if (up === 3) return "Great-Aunt / Great-Uncle";
      return `${ordinal(up - 2)} Great-Aunt / Great-Uncle`;
    }
    if (up === 1) {
      if (down === 2) return "Niece / Nephew";
      if (down === 3) return "Great-Niece / Great-Nephew";
      return `${ordinal(down - 2)} Great-Niece / Great-Nephew`;
    }
    const degree = Math.min(up, down) - 1;
    const removed = Math.abs(up - down);
    return `${ordinal(degree)} Cousin${formatRemoved(removed)}`;
  }

  window.handleRelationshipFinder = function (response) {
    const out = document.getElementById("rf-output");
    const selA = document.getElementById("rf-person-a");
    const selB = document.getElementById("rf-person-b");
    if (!out || !selA || !selB) return;

    if (!response || response.status === "error" || !response.table) {
      out.innerHTML = `<div class="rf-headline">Could not load family data right now.</div>`;
      return;
    }

    const cols = response.table.cols.map(c => (c.label || "").trim().toLowerCase());
    const rows = response.table.rows || [];
    const idx = names => cols.findIndex(h => names.includes(h));

    const iName = idx(["name"]);
    const iMom = idx(["mom", "mother"]);
    const iDad = idx(["dad", "father"]);
    const iSpouse = idx(["spouse", "spouses"]);
    const iUrl = idx(["who_url", "url"]);

    const people = new Map();
    const keyToName = new Map();

    rows.forEach(r => {
      const name = getCell(r, iName);
      if (!name || name.toLowerCase() === "name") return;
      const mom = cleanNoteName(getCell(r, iMom));
      const dad = cleanNoteName(getCell(r, iDad));
      const rawSpouse = getCell(r, iSpouse);
      const spouses = rawSpouse
        ? rawSpouse.split(",").map(s => cleanNoteName(s)).filter(Boolean)
        : [];
      const url = getCell(r, iUrl);

      people.set(name, { name, mom, dad, spouses, url });
      keyToName.set(name.toLowerCase(), name);
    });

    function resolveName(raw) {
      if (!raw) return "";
      return keyToName.get(raw.trim().toLowerCase()) || raw.trim();
    }

    people.forEach(p => {
      const parents = [];
      if (p.mom) parents.push(resolveName(p.mom));
      if (p.dad) parents.push(resolveName(p.dad));
      p.parents = parents;
      p.spouses = p.spouses.map(resolveName);
    });

    function getAncestors(startName) {
      const visited = new Map();
      const queue = [{ name: startName, steps: 0, path: [startName] }];
      visited.set(startName, { steps: 0, path: [startName] });

      while (queue.length) {
        const curr = queue.shift();
        const p = people.get(curr.name);
        if (!p) continue;
        for (const par of p.parents) {
          if (!visited.has(par)) {
            const nextPath = [...curr.path, par];
            visited.set(par, { steps: curr.steps + 1, path: nextPath });
            queue.push({ name: par, steps: curr.steps + 1, path: nextPath });
          }
        }
      }
      return visited;
    }

    function findBloodConnection(nameA, nameB) {
      const ancA = getAncestors(nameA);
      const ancB = getAncestors(nameB);
      let best = null;

      for (const [anc, infoA] of ancA.entries()) {
        if (ancB.has(anc)) {
          const infoB = ancB.get(anc);
          const total = infoA.steps + infoB.steps;
          if (!best || total < best.total) {
            best = {
              ancestor: anc,
              up: infoA.steps,
              down: infoB.steps,
              pathA: infoA.path,
              pathB: infoB.path,
              total
            };
          }
        }
      }
      return best;
    }

    function formatNode(name, isCommon) {
      const p = people.get(name);
      const cls = isCommon ? "rf-node common" : "rf-node";
      if (p && p.url) {
        return `<span class="${cls}"><a href="${escapeHTML(p.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></span>`;
      }
      return `<span class="${cls}">${escapeHTML(name)}</span>`;
    }

    function footerLinksHTML(nameA) {
      const pA = people.get(nameA);
      const chartUrl = `${CHARTS_PAGE_URL}?person=${encodeURIComponent(nameA)}`;
      const links = [
        `<a id="rfChartsLink" href="${escapeHTML(chartUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:700;color:#000000;text-decoration:underline;">View ${escapeHTML(nameA)}'s Family Charts &rarr;</a>`
      ];
      if (pA && pA.url) {
        links.push(`<a href="${escapeHTML(pA.url)}" target="_blank" rel="noopener noreferrer" style="font-size:13px;font-weight:700;color:#000000;text-decoration:underline;">Open ${escapeHTML(nameA)}'s Profile &rarr;</a>`);
      }
      return `<div style="margin-top:14px;padding-top:10px;border-top:1px solid #e0d8cb;display:flex;flex-wrap:wrap;gap:14px;">${links.join("")}</div>`;
    }

    function calculate() {
      const a = selA.value;
      const b = selB.value;
      if (!a || !b) return;

      sendToBridge(a);

      if (a === b) {
        out.innerHTML = `<div class="rf-headline">That's the same person!</div>${footerLinksHTML(a)}`;
        wireFooter(a);
        return;
      }

      const blood = findBloodConnection(a, b);
      if (blood) {
        const rel = describeBloodRelationship(blood.up, blood.down);
        const downReversed = [...blood.pathB].reverse().slice(1);
        const fullChain = [...blood.pathA, ...downReversed];
        const chainHTML = fullChain
          .map(n => formatNode(n, n === blood.ancestor && blood.up > 0 && blood.down > 0))
          .join(`<span class="rf-arrow">&rarr;</span>`);

        const commonNote = (blood.up > 0 && blood.down > 0)
          ? `<div class="rf-ancestor">Closest shared ancestor: <strong>${escapeHTML(blood.ancestor)}</strong> (${blood.up} generation${blood.up > 1 ? "s" : ""} up from ${escapeHTML(a)}, ${blood.down} generation${blood.down > 1 ? "s" : ""} down to ${escapeHTML(b)})</div>`
          : "";

        out.innerHTML = `
          <div class="rf-headline">${escapeHTML(b)} is ${escapeHTML(a)}'s ${escapeHTML(rel)}</div>
          ${commonNote}
          <div class="rf-chain">${chainHTML}</div>
          ${footerLinksHTML(a)}
        `;
        wireFooter(a);
        return;
      }

      const personA = people.get(a);
      const personB = people.get(b);
      if ((personA && personA.spouses.includes(b)) || (personB && personB.spouses.includes(a))) {
        out.innerHTML = `
          <div class="rf-headline">${escapeHTML(b)} is ${escapeHTML(a)}'s Spouse</div>
          <div class="rf-chain">${formatNode(a, false)}<span class="rf-arrow">+</span>${formatNode(b, false)}</div>
          ${footerLinksHTML(a)}
        `;
        wireFooter(a);
        return;
      }

      if (personB) {
        for (const sp of personB.spouses) {
          const viaBSpouse = findBloodConnection(a, sp);
          if (viaBSpouse) {
            const rel = describeBloodRelationship(viaBSpouse.up, viaBSpouse.down);
            out.innerHTML = `
              <div class="rf-headline">${escapeHTML(b)} is the Spouse of ${escapeHTML(a)}'s ${escapeHTML(rel)} (${escapeHTML(sp)})</div>
              <div class="rf-ancestor">Connected through marriage to <strong>${escapeHTML(sp)}</strong>.</div>
              ${footerLinksHTML(a)}
            `;
            wireFooter(a);
            return;
          }
        }
      }

      if (personA) {
        for (const sp of personA.spouses) {
          const viaASpouse = findBloodConnection(sp, b);
          if (viaASpouse) {
            const rel = describeBloodRelationship(viaASpouse.up, viaASpouse.down);
            out.innerHTML = `
              <div class="rf-headline">${escapeHTML(b)} is ${escapeHTML(a)}'s Spouse's ${escapeHTML(rel)} (via ${escapeHTML(sp)})</div>
              <div class="rf-ancestor">Connected through ${escapeHTML(a)}'s spouse <strong>${escapeHTML(sp)}</strong>.</div>
              ${footerLinksHTML(a)}
            `;
            wireFooter(a);
            return;
          }
        }
      }

      out.innerHTML = `
        <div class="rf-headline">No direct blood or single-marriage path found yet</div>
        <div class="rf-ancestor">They may be connected through two marriages (such as an in-law's relative) or a branch not yet linked in the Who sheet.</div>
        ${footerLinksHTML(a)}
      `;
      wireFooter(a);
    }

    function wireFooter(nameA) {
      const cLink = document.getElementById("rfChartsLink");
      if (cLink) {
        cLink.addEventListener("mouseenter", () => sendToBridge(nameA));
        cLink.addEventListener("click", () => sendToBridge(nameA));
      }
    }

    const sortedNames = Array.from(people.keys()).sort((x, y) =>
      x.localeCompare(y, undefined, { sensitivity: "base" })
    );

    // Add quick type-to-filter inputs above both dropdowns
    function attachFilter(selectEl, placeholderText) {
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = placeholderText;
      input.style.cssText = "padding:7px 9px;font-size:13.5px;border:1px solid #bfb5a4;border-radius:6px;background:#fff;color:#000;margin-bottom:4px;";
      selectEl.parentNode.insertBefore(input, selectEl);

      input.addEventListener("input", () => {
        const q = input.value.trim().toLowerCase();
        const current = selectEl.value;
        const filtered = sortedNames.filter(n => !q || n.toLowerCase().includes(q));
        if (filtered.length === 0) {
          selectEl.innerHTML = `<option value="">No matching names</option>`;
          return;
        }
        selectEl.innerHTML = filtered
          .map(n => `<option value="${escapeHTML(n)}" ${n === current ? "selected" : ""}>${escapeHTML(n)}</option>`)
          .join("");
        if (!filtered.includes(current)) {
          selectEl.value = filtered[0];
        }
        calculate();
      });
    }

    const optionsHTML = sortedNames
      .map(n => `<option value="${escapeHTML(n)}">${escapeHTML(n)}</option>`)
      .join("");

    selA.innerHTML = optionsHTML;
    selB.innerHTML = optionsHTML;
    if (sortedNames.length > 1) selB.selectedIndex = 1;

    attachFilter(selA, "Type to filter Person 1...");
    attachFilter(selB, "Type to filter Person 2...");

    function applyPrefill(rawName) {
      const match = resolveName(rawName);
      if (match && people.has(match)) {
        selA.value = match;
        if (selB.value === match && sortedNames.length > 1) {
          selB.selectedIndex = selA.selectedIndex === 0 ? 1 : 0;
        }
        calculate();
      }
    }

    applyPrefillCallback = applyPrefill;

    const params = new URLSearchParams(window.location.search);
    const urlPerson = params.get("person");
    if (urlPerson) {
      applyPrefill(urlPerson);
    } else if (bridgedPersonName) {
      applyPrefill(bridgedPersonName);
    }

    selA.addEventListener("change", calculate);
    selB.addEventListener("change", calculate);
    document.getElementById("rf-swap-btn").addEventListener("click", () => {
      const tmp = selA.value;
      selA.value = selB.value;
      selB.value = tmp;
      calculate();
    });

    calculate();

    try {
      if (bridgeFrame.contentWindow) {
        bridgeFrame.contentWindow.postMessage({ type: "GET_PERSON" }, "*");
      }
    } catch (err) {}
  };

  function init() {
    const base = "https://docs." + "google.com" + "/spreadsheets/d/";
    const tail = `/gviz/tq?sheet=${encodeURIComponent(WHO_TAB)}&tqx=out:json;responseHandler:handleRelationshipFinder&headers=1`;
    const script = document.createElement("script");
    script.src = base + SHEET_ID + tail;
    script.onerror = () => {
      const out = document.getElementById("rf-output");
      if (out) out.innerHTML = `<div class="rf-headline">Could not load family data right now.</div>`;
    };
    document.body.appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
