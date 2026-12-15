// Menu mobile et navigation
const menuButton = document.querySelector('.menu-button');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-links a');

menuButton?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

navItems.forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

// Smooth scroll déjà géré par CSS, mais on garde un fallback JS pour les ancres
navItems.forEach((link) => {
  link.addEventListener('click', (event) => {
    const targetId = link.getAttribute('href');
    if (targetId?.startsWith('#')) {
      event.preventDefault();
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
});

// Animation d'apparition par Intersection Observer
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: '0px 0px -80px 0px',
  }
);

document.querySelectorAll('.fade-in').forEach((section) => observer.observe(section));

// Mise à jour du lien actif dans la navigation
const sections = document.querySelectorAll('main section[id]');

window.addEventListener('scroll', () => {
  const scrollPosition = window.scrollY + 120;
  let activeId = '';

  sections.forEach((section) => {
    const top = section.offsetTop;
    if (scrollPosition >= top) {
      activeId = section.id;
    }
  });

  navItems.forEach((link) => {
    if (link.getAttribute('href') === `#${activeId}`) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});

// Visionneuse des captures de projet (galerie interface / modélisation)
const lightbox = document.getElementById('lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxPrev = document.getElementById('lightbox-prev');
const lightboxNext = document.getElementById('lightbox-next');

let galleryImages = [];
let galleryIndex = 0;
let lastFocusedThumb = null;

function openLightbox(images, index, triggerEl) {
  galleryImages = images;
  galleryIndex = index;
  lastFocusedThumb = triggerEl;
  showLightboxImage();
  lightbox.hidden = false;
  lightboxClose.focus();
}

function showLightboxImage() {
  const current = galleryImages[galleryIndex];
  lightboxImage.src = current.full;
  lightboxImage.alt = current.caption;
  lightboxCaption.textContent = `${current.caption} (${galleryIndex + 1}/${galleryImages.length})`;
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.src = '';
  lastFocusedThumb?.focus();
}

document.querySelectorAll('.project-card').forEach((card) => {
  const thumbs = [...card.querySelectorAll('.gallery-thumb')];
  const images = thumbs.map((thumb) => ({
    full: thumb.dataset.full,
    caption: thumb.dataset.caption,
  }));

  // L'image principale de la carte ouvre aussi la visionneuse ; si elle n'a pas de vignette,
  // elle est ajoutée en tête de la série et les vignettes sont décalées d'un rang
  const mainImage = card.querySelector('.project-image');
  let offset = 0;
  let mainIndex = -1;
  if (mainImage) {
    const src = mainImage.getAttribute('src');
    mainIndex = images.findIndex((image) => image.full === src);
    if (mainIndex === -1) {
      images.unshift({ full: src, caption: mainImage.dataset.caption || mainImage.alt });
      mainIndex = 0;
      offset = 1;
    }
  }

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => openLightbox(images, index + offset, thumb));
  });

  if (!mainImage) return;
  mainImage.tabIndex = 0;
  mainImage.setAttribute('role', 'button');
  mainImage.setAttribute('aria-label', `Agrandir : ${mainImage.alt}`);
  const openMain = () => openLightbox(images, mainIndex, mainImage);
  mainImage.addEventListener('click', openMain);
  mainImage.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMain();
    }
  });
});

lightboxClose?.addEventListener('click', closeLightbox);

lightboxPrev?.addEventListener('click', () => {
  galleryIndex = (galleryIndex - 1 + galleryImages.length) % galleryImages.length;
  showLightboxImage();
});

lightboxNext?.addEventListener('click', () => {
  galleryIndex = (galleryIndex + 1) % galleryImages.length;
  showLightboxImage();
});

lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener('keydown', (event) => {
  if (lightbox?.hidden) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') lightboxPrev?.click();
  if (event.key === 'ArrowRight') lightboxNext?.click();
});

// Menu des CV : fermeture au clic extérieur et avec Échap
const cvMenu = document.querySelector('.cv-menu');
if (cvMenu) {
    document.addEventListener('click', (event) => {
        if (cvMenu.open && !cvMenu.contains(event.target)) cvMenu.open = false;
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && cvMenu.open) {
            cvMenu.open = false;
            cvMenu.querySelector('summary').focus();
        }
    });
}

// Mode nuit : bascule, mémorisation du choix, et suivi du système tant qu'aucun choix n'est fait
const themeToggle = document.querySelector('.theme-toggle');
const root = document.documentElement;

function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    const dark = theme === 'dark';
    themeToggle?.setAttribute('aria-pressed', String(dark));
    themeToggle?.setAttribute('aria-label', dark ? 'Activer le mode jour' : 'Activer le mode nuit');
}

applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) {}
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    if (!saved) applyTheme(event.matches ? 'dark' : 'light');
});
