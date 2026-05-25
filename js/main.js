const AppState = {
  currentLang: 'de',
  currentSection: 'home',
  isMenuOpen: false,
  isLoaded: false
};

const CONTACT_EMAIL = 'luca@codingplugs.de';

document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

function initializeApp() {
  loadPreferences();
  initLanguage();
  initNavigation();
  initScrollEffects();
  initFormHandlers();
  initMobileMenu();
  updateLanguageUI();
  AppState.isLoaded = true;
}

function loadPreferences() {
  const savedLang = localStorage.getItem('portfolio-lang');
  if (savedLang === 'de' || savedLang === 'en') {
      AppState.currentLang = savedLang;
  }
}

function initLanguage() {
  const langToggle = document.getElementById('langToggle');
  if (langToggle) {
      langToggle.addEventListener('click', toggleLanguage);
  }
  setLanguage(AppState.currentLang);
}

function toggleLanguage() {
  const newLang = AppState.currentLang === 'de' ? 'en' : 'de';
  setLanguage(newLang);
  localStorage.setItem('portfolio-lang', newLang);
}

function setLanguage(lang) {
  AppState.currentLang = lang;
  document.documentElement.setAttribute('lang', lang);
  document.body.setAttribute('data-lang', lang);
  updateLanguageUI();
}

function updateLanguageUI() {
  const textElements = document.querySelectorAll('[data-text-en], [data-text-de]');
  textElements.forEach(element => {
      const enText = element.getAttribute('data-text-en');
      const deText = element.getAttribute('data-text-de');
      if (AppState.currentLang === 'de' && deText) {
          element.textContent = deText;
      } else if (AppState.currentLang === 'en' && enText) {
          element.textContent = enText;
      }
  });

  const placeholderElements = document.querySelectorAll('[data-placeholder-en], [data-placeholder-de]');
  placeholderElements.forEach(element => {
      const enPlaceholder = element.getAttribute('data-placeholder-en');
      const dePlaceholder = element.getAttribute('data-placeholder-de');
      if (AppState.currentLang === 'de' && dePlaceholder) {
          element.setAttribute('placeholder', dePlaceholder);
      } else if (AppState.currentLang === 'en' && enPlaceholder) {
          element.setAttribute('placeholder', enPlaceholder);
      }
  });

  const langToggle = document.getElementById('langToggle');
  if (langToggle) {
      const langText = langToggle.querySelector('.lang-text');
      if (langText) {
          langText.textContent = AppState.currentLang === 'de' ? 'EN' : 'DE';
      }
      const nextLangLabel = AppState.currentLang === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln';
      langToggle.setAttribute('aria-label', nextLangLabel);
      langToggle.setAttribute('title', nextLangLabel);
  }
}

function initNavigation() {
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
          e.preventDefault();
          const targetId = link.getAttribute('href');
          const targetSection = document.querySelector(targetId);

          if (targetSection) {
              const headerHeight = document.querySelector('.main-header').offsetHeight;
              const targetPosition = targetSection.offsetTop - headerHeight;

              window.scrollTo({
                  top: targetPosition,
                  behavior: 'smooth'
              });

              updateActiveNavLink(link);
              if (AppState.isMenuOpen) {
                  toggleMobileMenu();
              }
          }
      });
  });

  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('scroll', updateHeaderOnScroll, { passive: true });
}

function handleScroll() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPosition = window.scrollY + 100;

  sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          AppState.currentSection = sectionId;
          updateActiveNavLink(null, sectionId);
      }
  });
}

function updateActiveNavLink(clickedLink, sectionId = null) {
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
      link.classList.remove('active');
      if (clickedLink && link === clickedLink) {
          link.classList.add('active');
      } else if (sectionId) {
          const linkSection = link.getAttribute('data-section');
          if (linkSection === sectionId) {
              link.classList.add('active');
          }
      }
  });
}

function updateHeaderOnScroll() {
  const header = document.querySelector('.main-header');
  if (!header) return;
  if (window.scrollY > 50) {
      header.classList.add('scrolled');
  } else {
      header.classList.remove('scrolled');
  }
}

function initScrollEffects() {
  const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
          if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
          }
      });
  }, observerOptions);

  const fadeElements = document.querySelectorAll('.fade-in');
  fadeElements.forEach(element => observer.observe(element));

  const sections = document.querySelectorAll('.section');
  sections.forEach(section => observer.observe(section));
}

function initFormHandlers() {
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
      contactForm.addEventListener('submit', handleFormSubmit);
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  const form = e.target;

  const name = (form.querySelector('[name="name"]')?.value || '').trim();
  const email = (form.querySelector('[name="email"]')?.value || '').trim();
  const subject = (form.querySelector('[name="subject"]')?.value || '').trim();
  const message = (form.querySelector('[name="message"]')?.value || '').trim();

  const isDe = AppState.currentLang === 'de';
  const subjectLine = subject || (isDe ? 'Kontaktanfrage über luca.codingplugs.de' : 'Contact request via luca.codingplugs.de');

  const bodyLines = isDe
      ? [`Name: ${name}`, `E-Mail: ${email}`, '', message]
      : [`Name: ${name}`, `Email: ${email}`, '', message];

  const mailtoUrl = `mailto:${CONTACT_EMAIL}`
      + `?subject=${encodeURIComponent(subjectLine)}`
      + `&body=${encodeURIComponent(bodyLines.join('\n'))}`;

  window.location.href = mailtoUrl;
}

function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  if (menuToggle) {
      menuToggle.addEventListener('click', toggleMobileMenu);
  }

  document.addEventListener('click', (e) => {
      const navMenu = document.getElementById('navMenu');
      const menuToggleEl = document.getElementById('menuToggle');

      if (AppState.isMenuOpen &&
          navMenu && menuToggleEl &&
          !navMenu.contains(e.target) &&
          !menuToggleEl.contains(e.target)) {
          toggleMobileMenu();
      }
  });
}

function toggleMobileMenu() {
  AppState.isMenuOpen = !AppState.isMenuOpen;
  const navMenu = document.getElementById('navMenu');
  const menuToggle = document.getElementById('menuToggle');

  if (navMenu) {
      navMenu.classList.toggle('active', AppState.isMenuOpen);
  }

  if (menuToggle) {
      menuToggle.classList.toggle('active', AppState.isMenuOpen);
      menuToggle.setAttribute('aria-expanded', String(AppState.isMenuOpen));
  }
}

function generateParticles() {
  const particlesContainer = document.getElementById('particles');
  if (!particlesContainer) return;

  const codeSymbols = ['{', '}', '[', ']', '(', ')', '<', '>', '/', '*', '=', '+', '-', ';', ':', '&', '|', '%', '$', '#', '@'];
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.textContent = codeSymbols[Math.floor(Math.random() * codeSymbols.length)];
      particle.style.left = Math.random() * 100 + '%';
      particle.style.animationDelay = Math.random() * 15 + 's';
      particle.style.animationDuration = (10 + Math.random() * 10) + 's';
      particlesContainer.appendChild(particle);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  generateParticles();
});
