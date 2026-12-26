/* Katalog rozciągania: podgląd instrukcji + zamiana nazw w tekście coacha na klikalne.
   Dane: mobilnosc.json (nazwy muszą być takie same jak w promptach n8n → n8n_update_prompts.py). */
const Mob = (() => {
  let list = [], bg, box;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ready = fetch('mobilnosc.json').then(r => r.json()).then(d => list = d).catch(() => list = []);

  const css = document.createElement('style');
  css.textContent = `
    .mob-link { color: #93c5fd; text-decoration: underline dashed #60a5fa 1px; text-underline-offset: 4px; cursor: pointer; }
    .mob-bg { position: fixed; inset: 0; background: rgba(0,0,0,.6); z-index: 400; display: none; }
    .mob-box { position: fixed; left: 0; right: 0; bottom: 0; max-width: 560px; margin: 0 auto; max-height: 80vh; overflow-y: auto; background: #151b27; border-top: 1px solid #2d3348; border-radius: 16px 16px 0 0; z-index: 401; padding: 20px 20px 28px; display: none; color: #e2e8f0; }
    .mob-box h3 { font-size: 1.05rem; color: #f8fafc; margin: 0 0 4px; }
    .mob-box .x { float: right; background: #1e2330; border: 1px solid #2d3348; color: #cbd5e1; border-radius: 8px; padding: 6px 12px; font-size: .85rem; cursor: pointer; }
    .mob-body .parts { color: #94a3b8; font-size: .78rem; }
    .mob-body .dose { color: #86efac; font-size: .88rem; font-weight: 600; margin: 8px 0; }
    .mob-body ol { padding-left: 20px; margin: 8px 0; font-size: .9rem; line-height: 1.55; }
    .mob-body li { margin-bottom: 5px; }
    .mob-body .tip { background: #1e2330; border-radius: 8px; padding: 9px 12px; font-size: .84rem; color: #fcd34d; line-height: 1.5; }`;
  document.head.appendChild(css);

  const body = e => `<div class="mob-body"><div class="parts">${esc(e.p.join(' · '))}</div>
    <div class="dose">⏱ ${esc(e.d)}</div><ol>${e.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="tip">💡 ${esc(e.u)}</div></div>`;

  function close() { bg.style.display = box.style.display = 'none'; }
  function open(id) {
    const e = list.find(x => x.id === id); if (!e) return;
    if (!bg) {
      bg = document.createElement('div'); bg.className = 'mob-bg'; bg.onclick = close;
      box = document.createElement('div'); box.className = 'mob-box';
      document.body.append(bg, box);
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
    }
    box.innerHTML = `<button class="x" type="button">Zamknij</button><h3>${esc(e.n)}</h3>${body(e)}`;
    box.querySelector('.x').onclick = close;
    bg.style.display = box.style.display = 'block'; box.scrollTop = 0;
  }

  // nazwy ćwiczeń w tekście → przyciski otwierające instrukcję
  async function linkify(root) {
    await ready;
    if (!list.length) return;
    const byName = Object.fromEntries(list.map(e => [e.n.toLowerCase(), e.id]));
    const names = list.map(e => e.n).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${names.join('|')})`, 'gi');
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
    while (w.nextNode()) if (!w.currentNode.parentElement.closest('a,button')) nodes.push(w.currentNode);
    for (const n of nodes) {
      const parts = n.textContent.split(re);
      if (parts.length < 2) continue;
      n.replaceWith(...parts.map((t, i) => {
        if (i % 2 === 0) return document.createTextNode(t);
        const b = document.createElement('a'), id = byName[t.toLowerCase()];
        b.className = 'mob-link'; b.textContent = t; b.href = `mobilnosc.html?d=${id}`;
        b.onclick = ev => { ev.preventDefault(); open(id); };
        return b;
      }));
    }
  }
  return { ready, get list() { return list; }, esc, body, open, linkify };
})();
