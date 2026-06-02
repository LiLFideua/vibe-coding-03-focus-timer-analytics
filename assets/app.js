const $ = id => document.querySelector(id);
    const sessions = JSON.parse(localStorage.focusSessions || "[]");
    let seconds = 25 * 60, running = false, timer = null;
    function save() { localStorage.focusSessions = JSON.stringify(sessions); }
    function fmt(sec) { return `${String(Math.floor(sec / 60)).padStart(2,"0")}:${String(sec % 60).padStart(2,"0")}`; }
    function setClock() { $("#clock").textContent = fmt(seconds); }
    function resetClock() { seconds = Math.max(1, +$("#focus").value) * 60; setClock(); }
    function tick() {
      if (seconds > 0) { seconds--; setClock(); return; }
      completeSession();
    }
    function completeSession() {
      clearInterval(timer); running = false;
      const minutes = Math.max(1, +$("#focus").value);
      sessions.push({ date:new Date().toISOString(), minutes });
      save(); render(); seconds = Math.max(1, +$("#break").value) * 60; setClock();
      $("#state").textContent = "Session saved. Take a break.";
    }
    function dayKey(d) { return d.toISOString().slice(0,10); }
    function render() {
      const totals = {};
      sessions.forEach(s => totals[s.date.slice(0,10)] = (totals[s.date.slice(0,10)] || 0) + s.minutes);
      const cells = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        const total = totals[dayKey(d)] || 0;
        const opacity = Math.min(.95, .12 + total / 100);
        cells.push(`<div class="cell" title="${dayKey(d)}: ${total} min" style="background:rgba(139,211,221,${opacity})"></div>`);
      }
      $("#heatmap").innerHTML = cells.join("");
      const week = Array.from({length:7}, (_,i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return dayKey(d); });
      const max = Math.max(1, ...week.map(k => totals[k] || 0));
      $("#bars").innerHTML = week.map(k => `<div class="bar"><span>${k.slice(5)}</span><div class="track"><span style="width:${(totals[k] || 0) / max * 100}%"></span></div><span>${totals[k] || 0}m</span></div>`).join("");
      $("#log").innerHTML = sessions.slice(-8).reverse().map(s => `<div><span>${new Date(s.date).toLocaleString()}</span><strong>${s.minutes} min</strong></div>`).join("") || "<p>No sessions yet.</p>";
    }
    $("#start").onclick = () => { if (running) return; running = true; $("#state").textContent = "Deep work in progress."; timer = setInterval(tick, 1000); };
    $("#pause").onclick = () => { running = false; clearInterval(timer); $("#state").textContent = "Paused."; };
    $("#complete").onclick = completeSession;
    $("#reset").onclick = resetClock;
    $("#focus").onchange = resetClock;
    resetClock(); render();

