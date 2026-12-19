'use strict';
/* Enkhrii Photo: цаг захиалгын картын үнэ, зураг, нэрийг JSON-оос уншина. */
(async function () {
  const bookingDialog = document.getElementById('bookingDialog');
  const apply = (key, cfg) => {
    if (!cfg || typeof cfg !== 'object') return;
    for (const [field, prop] of [['name','textContent'],['description','textContent'],['price','textContent']]) {
      const target = document.querySelector(`[data-booking-${field}="${key}"]`);
      if (target && typeof cfg[field] === 'string') target[prop] = cfg[field];
    }
    const img = document.querySelector(`[data-booking-image="${key}"]`);
    if (img && typeof cfg.image === 'string' &&
        /^(?!\/)(?!.*\.\.\/)[A-Za-z0-9_./-]+\.(png|jpe?g|webp|gif)$/i.test(cfg.image)) {
      img.src = cfg.image;
      img.alt = cfg.name || key;
    }
  };
  try {
    const response = await fetch('data/booking.json', {cache: 'no-store'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const config = await response.json();
    ['maternity','newborn'].forEach(k => apply(k, config[k]));
  } catch (err) {
    console.error('Захиалгын үнэ/зураг ачаалагдсангүй:', err);
    if (bookingDialog) {
      const notice = bookingDialog.querySelector('#bookingError');
      if (notice) notice.textContent = 'Үйлчилгээний мэдээлэл ачаалагдсангүй. Хуудсаа шинэчилнэ үү.';
    }
  }
})();
