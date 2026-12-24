// Runs before first paint so the page never flashes the wrong theme.
(function () {
  var t = null;
  try { t = localStorage.getItem('theme'); } catch (e) { /* storage can be blocked */ }
  if (t !== 'light' && t !== 'dark') t = 'dark';
  document.documentElement.dataset.theme = t;
  document.documentElement.classList.add('js');
})();
