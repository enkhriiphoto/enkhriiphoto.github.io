'use strict';

/* ============================================================
   ENKHRII PHOTO - CONTENT LOADER
   Админаас зассан текст, фонтыг data/text/*.json файлаас уншина.
   Бүх JSON боловсруулж дууссаны дараа хуудсыг харуулна.
   ============================================================ */

(function () {
  const SECTIONS = [
    'header', 'hero', 'services', 'portfolio',
    'about', 'contact', 'footer'
  ];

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

  // Сайтын JS-ийн ачаалалтын төлөв: заавал нэг удаа л нээнэ.
  let revealed = false;
  function revealContent() {
    if (revealed) return;
    revealed = true;
    if (typeof window.enkhriiReady === 'function') {
      window.enkhriiReady();
    } else {
      // HEAD дэх функц байхгүй хувилбарт ч сайт нуугдаж үлдэхгүй.
      document.documentElement.classList.remove('js-loading', 'content-error');
      document.documentElement.classList.add('site-ready');
    }
  }

  function setText(el, text) {
    const lines = String(text).trim().split(/\r?\n/);
    el.replaceChildren();
    lines.forEach((line, index) => {
      if (index > 0) el.append(document.createElement('br'));
      el.append(document.createTextNode(line));
    });
  }

  function fontSize(px) {
    const n = Number(px);
    if (!Number.isFinite(n) || n < 8 || n > 300) return '';
    if (n <= 20) return n + 'px';
    const min = Math.max(20, Math.round(n * 0.55));
    return `clamp(${min}px, ${(n / 14.4).toFixed(3)}vw, ${n}px)`;
  }

  function applyOne(el, cfg) {
    if (!el || !cfg || typeof cfg !== 'object') return;

    if (typeof cfg.text === 'string' && cfg.text.trim() !== '') {
      setText(el, cfg.text);
    }
    if (cfg.font && cfg.font !== 'default' && FONTS[cfg.font]) {
      el.style.fontFamily = `"${cfg.font}", ${FONTS[cfg.font].fallback}`;
    }
    if (cfg.weight && cfg.weight !== 'default' &&
        /^(400|500|600|700)$/.test(String(cfg.weight))) {
      el.style.fontWeight = String(cfg.weight);
    }
    const size = fontSize(cfg.size);
    if (size) el.style.fontSize = size;
    if (typeof cfg.color === 'string' &&
        /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(cfg.color)) {
      el.style.color = cfg.color;
    }
  }

  function loadFonts(fontNames) {
    const families = [...new Set(fontNames)]
      .filter(name => Object.prototype.hasOwnProperty.call(FONTS, name))
      .map(name => {
        const font = FONTS[name];
        return 'family=' + name.replace(/ /g, '+') +
          (font.weights ? ':wght@' + font.weights : '');
      });

    if (!families.length) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    // Зөв URL. HTML a таг энд оруулахгүй.
    link.href = 'https://fonts.googleapis.com/css2?' +
      families.join('&') + '&display=swap';
    document.head.appendChild(link);
  }

  async function loadSection(name) {
    try {
      const response = await fetch(`data/text/${name}.json`, {
        cache: 'no-store'
      });
      if (!response.ok) {
        console.warn(`Текстийн файл олдсонгүй: ${name}.json (${response.status})`);
        return {};
      }
      const data = await response.json();
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (error) {
      console.warn(`Текст уншихад алдаа: ${name}.json`, error);
      return {};
    }
  }

  async function loadMedia() {
    try {
      const response = await fetch('data/media.json', {cache: 'no-store'});
      if (!response.ok) return;
      const media = await response.json();
      document.querySelectorAll('[data-media]').forEach(el => {
        const value = media[el.dataset.media];
        if (typeof value !== 'string' || !value.trim()) return;
        // Only relative asset paths. Do not permit arbitrary scriptable URL schemes.
        if (/^(?!\/)(?!.*\.\.\/)[a-zA-Z0-9_./-]+\.(?:png|jpg|jpeg|webp|gif)$/i.test(value)) {
          if (el.tagName === 'IMG') el.src = value;
          else el.style.backgroundImage = `url("${value}")`;
        }
      });
    } catch (error) {
      console.warn('Зургийн тохиргоо уншигдсангүй:', error);
    }
  }

  // Сайтын лого (data/logo.json — админаас солигдоно)
  async function loadLogo() {
    try {
      const response = await fetch('data/logo.json', { cache: 'no-store' });
      if (!response.ok) return;

      const data = await response.json();

      // Логоны өндөр (px) — админаас тохируулна
      const height = Number(data && data.height);

      if (Number.isFinite(height) && height >= 20 && height <= 160) {
        document.documentElement.style.setProperty('--logo-height', height + 'px');
      }

      const img = document.getElementById('siteLogo');
      const lightboxLogo = document.getElementById('lightboxLogo');
      const value = data && typeof data.logo === 'string' ? data.logo.trim() : '';
      const path = value.replace(/^\/+/, '');

      if (!img || !path || path.includes('..') ||
          !/^[^\\:?#]+\.(?:png|jpe?g|webp|gif)$/i.test(path)) return;

      const src = encodeURI(path);

      if (img.getAttribute('src') !== src) {
        img.src = src;
        if (lightboxLogo) lightboxLogo.src = src;
        // Зураг бэлэн болтол хүлээнэ (хуучин лого түр харагдахаас сэргийлнэ)
        await Promise.race([
          img.decode().catch(() => {}),
          new Promise(resolve => setTimeout(resolve, 1500))
        ]);
      }
    } catch (error) {
      console.warn('Лого уншигдсангүй:', error);
    }
  }

  async function loadAllContent() {
    try {
      // Бүх хэсгийг зэрэг татаж, бүгд хариу өгсний дараа шинэчилнэ.
      const [parts] = await Promise.all([
        Promise.all(SECTIONS.map(loadSection)),
        loadMedia(),
        loadLogo()
      ]);
      const merged = Object.assign({}, ...parts);
      const usedFonts = [];

      document.querySelectorAll('[data-edit]').forEach(el => {
        const key = el.dataset.edit;
        const cfg = Object.prototype.hasOwnProperty.call(merged, key)
          ? merged[key] : null;
        if (cfg && cfg.font && cfg.font !== 'default') {
          usedFonts.push(cfg.font);
        }
        applyOne(el, cfg);
      });

      loadFonts(usedFonts);
    } catch (error) {
      console.error('Enkhrii Photo: контент боловсруулахад алдаа гарлаа.', error);
      // Алдаатай байсан ч бүх хуудсыг үүрд хоосон үлдээхгүй.
      // Хуучин текст харагдахгүйн тулд HTML fallback-уудыг мөн шинэ байлгах ёстой.
    } finally {
      revealContent();
    }
  }

  // defer-тэй холбогдсон үед DOM аль хэдийн бэлэн байдаг.
  // async эсвэл head-т холбогдсон тоххиолдлыг ч дэмжинэ.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadAllContent, { once: true });
  } else {
    loadAllContent();
  }
})();
