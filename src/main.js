// melihcan.net — küçük etkileşimler (menü, yazı filtresi, iletişim formu)
(() => {
  // Mobil menü
  const header = document.querySelector('.site-header');
  const btn = document.querySelector('.menu-btn');
  if (header && btn) {
    btn.addEventListener('click', () => {
      const open = header.toggleAttribute('data-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && header.hasAttribute('data-open')) {
        header.removeAttribute('data-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  // Gece / gündüz modu
  const root = document.documentElement;
  const themeBtn = document.querySelector('.theme-btn');
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches);
  const syncTheme = () => {
    const dark = isDark();
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(dark));
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#0c0c0f' : '#f7f7f8'));
  };
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* depolama kapalı olabilir */ }
      syncTheme();
    });
    mq.addEventListener?.('change', syncTheme);
    syncTheme();
  }

  // Yazılar: kategori filtresi
  const filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    const cards = document.querySelectorAll('.post-list .post-card');
    filters.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const f = chip.dataset.filter;
      filters.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      cards.forEach((c) => (c.hidden = f !== 'all' && c.dataset.cat !== f));
    });
  }

  // İletişim formu: e-posta uygulamasında hazır taslak açar
  const form = document.getElementById('contact-form');
  if (form) {
    // ?topic=hizmet-slug ile gelindiyse konuyu önceden seç
    const topic = new URLSearchParams(location.search).get('topic');
    const opt = topic && form.querySelector(`option[data-slug="${CSS.escape(topic)}"]`);
    if (opt) opt.selected = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach((el) => {
        const bad = !el.value.trim() || (el.type === 'email' && !/^\S+@\S+\.\S+$/.test(el.value));
        el.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      const d = new FormData(form);
      const subject = `${d.get('topic')} — ${d.get('name')}`;
      const body = `${d.get('message')}\n\n—\n${d.get('name')}\n${d.get('email')}`;
      window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
