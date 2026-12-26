(() => {
  const root = document.documentElement;
  const views = Array.from(document.querySelectorAll('main [data-page]'));
  const links = Array.from(document.querySelectorAll('nav [data-route]'));
  const languageButton = document.querySelector('.language');
  const themeButton = document.querySelector('.theme');
  const mascot = document.querySelector('.hero-picture img');
  const lightMascotSrc = mascot.getAttribute('src');
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const aliases = {
    execution: 'example',
    architecture: 'design',
    benchmarks: 'performance',
    'bench-workload': 'performance',
    'bench-hot': 'performance',
    'bench-m5': 'performance',
    'bench-v2': 'performance',
    comparison: 'performance',
    agents: 'home',
    'execution-enable': 'example',
    'execution-query': 'example',
    'execution-inspect': 'example'
  };
  const sectionLinks = {
    'bench-hot': '#technical-hot h2',
    'bench-m5': '#technical-m5 h2',
    'bench-v2': '#technical-workload h2',
    'bench-workload': '#technical-workload h2',
    comparison: '#comparison-title',
    agents: '#agent-loop-title'
  };

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
  }
  let lang = read('tenzza-language') === 'zh' ? 'zh' : 'en';
  let theme = read('tenzza-theme');
  let currentPage = '';

  function updateTheme() {
    const dark = (theme || (preference.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const mascotSrc = dark ? mascot.dataset.darkSrc : lightMascotSrc;
    if (mascot.getAttribute('src') !== mascotSrc) mascot.src = mascotSrc;
    themeButton.setAttribute(
      'aria-label',
      lang === 'en'
        ? (dark ? 'Switch to light theme' : 'Switch to dark theme')
        : (dark ? '切换为浅色' : '切换为深色')
    );
  }

  function showPage(moveFocus = false) {
    const raw = location.hash.slice(1).replace(/^\//, '');
    if (raw === 'main' && currentPage) return;
    const page = aliases[raw] || raw || 'home';
    const found = views.find(v => v.dataset.page === page) || views[0];
    const id = found.dataset.page;
    views.forEach(v => { v.hidden = v !== found; });
    links.forEach(a => {
      if (a.dataset.route === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const title = found.querySelector('h1');
    document.title = id === 'home' ? 'TenzzaDB' : title.textContent.trim() + ' · TenzzaDB';
    const heading = typeof sectionLinks[raw] === 'string' && found.querySelector(sectionLinks[raw]);
    if (heading && (moveFocus || !currentPage)) {
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    } else if (moveFocus) {
      document.getElementById('main').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    currentPage = id;
  }

  function switchLanguage() {
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-en][data-zh]').forEach(node => {
      node.textContent = node.dataset[lang];
    });
    links.forEach(a => a.setAttribute('aria-label', lang === 'en' ? a.dataset.labelEn : a.dataset.labelZh));
    const quickstartLink = document.querySelector('[data-quickstart]');
    if (quickstartLink) {
      quickstartLink.href = lang === 'zh'
        ? 'https://github.com/TenzzaLab/TenzzaDB/blob/main/README.zh-CN.md#快速开始'
        : 'https://github.com/TenzzaLab/TenzzaDB#quickstart';
    }
    languageButton.textContent = lang === 'en' ? '中文' : 'EN';
    languageButton.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
    mascot.alt = lang === 'en'
      ? 'A red panda fits a GPU chip onto a database.'
      : '戴着护目镜的小熊猫把一枚 GPU 芯片装到数据库上。';
    updateTheme();
    showPage();
  }

  languageButton.addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    save('tenzza-language', lang);
    switchLanguage();
  });
  themeButton.addEventListener('click', () => {
    theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    save('tenzza-theme', theme);
    updateTheme();
  });
  preference.addEventListener('change', updateTheme);
  window.addEventListener('hashchange', () => showPage(true));
  switchLanguage();
})();

(() => {
  // Accessible Drop-In Quickstart Tabs
  const tabs = Array.from(document.querySelectorAll('.qs-tab[role="tab"]'));
  if (tabs.length) {
    const activateTab = (tab, moveFocus = false) => {
      tabs.forEach(other => {
        const selected = other === tab;
        other.setAttribute('aria-selected', selected ? 'true' : 'false');
        other.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(other.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) tab.focus();
    };
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', event => {
        let next = -1;
        if (event.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        if (next >= 0) {
          event.preventDefault();
          activateTab(tabs[next], true);
        }
      });
    });
  }

  // Smooth jump buttons on Performance page
  document.querySelectorAll('.tech-jump[data-scroll]').forEach(button => {
    const section = document.getElementById(button.dataset.scroll);
    const heading = section && section.querySelector('h2');
    if (!heading) return;
    button.setAttribute('aria-controls', section.id);
    button.addEventListener('click', () => {
      heading.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'start' });
    });
  });

  // Copy buttons across Home, Storage, and Example pages
  const status = document.getElementById('tech-copy-status');
  if (!status) return;
  const zh = () => document.documentElement.lang.toLowerCase().startsWith('zh');
  const buttons = [...document.querySelectorAll('button.tech-copy')];
  const resetLabels = () => {
    status.textContent = '';
    buttons.forEach(button => { button.textContent = zh() ? button.dataset.zh : button.dataset.en; });
  };
  const selectionCopy = code => {
    const selection = window.getSelection();
    if (!selection) return false;
    const range = document.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    try {
      if (document.execCommand('copy')) {
        selection.removeAllRanges();
        return true;
      }
    } catch (_) { /* The text remains selected for manual copying. */ }
    return false;
  };
  let feedbackTimer;
  for (const button of buttons) {
    const code = document.getElementById(button.dataset.code);
    if (!code) continue;
    button.hidden = false;
    button.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(code.textContent);
          copied = true;
        }
      } catch (_) { /* Use the selection when clipboard access is denied. */ }
      if (!copied) copied = selectionCopy(code);
      clearTimeout(feedbackTimer);
      resetLabels();
      const message = copied ? (zh() ? '已复制' : 'Copied') : (zh() ? '请手动复制' : 'Copy manually');
      status.textContent = message;
      button.textContent = message;
      feedbackTimer = setTimeout(resetLabels, 2200);
    });
  }
})();
