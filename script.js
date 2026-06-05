document.addEventListener('DOMContentLoaded', () => {
  initHero();
  initGallery();
  initProductSelection();
  initFormValidation();
  initScrollEffects();
  initCounterAnimation();
});

/* === HERO PARTICLES === */
function initHero() {
  const container = document.getElementById('hero-particles');
  if (!container) return;
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * 100 + '%';
    p.style.animationDelay = Math.random() * 6 + 's';
    p.style.animationDuration = (4 + Math.random() * 4) + 's';
    container.appendChild(p);
  }
}

/* === GALLERY === */
function initGallery() {
  const mainImg = document.getElementById('gallery-main-img');
  const thumbs = document.querySelectorAll('.gallery__thumb');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const counter = document.getElementById('gallery-counter');
  if (!mainImg || !thumbs.length) return;
  const images = Array.from(thumbs).map(t => t.querySelector('img').src);
  let currentIndex = 0;

  function updateGallery(index, animate = true) {
    currentIndex = index;
    if (animate) {
      mainImg.classList.add('fade-out');
      setTimeout(() => { mainImg.src = images[currentIndex]; mainImg.classList.remove('fade-out'); }, 250);
    } else { mainImg.src = images[currentIndex]; }
    thumbs.forEach((thumb, i) => thumb.classList.toggle('active', i === currentIndex));
    counter.textContent = `${currentIndex + 1} / ${images.length}`;
  }

  prevBtn.addEventListener('click', () => updateGallery(currentIndex === 0 ? images.length - 1 : currentIndex - 1));
  nextBtn.addEventListener('click', () => updateGallery(currentIndex === images.length - 1 ? 0 : currentIndex + 1));
  thumbs.forEach((thumb, i) => thumb.addEventListener('click', () => { if (i !== currentIndex) updateGallery(i); }));

  document.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') prevBtn.click(); if (e.key === 'ArrowRight') nextBtn.click(); });

  let touchStartX = 0;
  const galleryMain = document.querySelector('.gallery__main');
  if (galleryMain) {
    galleryMain.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    galleryMain.addEventListener('touchend', e => { const diff = touchStartX - e.changedTouches[0].screenX; if (Math.abs(diff) > 50) diff > 0 ? nextBtn.click() : prevBtn.click(); }, { passive: true });
  }
  updateGallery(0, false);
}

/* === PRODUCT SELECTION === */
function initProductSelection() {
  const options = document.querySelectorAll('.product-option');
  const submitBtn = document.getElementById('order-submit-btn');
  const btnText = document.getElementById('order-btn-text');
  const btnIcon = document.getElementById('order-btn-icon');
  let selectedProduct = null;

  options.forEach(option => {
    option.addEventListener('click', () => {
      const isSelected = option.classList.contains('selected');
      options.forEach(o => o.classList.remove('selected'));
      if (isSelected) { selectedProduct = null; updateButton(false); }
      else { option.classList.add('selected'); selectedProduct = option.dataset.product; updateButton(true); }
    });
  });

  function updateButton(hasProduct) {
    if (hasProduct) {
      btnText.textContent = 'Thanh Toán'; btnIcon.textContent = '💳';
      submitBtn.classList.remove('order__submit-btn--consult'); submitBtn.classList.add('order__submit-btn--checkout');
    } else {
      btnText.textContent = 'Tư Vấn'; btnIcon.textContent = '💬';
      submitBtn.classList.remove('order__submit-btn--checkout'); submitBtn.classList.add('order__submit-btn--consult');
    }
  }

  const form = document.getElementById('order-form');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      data.selectedProduct = selectedProduct;
      data.action = selectedProduct ? 'checkout' : 'consult';
      console.log('Form submitted:', data);
      submitBtn.style.pointerEvents = 'none';
      const originalText = btnText.textContent;
      btnText.textContent = 'Đã gửi thành công! ✓';
      setTimeout(() => { btnText.textContent = originalText; submitBtn.style.pointerEvents = 'auto'; }, 3000);
    });
  }
}

/* === FORM VALIDATION === */
function initFormValidation() {
  const inputs = document.querySelectorAll('.form__input[required], .form__textarea[required]');
  inputs.forEach(input => {
    input.addEventListener('blur', () => { input.style.borderColor = input.value.trim() ? '#d4e0c8' : '#d32f2f'; });
    input.addEventListener('input', () => { if (input.value.trim()) input.style.borderColor = '#7a9c59'; });
  });
  const phoneInput = document.getElementById('customer-phone');
  if (phoneInput) phoneInput.addEventListener('input', e => { e.target.value = e.target.value.replace(/[^0-9+]/g, ''); });
}

/* === SCROLL EFFECTS === */
function initScrollEffects() {
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const floatingCta = document.getElementById('floating-cta');
  const fadeElements = document.querySelectorAll('.fade-up');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (scrollTopBtn) scrollTopBtn.classList.toggle('visible', y > 400);
    if (floatingCta) floatingCta.classList.toggle('visible', y > 600);
  });

  if (scrollTopBtn) scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.15 });
  fadeElements.forEach(el => observer.observe(el));
}

/* === COUNTER ANIMATION === */
function initCounterAnimation() {
  const counters = document.querySelectorAll('.hero__stat-number');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const start = performance.now();
        function update(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.floor(eased * target).toLocaleString();
          if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

/* === COMBO SELECTION FROM PRICING === */
function selectCombo(comboId) {
  const orderSection = document.getElementById('dat-hang');
  if (orderSection) {
    orderSection.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => {
      const optionMap = { combo1: 'option-serum', combo2: 'option-combo', combo3: 'option-combo' };
      const optionEl = document.getElementById(optionMap[comboId] || 'option-combo');
      if (optionEl) optionEl.click();
    }, 600);
  }
}
