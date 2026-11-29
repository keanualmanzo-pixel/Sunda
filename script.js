(() => {
  const progressBar = document.getElementById('progress-bar');
  const updateProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const menuToggle = document.getElementById('menu-toggle');
  const menuOptions = document.getElementById('menu-options');
  if (menuToggle && menuOptions) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      menuOptions.setAttribute('aria-hidden', String(isOpen));
      menuOptions.classList.toggle('is-open', !isOpen);
      const arrow = menuToggle.querySelector('.button-arrow');
      if (arrow) arrow.textContent = isOpen ? '↓' : '↑';
    });
  }

  document.querySelectorAll('.ripple').forEach((button) => {
    button.addEventListener('click', (event) => {
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement('span');
      const diameter = Math.max(rect.width, rect.height);
      ripple.className = 'ripple-effect';
      ripple.style.width = `${diameter}px`;
      ripple.style.height = `${diameter}px`;
      ripple.style.left = `${event.clientX - rect.left - diameter / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - diameter / 2}px`;
      button.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });

  const cards = [...document.querySelectorAll('.lesson-card[data-section]')];
  const filterButtons = [...document.querySelectorAll('[data-filter]')];
  const jumpLinks = [...document.querySelectorAll('[data-jump]')];

  // Keep the material readable on arrival; the header control can collapse each section.
  cards.forEach((card) => {
    const toggle = card.querySelector('.card-expand');
    if (!toggle) return;
    card.classList.add('is-expanded');
    toggle.setAttribute('aria-expanded', 'true');
    const icon = toggle.querySelector('span');
    if (icon) icon.textContent = '−';
  });

  const setActiveJump = (id) => jumpLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${id}` && !link.hidden;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      cards.forEach((card) => { card.hidden = filter !== 'all' && card.dataset.section !== filter; });
      jumpLinks.forEach((link) => { link.hidden = filter !== 'all' && link.dataset.jump !== filter; });
      if (filter === 'all') {
        const firstVisible = cards.find((card) => !card.hidden);
        if (firstVisible) setActiveJump(firstVisible.id);
      } else {
        const selectedCard = cards.find((card) => card.dataset.section === filter);
        if (selectedCard) {
          setActiveJump(selectedCard.id);
          selectedCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
      updateProgress();
    });
  });

  document.querySelectorAll('.card-expand').forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const card = button.closest('.lesson-card');
      button.setAttribute('aria-expanded', String(!expanded));
      card.classList.toggle('is-expanded', !expanded);
      const icon = button.querySelector('span');
      if (icon) icon.textContent = expanded ? '+' : '−';
    });
  });

  // Make each topic tile keyboard- and pointer-selectable for focused reading.
  document.querySelectorAll('.lesson-card .lesson-subcard').forEach((tile) => {
    tile.tabIndex = 0;
    tile.setAttribute('role', 'button');
    tile.setAttribute('aria-pressed', 'false');
    const toggleTile = () => {
      const selected = tile.getAttribute('aria-pressed') === 'true';
      tile.setAttribute('aria-pressed', String(!selected));
      tile.classList.toggle('is-stage-active', !selected);
    };
    tile.addEventListener('click', (event) => {
      if (event.target.closest('button, a')) return;
      toggleTile();
    });
    tile.addEventListener('keydown', (event) => {
      if (event.target !== tile || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      toggleTile();
    });
  });

  const stageButtons = [...document.querySelectorAll('.sequence-step')];
  const stageCards = [...document.querySelectorAll('.stage-card')];
  stageButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.dataset.stage;
      stageButtons.forEach((step) => {
        const active = step === button;
        step.classList.toggle('is-active', active);
        step.setAttribute('aria-pressed', String(active));
      });
      stageCards.forEach((card) => {
        const active = card.dataset.stageCard === selected;
        card.classList.toggle('is-stage-active', active);
        card.setAttribute('aria-pressed', String(active));
      });
    });
  });

  if ('IntersectionObserver' in window && cards.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting && !entry.target.hidden)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveJump(visible.target.id);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: [0, 0.1, 0.35, 0.6] });
    cards.forEach((card) => sectionObserver.observe(card));
  }

  document.querySelectorAll('.jump-bar a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target || target.hidden) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveJump(target.id);
    });
  });
})();
