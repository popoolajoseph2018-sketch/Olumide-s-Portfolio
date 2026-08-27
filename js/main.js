// THEME TOGGLE LOGIC
const themeToggle = document.querySelector('.theme-toggle');
const themeToggleLabel = document.querySelector('.theme-toggle-label');

// Check for saved theme in local storage or default to light
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme);
    if (themeToggleLabel) themeToggleLabel.textContent = savedTheme === 'dark' ? 'Dark' : 'Light';
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        if (themeToggleLabel) themeToggleLabel.textContent = newTheme === 'dark' ? 'Dark' : 'Light';
    });
}

// Hamburger menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
  });
}

// Carousel: center-snap tracking, dot sync, and a subtle haptic tick
const carousel = document.getElementById('carousel');
const dotsWrap = document.getElementById('dots');
if (carousel && dotsWrap) {
  const dots = dotsWrap.querySelectorAll('.d');
  const cards = carousel.querySelectorAll('.card');
  const viewport = carousel.parentElement;
 
  let lastActive = 0;
  let scrollTimeout = null;
 
  const setActive = () => {
    const viewportRect = viewport.getBoundingClientRect();
    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    const viewportWidth = viewportRect.width;

    let closest = 0;
    let closestDist = Infinity;
    
    cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      
      const visibleWidth = Math.min(rect.right, viewportRect.right) - Math.max(rect.left, viewportRect.left);
      const isSignificantlyVisible = visibleWidth > rect.width * 0.3;
      
      let dist = Math.abs(cardCenter - viewportCenter);
      
      if (!isSignificantlyVisible) {
        dist += viewportWidth;
      }
      
      if (dist < closestDist) { 
        closestDist = dist; 
        closest = i; 
      }
    });

    if (closest >= dots.length) closest = dots.length - 1;
    
    dots.forEach((d, i) => d.classList.toggle('active', i === closest));

    if (closest !== lastActive) {
      lastActive = closest;
      if (navigator.vibrate) navigator.vibrate(10);
    }
  };
 
  let ticking = false;
  viewport.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        setActive();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
 
  window.addEventListener('resize', setActive);
  
  if ('onscrollend' in window) {
    viewport.addEventListener('scrollend', setActive);
  } else {
    viewport.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(setActive, 150);
    });
  }
 
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      const card = cards[i];
      if (!card) return;
      
      const cardRect = card.getBoundingClientRect();
      const viewportRect = viewport.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const viewportCenter = viewportRect.left + viewportRect.width / 2;
      const delta = cardCenter - viewportCenter;
      
      viewport.scrollTo({ 
        left: viewport.scrollLeft + delta, 
        behavior: 'smooth' 
      });
    });
  });
 
  setActive();
}

// ==========================================
// SHOTS PAGE LIGHTBOX LOGIC
// ==========================================
const shots = Array.from(document.querySelectorAll('.shot'));
const lightboxOverlay = document.querySelector('.lightbox-overlay');
const lightboxImg = document.querySelector('.lightbox-img');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-arrow.prev');
const lightboxNext = document.querySelector('.lightbox-arrow.next');
const lightboxCounter = document.querySelector('.lightbox-counter');

if (lightboxOverlay && lightboxImg && shots.length > 0) {
  let currentIndex = 0;

  const updateLightbox = () => {
    const imgSrc = shots[currentIndex].querySelector('img').src;
    lightboxImg.src = imgSrc;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${shots.length}`;
    }
  };

  const openLightbox = (index) => {
    currentIndex = index;
    updateLightbox();
    lightboxOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightboxOverlay.classList.remove('open');
    document.body.style.overflow = '';
  };

  // Targets the whole .shot div (not just the image)
  shots.forEach((shot, index) => {
    shot.addEventListener('click', () => {
      openLightbox(index);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightboxOverlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') {
      currentIndex = (currentIndex - 1 + shots.length) % shots.length;
      updateLightbox();
    }
    if (e.key === 'ArrowRight') {
      currentIndex = (currentIndex + 1) % shots.length;
      updateLightbox();
    }
  });

  if (lightboxPrev) lightboxPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + shots.length) % shots.length;
    updateLightbox();
  });

  if (lightboxNext) lightboxNext.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % shots.length;
    updateLightbox();
  });
}