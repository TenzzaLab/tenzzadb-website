(() => {
  function initialize() {
    const demo = document.getElementById('execution');
    if (!demo || demo.dataset.enhanced) return;

    const tablist = demo.querySelector('.execution-steps');
    const tabs = [...tablist.querySelectorAll('.execution-step')];
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    if (panels.some(panel => !panel)) return;

    demo.dataset.enhanced = 'true';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-orientation', 'vertical');

    function select(index) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });
    }

    tabs.forEach((tab, index) => {
      const panel = panels[index];
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      panel.setAttribute('role', 'tabpanel');
      panel.tabIndex = 0;
      tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        select(index);
      });
      tab.addEventListener('keydown', event => {
        let next;
        switch (event.key) {
          case 'ArrowUp': next = (index + tabs.length - 1) % tabs.length; break;
          case 'ArrowDown': next = (index + 1) % tabs.length; break;
          case 'Home': next = 0; break;
          case 'End': next = tabs.length - 1; break;
          case ' ': next = index; break;
          default: return;
        }
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });
    const indexFromHash = () => tabs.findIndex(tab => tab.hash === location.hash);
    select(Math.max(0, indexFromHash()));
    window.addEventListener('hashchange', () => {
      const index = indexFromHash();
      if (index >= 0) select(index);
    });

    function copyBySelection(code) {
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
      } catch (_) {
        // The selected source stays available for the browser's Copy command.
      }
      return false;
    }

    panels.forEach(panel => {
      const copy = panel.querySelector('.execution-copy');
      const label = copy.querySelector('span');
      const code = panel.querySelector('.execution-code code');
      let timer;
      let feedback = '';
      copy.hidden = false;
      copy.setAttribute('aria-live', 'polite');

      function updateLabel() {
        const zh = document.documentElement.lang.startsWith('zh');
        if (feedback === 'copied') label.textContent = zh ? '已复制' : 'Copied';
        else if (feedback === 'selected') label.textContent = zh ? '已选中，可手动复制' : 'Selected for manual copy';
        else label.textContent = zh ? label.dataset.zh : label.dataset.en;
      }

      copy.addEventListener('click', async () => {
        let copied = false;
        try {
          if (navigator.clipboard) {
            await navigator.clipboard.writeText(code.textContent);
            copied = true;
          }
        } catch (_) {
          // Local files and denied clipboard permission can use the selection path.
        }
        if (!copied) copied = copyBySelection(code);
        feedback = copied ? 'copied' : 'selected';
        updateLabel();
        clearTimeout(timer);
        timer = setTimeout(() => {
          feedback = '';
          updateLabel();
        }, 2800);
      });
      document.addEventListener('tenzza:language', updateLabel);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})();

(() => {
  const section = document.getElementById('benchmarks');
  if (!section) return;

  const tabList = section.querySelector('.bench-tabs');
  const tabs = Array.from(tabList.querySelectorAll('button'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  if (panels.some(panel => !panel)) return;

  function activate(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  function updateLanguage() {
    const chinese = document.documentElement.lang.toLowerCase().startsWith('zh');
    tabList.setAttribute('aria-label', chinese ? '选择基准测试' : 'Choose a benchmark');
    const attribute = chinese ? 'zh' : 'en';
    section.querySelectorAll('[data-en][data-zh]').forEach(element => {
      element.textContent = element.dataset[attribute];
    });
  }

  tabList.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    const panel = panels[index];
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      const last = tabs.length - 1;
      const destinations = {
        ArrowLeft: index === 0 ? last : index - 1,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last
      };
      if (!Object.prototype.hasOwnProperty.call(destinations, event.key)) return;
      event.preventDefault();
      const destination = destinations[event.key];
      activate(destination);
      tabs[destination].focus();
    });
  });
  const panelFromHash = () => panels.findIndex(panel => '#' + panel.id === location.hash);
  activate(Math.max(0, panelFromHash()));
  window.addEventListener('hashchange', () => {
    const index = panelFromHash();
    if (index >= 0) activate(index);
  });
  updateLanguage();
  document.addEventListener('tenzza:language', updateLanguage);
  tabList.hidden = false;
})();

(() => {
  const root = document.documentElement;
  root.classList.add('enhanced');
  const nav = document.querySelector('#main-nav');
  const menu = document.querySelector('#menu-button');
  const language = document.querySelector('#language-switch');
  let current = 'en';
  let initial = (navigator.language || 'en').startsWith('zh') ? 'zh' : 'en';
  try { initial = localStorage.getItem('tenzza-language') || initial; } catch { /* Storage is optional. */ }

  function menuLabel(open) {
    if (current === 'zh') return open ? '关闭导航' : '打开导航';
    return open ? 'Close navigation' : 'Open navigation';
  }
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', menuLabel(open));
    nav.classList.toggle('open', open);
  }
  function setLanguage(next) {
    current = next === 'zh' ? 'zh' : 'en';
    root.lang = current === 'zh' ? 'zh-CN' : 'en';
    document.title = current === 'zh' ? 'TenzzaDB · 单 GPU 分析型 SQL 引擎' : 'TenzzaDB · Single-GPU analytical SQL';
    document.querySelectorAll('[data-en][data-zh]').forEach(el => { el.textContent = el.dataset[current]; });
    document.querySelector('#language-name').textContent = current === 'zh' ? 'EN' : '中文';
    language.setAttribute('aria-label', current === 'zh' ? 'Switch to English' : '切换到中文');
    nav.setAttribute('aria-label', current === 'zh' ? '站点导航' : 'Site navigation');
    menu.setAttribute('aria-label', menuLabel(nav.classList.contains('open')));
    document.dispatchEvent(new CustomEvent('tenzza:language'));
  }
  language.addEventListener('click', () => {
    setLanguage(current === 'zh' ? 'en' : 'zh');
    try { localStorage.setItem('tenzza-language', current); } catch { /* Storage is optional. */ }
  });
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });
  setLanguage(initial);
})();
