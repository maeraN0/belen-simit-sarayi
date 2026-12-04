/* ==========================================================================
   Belen Simit Sarayı Kahvaltı - Max 120 FPS Akıcı JavaScript Sistemleri
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initScrollSpy();
  initMenuFilter();
  initCalculator();
  initLightbox();
  initQRModal();
  initGalleryToggle();
  initCanvas3D();
});

/* -------------------------------------------------------------------------- */
/* 1. Performanslı ScrollSpy (Reflow Önleme)                                 */
/* -------------------------------------------------------------------------- */
function initScrollSpy() {
  const links = document.querySelectorAll('.nav-link');
  const sectionEls = document.querySelectorAll('section[id]');
  if (!links.length || !sectionEls.length) return;

  let cachedSections = [];

  function updateSectionPositions() {
    cachedSections = Array.from(sectionEls).map(sec => {
      const top = sec.offsetTop;
      return {
        id: sec.getAttribute('id'),
        top: top,
        bottom: top + sec.offsetHeight
      };
    });
  }

  updateSectionPositions();

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(updateSectionPositions, 250);
  }, { passive: true });

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollPos = window.scrollY + 180;
        for (let i = 0; i < cachedSections.length; i++) {
          const sec = cachedSections[i];
          if (scrollPos >= sec.top && scrollPos < sec.bottom) {
            links.forEach(link => {
              if (link.getAttribute('href') === `#${sec.id}`) {
                if (!link.classList.contains('active')) {
                  links.forEach(l => l.classList.remove('active'));
                  link.classList.add('active');
                }
              }
            });
            break;
          }
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* -------------------------------------------------------------------------- */
/* 2. Mobil Menü                                                              */
/* -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-toggle') || document.querySelector('.mobile-toggle');
  const navLinks = document.getElementById('nav-links') || document.querySelector('.nav-links');
  const overlay = document.getElementById('mobile-overlay');

  if (!toggleBtn || !navLinks) return;

  function toggleMenu() {
    const isOpen = navLinks.classList.toggle('active');
    toggleBtn.classList.toggle('active', isOpen);
    if (overlay) overlay.classList.toggle('active', isOpen);

    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    }
  }

  function closeMenu() {
    navLinks.classList.remove('active');
    toggleBtn.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    const icon = toggleBtn.querySelector('i');
    if (icon) icon.className = 'fa-solid fa-bars';
  }

  toggleBtn.addEventListener('click', toggleMenu);
  if (overlay) overlay.addEventListener('click', closeMenu);

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}

/* -------------------------------------------------------------------------- */
/* 3. Hafif Canvas Altın Parçacık Animasyonu (120 FPS)                       */
/* -------------------------------------------------------------------------- */
function initCanvas3D() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }, { passive: true });

  const particleCount = 20;
  const particles = [];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 1,
      speedY: -(Math.random() * 0.3 + 0.1),
      speedX: (Math.random() - 0.5) * 0.2,
      opacity: Math.random() * 0.4 + 0.2
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(245, 176, 65, 0.4)';

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y += p.speedY;
      p.x += p.speedX;

      if (p.y < -10) p.y = height + 10;
      if (p.x < -10 || p.x > width + 10) p.x = Math.random() * width;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* -------------------------------------------------------------------------- */
/* 4. Menü Filtreleme                                                         */
/* -------------------------------------------------------------------------- */
function initMenuFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const menuCards = document.querySelectorAll('.menu-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      menuCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* -------------------------------------------------------------------------- */
/* 5. Kahvaltı Hesaplayıcı                                                    */
/* -------------------------------------------------------------------------- */
function initCalculator() {
  const guestSlider = document.getElementById('calc-guests');
  const guestValText = document.getElementById('calc-guests-val');
  const totalAmountText = document.getElementById('calc-total-price');
  const perPersonText = document.getElementById('calc-per-person-price');
  const optionBtns = document.querySelectorAll('.calc-option-btn');

  if (!guestSlider) return;

  const basePricePerPerson = 120;

  function calculateTotal() {
    const guests = parseInt(guestSlider.value, 10);
    if (guestValText) guestValText.textContent = `${guests} Kişi`;

    let extrasPrice = 0;
    optionBtns.forEach(btn => {
      if (btn.classList.contains('active')) {
        extrasPrice += parseInt(btn.getAttribute('data-price'), 10);
      }
    });

    const perPersonCalculated = Math.min(200, Math.max(1, Math.round(basePricePerPerson + extrasPrice / guests)));
    const totalCalculated = perPersonCalculated * guests;

    if (totalAmountText) totalAmountText.textContent = `₺${totalCalculated.toLocaleString('tr-TR')}`;
    if (perPersonText) perPersonText.textContent = `Kişi Başı Ortalama: ₺${perPersonCalculated}`;
  }

  guestSlider.addEventListener('input', calculateTotal, { passive: true });

  optionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      calculateTotal();
    });
  });

  calculateTotal();
}

/* -------------------------------------------------------------------------- */
/* 6. Modallar & Galeri                                                      */
/* -------------------------------------------------------------------------- */
function initLightbox() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('btn-close-lightbox');

  if (!lightboxModal) return;

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('img');
      if (img && lightboxImg) {
        lightboxImg.src = img.src;
        lightboxModal.classList.add('active');
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', () => lightboxModal.classList.remove('active'));
  }

  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) lightboxModal.classList.remove('active');
  });
}

function initQRModal() {
  const openBtn = document.getElementById('btn-open-qr-modal');
  const modal = document.getElementById('qr-modal');
  const closeBtn = document.getElementById('btn-close-qr-modal');

  if (!modal) return;

  if (openBtn) openBtn.addEventListener('click', () => modal.classList.add('active'));
  if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

function initGalleryToggle() {
  const btn = document.getElementById('btn-toggle-gallery');
  const hiddenItems = document.querySelectorAll('.gallery-item-hidden');
  if (!btn || !hiddenItems.length) return;

  let isExpanded = false;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    isExpanded = !isExpanded;
    hiddenItems.forEach(item => {
      if (isExpanded) {
        item.classList.add('gallery-item-visible');
      } else {
        item.classList.remove('gallery-item-visible');
      }
    });

    if (isExpanded) {
      btn.innerHTML = '<i class="fa-solid fa-chevron-up"></i> <span>Daha Az Fotoğraf Göster</span>';
    } else {
      btn.innerHTML = `<i class="fa-solid fa-images"></i> <span>Daha Fazla Fotoğraf Göster (${hiddenItems.length} Fotoğraf)</span>`;
      const gallerySec = document.getElementById('galeri');
      if (gallerySec) gallerySec.scrollIntoView({ behavior: 'smooth' });
    }
  });
}
