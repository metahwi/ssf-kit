(() => {
  const picker = document.getElementById('type-size');
  const key = 'kit-type-size';
  // Scale absolute text sizes once, including nested media rules and font shorthands.
  // Inherited sizes and em already follow the parent. Keep non-text dimensions intact.
  function prepare(rules) {
    for (const rule of rules) {
      if (rule.cssRules) prepare(rule.cssRules);
      if (!(rule instanceof CSSStyleRule)) continue;
      const size = rule.style.fontSize;
      if (!size.includes('px') || size.includes('rem')) continue;
      rule.style.setProperty('font-size', 'calc(' + size + ' * var(--type-scale, 1))',
        rule.style.getPropertyPriority('font-size'));
    }
  }
  for (const sheet of document.styleSheets) {
    if (!sheet.href || new URL(sheet.href).origin !== location.origin) continue;
    try { prepare(sheet.cssRules); } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  }
  function apply() {
    document.documentElement.style.setProperty('--type-scale', parseInt(picker.value, 10) / 100);
  }
  try {
    const saved = localStorage.getItem(key);
    if ([...picker.options].some(option => option.value === saved)) picker.value = saved;
  } catch {}
  apply();
  picker.addEventListener('change', () => {
    apply();
    try { localStorage.setItem(key, picker.value); } catch {}
  });
})();
