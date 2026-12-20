
'use strict';

/* =========================================
   ENKHRII PHOTO - WEB3FORMS
   ========================================= */

const WEB3FORMS_ACCESS_KEY = 'cb67a71c-35db-4f8c-bbd8-6db3b35b06bf';
const FORM_ENDPOINT = 'https://api.web3forms.com/submit';
const WEBSITE_URL = 'https://enkhriiphoto.github.io/';

async function sendToStudio(fields) {
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    from_name: 'Enkhrii Photo Website',
    botcheck: '',
    ...fields
  };

  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok || data.success !== true) {
    throw new Error(data.message || 'Хүсэлт илгээхэд алдаа гарлаа.');
  }

  return data;
}

// Facebook fbclid цэвэрлэх
const cleanUrl = new URL(window.location.href);

if (cleanUrl.searchParams.has('fbclid')) {
  cleanUrl.searchParams.delete('fbclid');

  window.history.replaceState(
    {},
    document.title,
    cleanUrl.pathname + cleanUrl.search + cleanUrl.hash
  );
}

// Гар утасны цэс
const navLinks = document.getElementById('navLinks');
const toggle = document.getElementById('menuToggle');

if (navLinks && toggle) {
  toggle.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('open');
    toggle.textContent = opened ? '×' : '☰';
    toggle.setAttribute('aria-expanded', String(opened));
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.textContent = '☰';
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Он
const year = document.getElementById('year');
if (year) year.textContent = '2026';

// =========================================
// ГАЛЕРЕЙ
// =========================================

const defaultPhotos = [
  { src: 'images/couple.png', type: 'maternity', title: 'Maternity Couple' },
  { src: 'images/newborn.png', type: 'newborn', title: 'Newborn Portrait' },
  { src: 'images/maternity.png', type: 'maternity', title: 'Maternity Fine Art' },
  { src: 'images/family.png', type: 'family', title: 'Family Portrait' },
  { src: 'images/hero.png', type: 'maternity', title: 'Maternity Studio' },
  { src: 'images/newborn.png', type: 'newborn', title: 'Soft Newborn' },
  { src: 'images/family.png', type: 'family', title: 'New Family' },
  { src: 'images/couple.png', type: 'maternity', title: 'Expecting Parents' }
];

// Анхны байдлаар хоосон. data/photos.json ачаалагдсаны дараа зураг гарна
let photos = [];

let filter = 'all';
let page = 0;

// Томруулсан зургийн цонх
let lightboxList = [];
let lightboxIndex = 0;

function showLightboxPhoto() {
  const big = document.getElementById('largeImage');
  const title = document.getElementById('lightboxTitle');
  const count = document.getElementById('lightboxCount');
  const p = lightboxList[lightboxIndex];

  if (!p || !big || !title) return;

  big.src = p.src;
  big.alt = p.title;
  title.textContent = p.title;

  if (count) {
    count.textContent = (lightboxIndex + 1) + ' / ' + lightboxList.length;
  }

  // Нэг л зураг байвал сумыг нууна
  const single = lightboxList.length < 2;
  document.getElementById('lightboxPrev')?.toggleAttribute('hidden', single);
  document.getElementById('lightboxNext')?.toggleAttribute('hidden', single);
}

function openLightbox(list, index) {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  lightboxList = list;
  lightboxIndex = index;
  showLightboxPhoto();

  if (!lightbox.open) lightbox.showModal();
}

function stepLightbox(direction) {
  if (!lightboxList.length) return;

  lightboxIndex =
    (lightboxIndex + direction + lightboxList.length) % lightboxList.length;

  showLightboxPhoto();
}

document.getElementById('lightboxPrev')?.addEventListener('click', () => stepLightbox(-1));
document.getElementById('lightboxNext')?.addEventListener('click', () => stepLightbox(1));

document.addEventListener('keydown', e => {
  if (!document.getElementById('lightbox')?.open) return;

  if (e.key === 'ArrowLeft') stepLightbox(-1);
  if (e.key === 'ArrowRight') stepLightbox(1);
});

// Цонхны гадна дарахад хаах, утсан дээр хуруугаа шудрахад зураг солих
const lightboxEl = document.getElementById('lightbox');

if (lightboxEl) {
  lightboxEl.addEventListener('click', e => {
    if (e.target === lightboxEl) lightboxEl.close();
  });

  let touchStartX = null;

  lightboxEl.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  lightboxEl.addEventListener('touchend', e => {
    if (touchStartX === null) return;

    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;

    if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
}

const gallery = document.getElementById('gallery');
const dots = document.getElementById('dots');

function renderGallery() {
  if (!gallery || !dots) return;

  const list = photos.filter(p => filter === 'all' || p.type === filter);
  const perPage = window.innerWidth <= 760 ? 4 : 8;
  const count = Math.max(1, Math.ceil(list.length / perPage));

  page = (page + count) % count;
  gallery.replaceChildren();

  list.slice(page * perPage, (page + 1) * perPage).forEach(p => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'photo-card';
    b.setAttribute('aria-label', p.title + ' томруулах');

    const img = document.createElement('img');
    img.src = p.src;
    img.alt = p.title;
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.textContent = p.title;

    b.append(img, label);

    const indexInList = list.indexOf(p);

    b.addEventListener('click', () => openLightbox(list, indexInList));

    gallery.appendChild(b);
  });

  dots.replaceChildren();

  for (let i = 0; i < count; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'dot' + (page === i ? ' active' : '');
    b.setAttribute('aria-label', (i + 1) + '-р хуудас');

    b.addEventListener('click', () => {
      page = i;
      renderGallery();
    });

    dots.append(b);
  }

  const prev = document.getElementById('prev');
  const next = document.getElementById('next');

  if (prev) prev.disabled = count === 1;
  if (next) next.disabled = count === 1;
}

function chooseFilter(value) {
  filter = value;
  page = 0;

  document.querySelectorAll('[data-filter]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.filter === value));
  });

  renderGallery();
}

document.querySelectorAll('[data-filter]').forEach(b => {
  b.addEventListener('click', () => chooseFilter(b.dataset.filter));
});

document.querySelectorAll('[data-filter-link]').forEach(a => {
  a.addEventListener('click', () => chooseFilter(a.dataset.filterLink));
});

if (gallery && dots) {
  const prevButton = document.getElementById('prev');
  const nextButton = document.getElementById('next');
  const closeButton = document.getElementById('closeLightbox');

  if (prevButton) {
    prevButton.addEventListener('click', () => {
      page--;
      renderGallery();
    });
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      page++;
      renderGallery();
    });
  }

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      document.getElementById('lightbox')?.close();
    });
  }

  renderGallery();
}

// Хуудас ачаалах төлөвийг хянах (зураг, текст бэлэн болтол түр нууна)
const loadState = window.siteLoad || { add() {}, done() {} };

// Нүүр хуудасны гол зургийг data/site.json файлаас ачаалах
loadState.add();
fetch('data/site.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(data => {
    const heroPhoto = document.querySelector('.hero-photo');

    if (heroPhoto && data && data.hero_image) {
      heroPhoto.style.backgroundImage = 'url("' + encodeURI(data.hero_image) + '")';
    }
  })
  .catch(() => {
    // Файл олдохгүй бол CSS дэх анхны зураг хэвээр харагдана
  })
  .then(() => loadState.done());

// "Бидний тухай" хэсгийн зургийг data/about.json файлаас ачаалах
loadState.add();
fetch('data/about.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(data => {
    const aboutImage = document.getElementById('aboutImage');

    if (aboutImage && data && data.about_image) {
      aboutImage.src = encodeURI(data.about_image);
    }
  })
  .catch(() => {
    // Файл олдохгүй бол HTML дэх анхны зураг хэвээр харагдана
  })
  .then(() => loadState.done());

// "Бидний үйлчилгээ" хэсгийн зургуудыг data/services.json файлаас ачаалах
loadState.add();
fetch('data/services.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(data => {
    document.querySelectorAll('.service-card').forEach(card => {
      const key = card.querySelector('[data-filter-link]')?.dataset.filterLink;
      const img = card.querySelector('img');

      if (key && img && data && data[key]) {
        img.src = encodeURI(data[key]);
      }
    });
  })
  .catch(() => {
    // Файл олдохгүй бол HTML дэх анхны зургууд хэвээр харагдана
  })
  .then(() => loadState.done());

// Зургуудыг data/photos.json (админ хуудаснаас засагддаг) файлаас ачаалах
loadState.add();
fetch('data/photos.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(data => {
    photos = data && Array.isArray(data.photos) && data.photos.length
      ? data.photos
      : defaultPhotos;
  })
  .catch(() => {
    // Файл олдохгүй бол анхны жагсаалтыг ашиглана
    photos = defaultPhotos;
  })
  .then(() => {
    renderGallery();
    loadState.done();
  });

let lastMobile = window.innerWidth <= 760;

window.addEventListener('resize', () => {
  const mobile = window.innerWidth <= 760;

  if (mobile !== lastMobile) {
    page = 0;
    lastMobile = mobile;
    renderGallery();
  }
});

// =========================================
// ЦАГ ЗАХИАЛГА
// =========================================

const book = document.getElementById('bookingDialog');
const bookingForm = document.getElementById('bookingForm');
const dateInput = document.getElementById('bookingDate');

let step = 1;
let sendingBooking = false;

// =========================================
// ЗАХИАЛГЫН ҮЙЛЧИЛГЭЭ, ҮНЭ, ЗУРАГ (data/booking.json)
// =========================================

const defaultBooking = {
  services: [
    {
      title: 'Maternity зураг авалт',
      description: 'Жирэмсний фото сесс',
      price: '₮350,000-аас*',
      image: 'images/maternity.png'
    },
    {
      title: 'Newborn зураг авалт',
      description: 'Нярайн фото сесс',
      price: '₮450,000-аас*',
      image: 'images/newborn.png'
    }
  ],
  addons: [],
  times: ['10:00', '12:00', '14:00', '16:00']
};

let bookingData = defaultBooking;

function safeImagePath(value) {
  if (typeof value !== 'string') return '';

  const path = value.trim().replace(/^\/+/, '');

  if (!/^[^\\:?#]+\.(?:png|jpe?g|webp|gif)$/i.test(path)) return '';
  if (path.includes('..')) return '';

  return encodeURI(path);
}

function renderTimeOptions() {
  const select = document.getElementById('bookingTime');

  if (!select) return;

  // Эхний "Цаг сонгох" сонголтыг үлдээж, бусдыг дахин үүсгэнэ
  while (select.options.length > 1) {
    select.remove(1);
  }

  bookingData.times.forEach(time => {
    const option = document.createElement('option');
    option.value = time;
    option.textContent = time;
    select.append(option);
  });
}

function renderBookingChoices() {
  renderTimeOptions();

  const serviceBox = document.getElementById('serviceChoices');
  const addonBox = document.getElementById('addonBox');
  const addonList = document.getElementById('addonChoices');

  if (!serviceBox) return;

  serviceBox.replaceChildren();

  bookingData.services.forEach((item, index) => {
    if (!item || !item.title) return;

    const label = document.createElement('label');
    label.className = 'choice';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'service';
    input.value = item.title;
    input.checked = index === 0;

    const img = document.createElement('img');
    const src = safeImagePath(item.image);
    img.alt = '';

    if (src) {
      img.src = src;
    } else {
      img.hidden = true;
    }

    const text = document.createElement('span');
    const strong = document.createElement('strong');
    strong.textContent = item.title;
    text.append(strong);

    if (item.description) {
      text.append(document.createTextNode(item.description));
    }

    if (item.price) {
      text.append(document.createElement('br'));

      const price = document.createElement('b');
      price.textContent = item.price;
      text.append(price);
    }

    label.append(input, img, text);
    serviceBox.append(label);
  });

  // Нэмэлт үйлчилгээ
  if (addonBox && addonList) {
    addonList.replaceChildren();

    const addons = bookingData.addons.filter(a => a && a.title);

    addons.forEach(item => {
      const label = document.createElement('label');
      label.className = 'addon';

      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'addons';
      input.value = item.title;

      const name = document.createElement('span');
      name.textContent = item.title;

      label.append(input, name);

      if (item.price) {
        const price = document.createElement('b');
        price.textContent = item.price;
        label.append(price);
      }

      addonList.append(label);
    });

    addonBox.classList.toggle('hidden', addons.length === 0);
  }
}

function selectedBookingInfo(formData) {
  const service = bookingData.services.find(s => s.title === formData.get('service'));
  const chosenAddons = formData.getAll('addons');

  const addonText = chosenAddons.map(title => {
    const a = bookingData.addons.find(x => x.title === title);
    return a && a.price ? title + ' (' + a.price + ')' : title;
  });

  return {
    price: service && service.price ? service.price : '',
    addons: addonText.join(', ')
  };
}

fetch('data/booking.json', { cache: 'no-store' })
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(data => {
    if (data && Array.isArray(data.services) && data.services.length) {
      bookingData = {
        services: data.services,
        addons: Array.isArray(data.addons) ? data.addons : [],
        times: Array.isArray(data.times) && data.times.length
          ? data.times
              .map(t => String(t).trim())
              .filter(t => t && t.length <= 20)
          : defaultBooking.times
      };
    }
  })
  .catch(() => {
    // Файл олдохгүй бол анхны үйлчилгээнүүд харагдана
  })
  .then(() => {
    if (!book || !book.open) renderBookingChoices();
  });

const today = () => {
  const n = new Date();

  return new Date(n.getTime() - n.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

if (dateInput) dateInput.min = today();

// Амжилтын мэдэгдлийг Form дотор үүсгэх
let bookingSuccess = document.getElementById('bookingSuccess');

if (bookingForm && !bookingSuccess) {
  bookingSuccess = document.createElement('div');
  bookingSuccess.id = 'bookingSuccess';
  bookingSuccess.hidden = true;

  bookingSuccess.style.cssText = `
    display: none;
    padding: 25px 20px;
    margin: 25px 0;
    background: #edf7ef;
    border: 1px solid #b8d9bf;
    border-radius: 8px;
    color: #246b38;
    font-size: 16px;
    line-height: 1.8;
    text-align: center;
  `;

  bookingForm.appendChild(bookingSuccess);
}

function resetBookingSuccess() {
  if (bookingSuccess) {
    bookingSuccess.hidden = true;
    bookingSuccess.style.display = 'none';
    bookingSuccess.textContent = '';
  }

  for (let i = 1; i <= 4; i++) {
    document.getElementById('step' + i)?.classList.remove('hidden');
  }

  document.getElementById('backBtn')?.classList.remove('hidden');
  document.getElementById('nextBtn')?.classList.remove('hidden');
}

function showBookingSuccess() {
  // Алхам бүрийг нуух
  for (let i = 1; i <= 4; i++) {
    document.getElementById('step' + i)?.classList.add('hidden');
  }

  // Алхамын тэмдэглэгээнүүдийг идэвхгүй болгох
  document.querySelectorAll('.step').forEach(el => {
    el.classList.remove('active');
  });

  // Буцах болон илгээх товчийг нуух
  document.getElementById('backBtn')?.classList.add('hidden');
  document.getElementById('nextBtn')?.classList.add('hidden');

  // Амжилтын мэдэгдэл
  if (bookingSuccess) {
    bookingSuccess.textContent =
      '✓ Таны цаг захиалах хүсэлт амжилттай илгээгдлээ! Студиас баталгаажуулж тантай холбогдоно.';

    bookingSuccess.hidden = false;
    bookingSuccess.style.display = 'block';
  }
}

function showStep(n) {
  step = n;

  for (let i = 1; i <= 4; i++) {
    document.getElementById('step' + i)?.classList.toggle('hidden', i !== step);
  }

  document.querySelectorAll('.step').forEach((element, index) => {
    element.classList.toggle('active', index === n - 1);
  });

  const back = document.getElementById('backBtn');
  const next = document.getElementById('nextBtn');
  const error = document.getElementById('bookingError');

  if (back) {
    back.classList.remove('hidden');
    back.textContent = n === 1 ? 'Хаах' : 'Буцах';
  }

  if (next) {
    next.classList.remove('hidden');
    next.textContent = n === 4 ? 'Хүсэлт илгээх ↗' : 'Үргэлжлүүлэх →';
  }

  if (error) error.textContent = '';
}

if (book && bookingForm) {

  // Захиалга нээх
  document.querySelectorAll('[data-book]').forEach(b => {
    b.addEventListener('click', () => {
      if (sendingBooking) return;

      bookingForm.reset();
      renderBookingChoices();
      resetBookingSuccess();

      if (dateInput) dateInput.min = today();

      showStep(1);
      book.showModal();

      if (navLinks && toggle) {
        navLinks.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = '☰';
      }
    });
  });

  // Хаах товч
  const closeButton = document.querySelector('[data-close-book]');

  if (closeButton) {
    closeButton.addEventListener('click', () => {
      if (!sendingBooking) {
        book.close();
      }
    });
  }

  // Буцах товч
  const backButton = document.getElementById('backBtn');

  if (backButton) {
    backButton.addEventListener('click', () => {
      if (sendingBooking) return;

      if (step === 1) {
        book.close();
      } else {
        showStep(step - 1);
      }
    });
  }

  // Үргэлжлүүлэх / Илгээх товч
  const nextButton = document.getElementById('nextBtn');

  if (nextButton) {
    nextButton.addEventListener('click', async () => {
      if (sendingBooking) return;

      const err = document.getElementById('bookingError');

      if (!err) return;

      err.textContent = '';

      const timeField = document.getElementById('bookingTime');

      // Огноо, цаг шалгах
      if (step === 2 && (
        !dateInput?.value ||
        dateInput.value < today() ||
        !timeField?.value
      )) {
        err.textContent = 'Огноо болон цаг сонгоно уу.';
        return;
      }

      // Хэрэглэгчийн мэдээлэл шалгах
      if (step === 3) {
        for (const id of ['clientName', 'clientPhone', 'clientEmail']) {
          const el = document.getElementById(id);

          if (!el || !el.checkValidity()) {
            el?.reportValidity();
            return;
          }
        }
      }

      // =====================================
      // 4-р алхам: ЗАХИАЛГА ИЛГЭЭХ
      // =====================================

      if (step === 4) {
        const d = new FormData(bookingForm);
        const picked = selectedBookingInfo(d);

        sendingBooking = true;
        nextButton.disabled = true;
        nextButton.textContent = 'Илгээж байна...';

        try {
          await sendToStudio({
            subject: 'Enkhrii Photo - Цаг захиалах хүсэлт',
            email: d.get('email') || d.get('clientEmail'),

            'Үйлчилгээ': d.get('service'),
            'Үнэ': picked.price || '-',
            'Нэмэлт үйлчилгээ': picked.addons || '-',
            'Огноо': d.get('date'),
            'Цаг': d.get('time'),
            'Нэр': d.get('clientName'),
            'Утас': d.get('phone') || d.get('clientPhone'),
            'Имэйл': d.get('email') || d.get('clientEmail'),
            'Тайлбар': d.get('note') || '-',
            'Сайт': WEBSITE_URL
          });

          // Амжилттай илгээгдсэн
          bookingForm.reset();

          // Тусдаа alert цонх гаргахгүй
          // Захиалгын Form дотор мэдэгдэл харуулна
          showBookingSuccess();

        } catch (e) {
          err.textContent =
            e.message || 'Сүлжээний алдаа. Дахин оролдоно уу.';

        } finally {
          sendingBooking = false;
          nextButton.disabled = false;
          nextButton.textContent = 'Хүсэлт илгээх ↗';
        }

        return;
      }

      // =====================================
      // 3-р алхам: ЗАХИАЛГЫН МЭДЭЭЛЭЛ
      // =====================================

      if (step === 3) {
        const d = new FormData(bookingForm);
        const picked = selectedBookingInfo(d);
        const summary = document.getElementById('summary');

        if (summary) {
          summary.replaceChildren();

          [
            ['Үйлчилгээ', d.get('service')],
            ['Үнэ', picked.price],
            ['Нэмэлт үйлчилгээ', picked.addons],
            ['Огноо', d.get('date')],
            ['Цаг', d.get('time')],
            ['Нэр', d.get('clientName')],
            ['Утас', d.get('phone') || d.get('clientPhone')],
            ['Имэйл', d.get('email') || d.get('clientEmail')]
          ].forEach(([k, v]) => {
            if (!v && (k === 'Үнэ' || k === 'Нэмэлт үйлчилгээ')) return;

            const p = document.createElement('p');
            const b = document.createElement('strong');

            b.textContent = k + ': ';

            p.append(b, document.createTextNode(v || ''));
            summary.append(p);
          });
        }
      }

      showStep(step + 1);
    });
  }
}

// =========================================
// ХОЛБОО БАРИХ FORM
// =========================================

const contactForm = document.getElementById('contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    if (!contactForm.reportValidity()) return;

    const d = new FormData(contactForm);
    const feedback = document.getElementById('contactFeedback');
    const btn = contactForm.querySelector('button[type="submit"]');

    if (!btn || !feedback) return;

    btn.disabled = true;
    feedback.textContent = 'Илгээж байна...';

    try {
      await sendToStudio({
        subject: 'Enkhrii Photo - Сайтаас ирсэн зурвас',
        email: d.get('email') || d.get('clientEmail'),

        'Нэр': d.get('name'),
        'Имэйл': d.get('email') || d.get('clientEmail'),
        'Зурвас': d.get('message'),
        'Сайт': WEBSITE_URL
      });

      feedback.textContent = 'Таны зурвасыг амжилттай илгээлээ!';
      feedback.className = 'success';

      contactForm.reset();

    } catch (error) {
      feedback.textContent =
        error.message || 'Илгээхэд алдаа гарлаа.';

      feedback.className = 'error';

    } finally {
      btn.disabled = false;
    }
  });
}

// Үндсэн скрипт ажиллаж дууссан
loadState.done();
