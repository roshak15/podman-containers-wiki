document.addEventListener('DOMContentLoaded', () => {
  const readingProgress = document.getElementById('reading-progress');
  const sections = document.querySelectorAll('section.wiki-section[id]');
  const navLinks = document.querySelectorAll('#nav-list a[href^="#"]');
  const searchInput = document.getElementById('search-input');
  const offset = 80;

  // Reading progress bar
  function updateReadingProgress() {
    if (!readingProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    readingProgress.style.width = `${progress}%`;
  }

  window.addEventListener('scroll', () => {
    requestAnimationFrame(updateReadingProgress);
  });

  // Active sidebar TOC spy
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.href.endsWith(`#${id}`));
      });
    });
  }, { threshold: 0.1 });

  sections.forEach((section) => {
    observer.observe(section);
  });

  // Keyboard shortcut for search
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      searchInput.focus();
    }
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      searchInput.dispatchEvent(new Event('input'));
      searchInput.blur();
    }
  });

  // Smooth scroll with offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - offset,
          behavior: 'smooth'
        });
      }
    });
  });
});
