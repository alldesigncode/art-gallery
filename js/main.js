const panelEls     = document.querySelectorAll('.panels__item');
const contentEl    = document.querySelector('.panels__content');
const contentSects = document.querySelectorAll('.content-section');
const navEl        = document.querySelector('.panels');

const TAB_W = 52;
let panelW   = 0;
let contentW = 0;
let isAnimating = false; // guard against mid-animation clicks

function calcDimensions() {
  // Read live container width — more reliable than cached values
  const totalW = navEl.getBoundingClientRect().width;
  panelW   = totalW / panelEls.length;
  contentW = totalW - TAB_W * panelEls.length;
}

let openSection = null; // id of currently open section, or null

function showSection(id) {
  contentSects.forEach(s => {
    const isTarget = s.id === `section-${id}`;

    if (isTarget) {
      s.classList.add('content-section--visible');
      gsap.fromTo(s,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', delay: 0.25, overwrite: true }
      );
    } else {
      gsap.to(s, {
        opacity: 0,
        duration: 0.18,
        overwrite: true,
        onComplete: () => s.classList.remove('content-section--visible')
      });
    }
  });
}

function openPanel(clickedPanel) {
  const sectionId = clickedPanel.dataset.section;

  if (openSection === sectionId) {
    closeAll();
    return;
  }

  if (isAnimating && !openSection) return;

  openSection = sectionId;

  // Class controls label opacity via CSS
  panelEls.forEach(p => {
    p.classList.add('panels__item--tab');
    p.classList.toggle('panels__item--active', p === clickedPanel);
  });

  gsap.to([...panelEls], {
    width: TAB_W,
    duration: 0.55,
    ease: 'power2.inOut',
    overwrite: true
  });

  gsap.to(contentEl, {
    width: contentW,
    duration: 0.6,
    ease: 'power2.inOut',
    overwrite: true
  });

  showSection(sectionId);
}

function closeAll() {
  openSection = null;
  isAnimating = true;

  gsap.to([...contentSects], { opacity: 0, duration: 0.18, overwrite: true });

  gsap.to(contentEl, {
    width: 0,
    duration: 0.45,
    ease: 'power2.inOut',
    delay: 0.1,
    overwrite: true,
    onComplete: () => {
      contentSects.forEach(s => s.classList.remove('content-section--visible'));
    }
  });

  // Remove CSS classes only AFTER panels finish expanding — prevents
  // labels from flashing visible on 52px-wide tab strips
  gsap.to([...panelEls], {
    width: panelW,
    duration: 0.5,
    ease: 'power2.inOut',
    delay: 0.08,
    overwrite: true,
    onComplete: () => {
      panelEls.forEach(p => {
        p.classList.remove('panels__item--active', 'panels__item--tab');
      });
      isAnimating = false;
    }
  });
}

function handleMouseEnter(panel) {
  if (openSection || isAnimating) return;

  const EXPAND  = panelW * 1.2;
  const others  = [...panelEls].filter(p => p !== panel);
  const shrinkW = (navEl.getBoundingClientRect().width - EXPAND) / others.length;

  gsap.to(panel,  { width: EXPAND,  duration: 0.3, ease: 'power2.out', overwrite: true });
  gsap.to(others, { width: shrinkW, duration: 0.3, ease: 'power2.out', overwrite: true });
}

function handleMouseLeave() {
  if (openSection || isAnimating) return;

  gsap.to([...panelEls], {
    width: panelW,
    duration: 0.3,
    ease: 'power2.out',
    overwrite: true
  });
}

function init() {
  // Wait one rAF for the browser to lay out the flex container
  // before reading its width — prevents a 0px width bug on load
  requestAnimationFrame(() => {
    calcDimensions();

    gsap.set([...panelEls], { width: panelW });
    gsap.set(contentEl,      { width: 0 });

    panelEls.forEach(panel => {
      panel.addEventListener('click',      () => openPanel(panel));
      panel.addEventListener('mouseenter', () => handleMouseEnter(panel));
      panel.addEventListener('mouseleave', handleMouseLeave);
    });
  });

  window.addEventListener('resize', () => {
    if (!openSection && !isAnimating) {
      calcDimensions();
      gsap.set([...panelEls], { width: panelW });
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
