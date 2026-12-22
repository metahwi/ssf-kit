(() => {
  const options = document.querySelectorAll('.palette button');
  const key = 'kit-palette-preview';
  function apply(theme) {
    document.documentElement.dataset.palette = theme;
    for (const button of options) {
      button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
    }
  }
  try {
    apply(sessionStorage.getItem(key) === 'spot' ? 'spot' : 'classic');
  } catch {
    apply('classic');
  }
  for (const button of options) {
    button.addEventListener('click', () => {
      const theme = button.dataset.theme;
      apply(theme);
      try { sessionStorage.setItem(key, theme); } catch { /* Preview still works. */ }
    });
  }
})();
