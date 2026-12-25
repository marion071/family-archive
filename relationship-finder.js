(function () {
  const WHO_CSV_URL = "YOUR_PUBLISHED_WHO_CSV_URL";
  const container = document.getElementById("relationship-finder");
  if (!container) return;

  // --- Styles ---
  const style = document.createElement("style");
  style.textContent = `
    .rf-box { font-family: Georgia, serif; max-width: 780px; margin: 24px auto; padding: 20px; border: 1px solid #d6cfc2; border-radius: 10px; background: #faf8f5; color: #2c2620; }
    .rf-title { margin: 0 0 6px; font-size: 1.4em; color: #3b2f2f; }
    .rf-sub { margin: 0 0 18px; font-size: 0.95em; color: #665c52; }
    .rf-controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; margin-bottom: 18px; }
    .rf-field { flex: 1 1 220px; display: flex; flex-direction: column; gap: 5px; }
    .rf-field label { font-size: 0.85em; font-weight: bold; text-transform: uppercase; letter-spacing: 0.04em; color: #5a4e44; }
    .rf-field select { padding: 9px 10px; font-size: 1em; border: 1px solid #bfb5a4; border-radius: 6px; background: #fff; font-family: inherit; }
    .rf-swap { padding: 9px 14px; font-size: 0.95em; border: 1px solid #bfb5a4; border-radius: 6px; background: #efeae1; cursor: pointer; font-family: inherit; }
    .rf-swap:hover { background: #e3dcd0; }
    .rf-result { padding: 16px; border-radius: 8px; background: #fff; border: 1px solid #e0d8cb; }
    .rf-headline { font-size: 1.2em; font-weight: bold; color: #2b4c3f; margin-bottom: 10px; }
    .rf-ancestor { font-size: 0.95em; color: #5a4e44; margin-bottom: 14px; }
    .rf-chain { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .rf-node { padding: 6px 11px; border-radius: 6px; background: #f3efe8; border: 1px solid #d6cfc2; font-size: 0.92em; }
    .rf-node.common { background: #e6f0ec; border-color: #8ab3a2; font-weight: bold; }
    .rf-node a { color: #2b4c3f; text-decoration: none; }
    .rf-node a:hover { text-decoration: underline; }
    .rf-arrow { color: #8c7f70; font-size: 0.9em; }
  `;
  document.head.appendChild(style);

  container.innerHTML = `
    <div class="rf-box">
      <h2 class="rf-title">How Are We Related?</h2>
      <p class="rf-sub">Select any two family members to trace their connection.</p>
      <div class="rf-controls">
        <div class="rf-field">
          <label for="rf-person-a">Person 1</label>
          <select id="rf-person-a"><option>Loading family...</option></select>
        </div>
        <button type="button" class="rf-swap" id="rf-swap-btn" title="Swap people">⇄ Swap</button>
        <div class="rf-field">
          <label for="rf-person-b">Person 2</label>
          <select id="rf-person-b"><option>Loading family...</option></select>
        </div>
      </div>
      <div class="rf-result" id="rf-output">Select two people above to see how they connect.</div>
    </div>
  `;

  // --- CSV Parser ---
  function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ",") { row.push(cell.trim()); cell = ""; }
        else if (ch === "\n" || (ch === "\r" && next === "\n")) {
          if (ch === "\r") i++;
          row.push(cell.trim());
          rows.push(row);
          row = []; cell = "";
        } else cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows;
  }

  function ordinal(n) {
    const s = ["th", "st", "nd", "rd"], v = n % 100;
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
    // Direct ancestors (Person B is ancestor of Person A)
    if (down === 0) {
      if (up === 1) return "Parent";
      if (up === 2) return "Grandparent";
      if (up === 3) return "Great-Grandparent";
      return `${ordinal(up - 2)} Great-Grandparent`;
    }
    // Direct descendants (Person B is descendant of Person A)
    if (up === 0) {
      if (down === 1) return "Child";
      if (down === 2) return "Grandchild";
      if (down === 3) return "Great-Grandchild";
      return `${ordinal(down - 2)} Great-Grandchild`;
    }
    // Siblings
    if (up === 1 && down === 1) return "Sibling";
    // Aunts / Uncles (Person B is sibling of A's ancestor)
    if (down === 1) {
      if (up === 2) return "Aunt / Uncle";
      if (up === 3) return "Great-Aunt / Great-Uncle";
      return `${ordinal(up - 2)} Great-Aunt / Great-Uncle`;
    }
    // Nieces / Nephews (Person B is descendant of A's sibling)
    if (up === 1) {
      if (down === 2) return "Niece / Nephew";
      if (down === 3) return "Great-Niece / Great-Nephew";
      return `${ordinal(down - 2)} Great-Niece / Great-Nephew`;
    }
    // Cousins
    const degree = Math.min(up, down) - 1;
    const removed = Math.abs(up - down);
    return `${ordinal(degree)} Cousin${formatRemoved(removed)}`;
  }

  fetch(WHO_CSV_URL)
    .then(r => r.text())
    .then(csv => {
      const rows = parseCSV(csv);
      if (rows.length < 2) return;
      const headers = rows[0].map(h => h.toLowerCase().trim());
      const idx = {
        name: headers.indexOf("name"),
        mom: headers.findIndex(h => h === "mom" || h === "mother"),
        dad: headers.findIndex(h => h === "dad" || h === "father"),
        spouse: headers.findIndex(h => h.startsWith("spouse")),
        url: headers.findIndex(h => h.includes("url"))
      };

      const people = new Map();
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        const name = (r[idx.name] || "").trim();
        if (!name) continue;
        const parents = [];
        if (idx.mom > -1 && r[idx.mom]) parents.push(r[idx.mom].trim());
        if (idx.dad > -1 && r[idx.dad]) parents.push(r[idx.dad].trim());
        const spouses = (idx.spouse > -1 && r[idx.spouse])
          ? r[idx.spouse].split(",").map(s => s.trim()).filter(Boolean)
          : [];
        const url = idx.url > -1 ? (r[idx.url] || "").trim() : "";
        people.set(name, { name, parents, spouses, url });
      }

      // Collect all ancestors with shortest step count and path
      function getAncestors(startName) {
        const visited = new Map(); // name -> { steps, path: [startName, ..., ancestor] }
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
              best = { ancestor: anc, up: infoA.steps, down: infoB.steps, pathA: infoA.path, pathB: infoB.path, total };
            }
          }
        }
        return best;
      }

      function formatNode(name, isCommon) {
        const p = people.get(name);
        const cls = isCommon ? "rf-node common" : "rf-node";
        if (p && p.url) {
          return `<span class="${cls}"><a href="${p.url}" target="_blank" rel="noopener noreferrer">${name}</a></span>`;
        }
        return `<span class="${cls}">${name}</span>`;
      }

      function calculate() {
        const a = selA.value;
        const b = selB.value;
        const out = document.getElementById("rf-output");
        if (!a || !b) return;
        if (a === b) {
          out.innerHTML = `<div class="rf-headline">That's the same person!</div>`;
          return;
        }

        // 1. Direct blood relationship
        const blood = findBloodConnection(a, b);
        if (blood) {
          const rel = describeBloodRelationship(blood.up, blood.down);
          const downReversed = [...blood.pathB].reverse().slice(1);
          const fullChain = [...blood.pathA, ...downReversed];
          const chainHTML = fullChain
            .map(n => formatNode(n, n === blood.ancestor && blood.up > 0 && blood.down > 0))
            .join(`<span class="rf-arrow">→</span>`);

          const commonNote = (blood.up > 0 && blood.down > 0)
            ? `<div class="rf-ancestor">Closest shared ancestor: <strong>${blood.ancestor}</strong> (${blood.up} generation${blood.up > 1 ? "s" : ""} up from ${a}, ${blood.down} generation${blood.down > 1 ? "s" : ""} down to ${b})</div>`
            : "";

          out.innerHTML = `
            <div class="rf-headline">${b} is ${a}'s ${rel}</div>
            ${commonNote}
            <div class="rf-chain">${chainHTML}</div>
          `;
          return;
        }

        // 2. Direct spouse check
        const personA = people.get(a);
        const personB = people.get(b);
        if ((personA && personA.spouses.includes(b)) || (personB && personB.spouses.includes(a))) {
          out.innerHTML = `
            <div class="rf-headline">${b} is ${a}'s Spouse</div>
            <div class="rf-chain">${formatNode(a, false)}<span class="rf-arrow">💍</span>${formatNode(b, false)}</div>
          `;
          return;
        }

        // 3. Connected by marriage (e.g., Spouse of 1st Cousin, or In-Law)
        if (personB) {
          for (const sp of personB.spouses) {
            const viaBSpouse = findBloodConnection(a, sp);
            if (viaBSpouse) {
              const rel = describeBloodRelationship(viaBSpouse.up, viaBSpouse.down);
              out.innerHTML = `
                <div class="rf-headline">${b} is the Spouse of ${a}'s ${rel} (${sp})</div>
                <div class="rf-ancestor">Connected through marriage to <strong>${sp}</strong>.</div>
              `;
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
                <div class="rf-headline">${b} is ${a}'s Spouse's ${rel} (via ${sp})</div>
                <div class="rf-ancestor">Connected through ${a}'s spouse <strong>${sp}</strong>.</div>
              `;
              return;
            }
          }
        }

        out.innerHTML = `<div class="rf-headline">No direct blood or single-marriage path found yet</div>
          <div class="rf-ancestor">They may be connected through two marriages (such as an in-law's relative) or a branch not yet linked in the Who sheet.</div>`;
      }

      const sortedNames = Array.from(people.keys()).sort((x, y) => x.localeCompare(y));
      const selA = document.getElementById("rf-person-a");
      const selB = document.getElementById("rf-person-b");
      const optionsHTML = sortedNames.map(n => `<option value="${n.replace(/"/g, "&quot;")}">${n}</option>`).join("");
      selA.innerHTML = optionsHTML;
      selB.innerHTML = optionsHTML;
      if (sortedNames.length > 1) selB.selectedIndex = 1;

      selA.addEventListener("change", calculate);
      selB.addEventListener("change", calculate);
      document.getElementById("rf-swap-btn").addEventListener("click", () => {
        const tmp = selA.value;
        selA.value = selB.value;
        selB.value = tmp;
        calculate();
      });

      calculate();
    });
})();
