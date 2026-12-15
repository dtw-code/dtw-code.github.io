(() => {
  const root = document.documentElement;
  const button = document.getElementById('motionToggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const thoughts = [
    'exploring the space between apps and agents',
    'making systems that survive failure',
    'following curiosity, one commit at a time'
  ];
  let paused = reducedMotion.matches;
  let thoughtIndex = 0;
  let thoughtTimer;
  function updateMotion() {
    root.classList.toggle('motion-paused', paused);
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? 'Resume ambient motion' : 'Pause ambient motion');
    button.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
    button.querySelector('.motion-label').textContent = paused ? 'Resume' : 'Pause';
    clearInterval(thoughtTimer);
    if (!paused && !document.hidden) {
      thoughtTimer = setInterval(() => {
        thoughtIndex = (thoughtIndex + 1) % thoughts.length;
        document.getElementById('thought').textContent = thoughts[thoughtIndex];
      }, 6500);
    }
  }
  button.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reducedMotion.addEventListener('change', event => { paused = event.matches; updateMotion(); });
  document.addEventListener('visibilitychange', updateMotion);
  updateMotion();
  const timeFormat = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:false});
  function updateClock() {
    const now = new Date();
    document.getElementById('localClock').textContent = `INDIA / ${timeFormat.format(now)} IST`;
    document.getElementById('year').textContent = new Intl.DateTimeFormat('en', {timeZone:'Asia/Kolkata',year:'numeric'}).format(now);
  }
  updateClock();
  setInterval(updateClock, 30000);
})();
