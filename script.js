const root = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = themeToggle?.querySelector('i');

function setTheme(theme) {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  themeIcon?.classList.toggle('fa-moon', !dark);
  themeIcon?.classList.toggle('fa-sun', dark);
  themeToggle?.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  try { localStorage.setItem('site-theme', theme); } catch {}
}

try {
  const savedTheme = localStorage.getItem('site-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme);
} catch {}
themeToggle?.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

const lightbox = document.querySelector('.lightbox');
const lightboxImage = lightbox?.querySelector('img');
const lightboxOpenTab = lightbox?.querySelector('.lightbox-open-tab');
let lightboxClosing = false;
let imageOriginRect = null;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.image-zoom, .conference-image').forEach((target) => {
  target.addEventListener('click', (event) => {
    if (target.matches('.conference-image')) event.preventDefault();
    const image = target.matches('img') ? target : target.querySelector('img');
    if (!image || !lightbox || !lightboxImage) return;
    imageOriginRect = target.getBoundingClientRect();
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    if (lightboxOpenTab) lightboxOpenTab.href = `image-viewer.html?src=${encodeURIComponent(image.getAttribute('src') || image.src)}`;
    lightboxClosing = false;
    lightbox.classList.remove('is-closing');
    const maxWidth = Math.min(window.innerWidth * 0.94, 1500);
    const maxHeight = window.innerHeight * 0.88;
    const ratio = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight, 1);
    const width = image.naturalWidth * ratio;
    const height = image.naturalHeight * ratio;
    Object.assign(lightboxImage.style, {
      position: 'fixed', zIndex: '1', maxWidth: 'none', maxHeight: 'none',
      left: `${imageOriginRect.left}px`, top: `${imageOriginRect.top}px`,
      width: `${imageOriginRect.width}px`, height: `${imageOriginRect.height}px`,
      objectFit: 'cover', transition: 'none'
    });
    lightbox.showModal();
    void lightboxImage.offsetWidth;
    lightboxImage.style.transition = prefersReducedMotion ? 'none' : 'left .32s cubic-bezier(.2,.8,.2,1), top .32s cubic-bezier(.2,.8,.2,1), width .32s cubic-bezier(.2,.8,.2,1), height .32s cubic-bezier(.2,.8,.2,1)';
    requestAnimationFrame(() => {
      Object.assign(lightboxImage.style, {
        left: `${(window.innerWidth - width) / 2}px`,
        top: `${(window.innerHeight - height) / 2}px`,
        width: `${width}px`, height: `${height}px`, objectFit: 'contain'
      });
    });
  });
});
function closeLightbox() {
  if (!lightbox?.open || lightboxClosing) return;
  lightboxClosing = true;
  lightbox.classList.add('is-closing');
  if (imageOriginRect && lightboxImage) {
    lightboxImage.style.transition = prefersReducedMotion ? 'none' : 'left .28s cubic-bezier(.4,0,.8,.2), top .28s cubic-bezier(.4,0,.8,.2), width .28s cubic-bezier(.4,0,.8,.2), height .28s cubic-bezier(.4,0,.8,.2)';
    Object.assign(lightboxImage.style, {
      left: `${imageOriginRect.left}px`, top: `${imageOriginRect.top}px`,
      width: `${imageOriginRect.width}px`, height: `${imageOriginRect.height}px`, objectFit: 'cover'
    });
  }
  window.setTimeout(() => {
    lightbox.close();
    lightbox.classList.remove('is-closing');
    if (lightboxImage) lightboxImage.removeAttribute('style');
    lightboxClosing = false;
    imageOriginRect = null;
  }, prefersReducedMotion ? 0 : 300);
}
lightbox?.querySelector('.lightbox-close')?.addEventListener('click', closeLightbox);
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox?.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeLightbox();
});

document.querySelectorAll('.video-fullscreen').forEach((button) => {
  button.addEventListener('click', async () => {
    const video = button.closest('.video-frame')?.querySelector('video');
    if (!video) return;
    if (video.requestFullscreen) await video.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
  });
});

const topicButtons = [...document.querySelectorAll('.chips button')];
const projects = [...document.querySelectorAll('.project')];
const hint = document.querySelector('.filter-hint');
const clearButton = document.querySelector('.clear-filter');

function clearPreview() {
  projects.forEach((project) => project.classList.remove('preview'));
  topicButtons.forEach((button) => button.classList.remove('preview'));
}

function clearFilter() {
  projects.forEach((project) => project.classList.remove('filtered-out'));
  topicButtons.forEach((button) => button.classList.remove('active'));
  if (hint) hint.textContent = 'Pick a research area';
  clearPreview();
}

topicButtons.forEach((button) => {
  const matchingProjects = () => projects.filter((project) => project.dataset.topics.split(' ').includes(button.dataset.filter));
  button.addEventListener('mouseenter', () => {
    clearPreview();
    matchingProjects().forEach((project) => project.classList.add('preview'));
    button.classList.add('preview');
  });
  button.addEventListener('mouseleave', clearPreview);
  button.addEventListener('focus', () => {
    clearPreview();
    matchingProjects().forEach((project) => project.classList.add('preview'));
    button.classList.add('preview');
  });
  button.addEventListener('blur', clearPreview);
  button.addEventListener('click', () => {
    const selected = button.classList.contains('active');
    clearFilter();
    if (selected) return;
    topicButtons.filter((item) => item.dataset.filter === button.dataset.filter).forEach((item) => item.classList.add('active'));
    projects.forEach((project) => project.classList.toggle('filtered-out', !project.dataset.topics.split(' ').includes(button.dataset.filter)));
    if (hint) hint.textContent = `Showing ${button.textContent.trim()} projects · click again to clear`;
  });
});

clearButton?.addEventListener('click', clearFilter);
