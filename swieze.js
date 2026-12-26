/* Świeże dane z Garmina (coach.html, dane.html): jeśli latest_health.json jest starszy niż maxMin,
   odpala eksport na VPS (webhook refresh → cron co minutę → ~15 s) i czeka na nowy plik. */
const Swieze = (() => {
  const N = 'https://n8n.nzr-hub.uk/webhook';
  const get = () => fetch(`${N}/dane?t=${Date.now()}`, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
  const wiek = d => {   // minuty; obie daty w czasie polskim
    const teraz = new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Warsaw' }).replace(' ', 'T');
    return (new Date(teraz) - new Date(d.ostatnia_aktualizacja.replace(' ', 'T'))) / 60000;
  };
  let trwa = null;
  // onData(dane, czyCzekamyNaNowsze) — od razu z tym, co jest, i drugi raz po odświeżeniu. Zwraca true, gdy dane są świeże.
  function odswiez(maxMin, onData, limitS = 100) {
    if (trwa) return trwa;
    trwa = (async () => {
      const stare = await get(), za = maxMin <= 0 || wiek(stare) > maxMin;
      onData(stare, za);
      if (!za) return true;
      await fetch(`${N}/refresh`, { mode: 'cors' }).catch(() => {});
      const koniec = Date.now() + limitS * 1000;
      while (Date.now() < koniec) {
        await new Promise(r => setTimeout(r, 5000));
        const d = await get().catch(() => null);
        if (d && d.ostatnia_aktualizacja !== stare.ostatnia_aktualizacja) { onData(d, false); return true; }
      }
      onData(stare, false);
      return false;
    })().finally(() => trwa = null);
    return trwa;
  }
  return { odswiez };
})();
