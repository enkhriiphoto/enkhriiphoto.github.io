'use strict';

/* =========================================
   САЙТЫН ТЕКСТ, ФОНТ (админаас засагддаг)
   data/text/*.json файлуудаас уншина.
   Файл олдохгүй бол HTML дэх анхны текст хэвээр харагдана.
   ========================================= */

(function () {
  const SECTIONS = ['header', 'hero', 'services', 'portfolio', 'about', 'contact', 'footer'];

  // Google Fonts дээрх боломжит жин (weight)
  const FONTS = {
    'Playfair Display': { weights: '400;500;600;700', fallback: 'serif' },
    'Cormorant Garamond': { weights: '400;500;600;700', fallback: 'serif' },
    'Lora': { weights: '400;500;600;700', fallback: 'serif' },
    'Noto Serif': { weights: '400;500;600;700', fallback: 'serif' },
    'PT Serif': { weights: '400;700', fallback: 'serif' },
    'Montserrat': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Roboto': { weights: '400;500;700', fallback: 'sans-serif' },
    'Open Sans': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Noto Sans': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Raleway': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Nunito': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Comfortaa': { weights: '400;500;600;700', fallback: 'sans-serif' },
    'Marck Script': { weights: '', fallback: 'cursive' },
    'Caveat': { weights: '400;500;600;700', fallback: 'cursive' },
    'Pacifico': { weights: '', fallback: 'cursive' }
  };

  function setText(el, text) {
    const lines = String(text).trim().split(/\r?\n/);

    el.replaceChildren();

    lines.forEach((line, i) => {
      if (i > 0) el.append(document.createElement('br'));
      el.append(document.createTextNode(line));
    });
  }

  function fontSize(px) {
    const x = Number(px);

    if (!x || x < 8) return '';

    // Жижиг текст тогтмол, том гарчиг жижиг дэлгэц дээр өөрөө багасна
    if (x <= 20) return x + 'px';

    const min = Math.max(20, Math.round(x * 0.55));
    return 'clamp(' + min + 'px, ' + (x / 14.4).toFixed(3) + 'vw, ' + x + 'px)';
  }

  function applyOne(el, cfg) {
    if (!el || !cfg) return;

    if (typeof cfg.text === 'string' && cfg.text.trim() !== '') {
      setText(el, cfg.text);
    }

    if (cfg.font && cfg.font !== 'default' && FONTS[cfg.font]) {
      el.style.fontFamily = '"' + cfg.font + '", ' + FONTS[cfg.font].fallback;
    }

    if (cfg.weight && cfg.weight !== 'default') {
      el.style.fontWeight = String(cfg.weight);
    }

    const size = fontSize(cfg.size);
    if (size) el.style.fontSize = size;

    if (cfg.color && /^#[0-9a-fA-F]{3,8}$/.test(cfg.color)) {
      el.style.color = cfg.color;
    }
  }

  function loadFonts(names) {
    const families = [...new Set(names)]
      .filter(n => FONTS[n])
      .map(n => {
        const f = FONTS[n];
        const name = n.replace(/ /g, '+');
        return 'family=' + name + (f.weights ? ':wght@' + f.weights : '');
      });

    if (!families.length) return;

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?' + families.join('&') + '&display=swap';
    document.head.appendChild(link);
  }

  if (window.siteLoad) window.siteLoad.add();

  Promise.all(
    SECTIONS.map(name =>
      fetch('data/text/' + name + '.json', { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : {}))
        .catch(() => ({}))
    )
  ).then(parts => {
    const all = Object.assign({}, ...parts);
    const used = [];

    document.querySelectorAll('[data-edit]').forEach(el => {
      const cfg = all[el.dataset.edit];

      if (cfg && cfg.font && cfg.font !== 'default') used.push(cfg.font);

      applyOne(el, cfg);
    });

    loadFonts(used);
  }).catch(() => {}).then(() => {
    if (window.siteLoad) window.siteLoad.done();
  });
})();
