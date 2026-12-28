(() => {
  const root = document.documentElement;
  const languageButton = document.querySelector('.language');
  const themeButton = document.querySelector('.theme');
  const mascot = document.querySelector('.hero-art img');
  const lightMascot = mascot.getAttribute('src');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  const translatable = Array.from(document.querySelectorAll('[data-zh]'));
  translatable.forEach(el => { el.dataset.en = el.innerHTML; });

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* optional */ } };

  let lang = read('tenzza-language') === 'zh' ? 'zh' : 'en';
  const urlLang = new URLSearchParams(location.search).get('lang');
  if (urlLang === 'zh' || urlLang === 'en') lang = urlLang;  // shareable ?lang=zh links
  let theme = read('tenzza-theme');

  function applyTheme() {
    const dark = (theme || (prefersDark.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const src = dark ? mascot.dataset.darkSrc : lightMascot;
    if (mascot.getAttribute('src') !== src) mascot.src = src;
    themeButton.setAttribute('aria-label', lang === 'zh'
      ? (dark ? '切换为浅色' : '切换为深色')
      : (dark ? 'Switch to light theme' : 'Switch to dark theme'));
  }

  function applyLanguage() {
    root.lang = lang === 'zh' ? 'zh-CN' : 'en';
    translatable.forEach(el => { el.innerHTML = el.dataset[lang]; });
    languageButton.textContent = lang === 'zh' ? 'EN' : '中文';
    languageButton.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    document.title = lang === 'zh' ? 'TenzzaDB：一行 Python，DuckDB 提速 10 倍以上' : 'TenzzaDB: make DuckDB 10×+ faster with one line of Python';
    applyTheme();
  }

  languageButton.addEventListener('click', () => {
    lang = lang === 'zh' ? 'en' : 'zh';
    save('tenzza-language', lang);
    applyLanguage();
  });

  themeButton.addEventListener('click', () => {
    theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('tenzza-theme', theme);
    applyTheme();
  });

  prefersDark.addEventListener('change', () => { if (!theme) applyTheme(); });

  document.querySelectorAll('.copy').forEach(button => {
    button.addEventListener('click', async () => {
      const target = document.getElementById(button.dataset.copy);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.innerText.trim());
        const original = button.innerHTML;
        button.textContent = lang === 'zh' ? '已复制' : 'Copied';
        setTimeout(() => { button.innerHTML = original; }, 1400);
      } catch { /* clipboard may be unavailable */ }
    });
  });

  // Keep old deep links (#/performance, #/bench-hot, ...) working.
  const legacy = {
    '/': 'top', '/design': 'why', '/storage': 'why', '/example': 'quickstart',
    '/performance': 'benchmarks', '/bench-hot': 'benchmarks', '/bench-v2': 'benchmarks',
    '/bench-m5': 'platforms', '/agents': 'why'
  };
  const hash = location.hash.slice(1);
  if (legacy[hash]) {
    history.replaceState(null, '', '#' + legacy[hash]);
    const el = document.getElementById(legacy[hash]);
    if (el) el.scrollIntoView();
  }

  applyLanguage();
})();
