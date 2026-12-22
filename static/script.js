const out = document.getElementById('out');
const root = document.documentElement;
const bar = document.getElementById('bar');
const navbar = document.getElementById('navbar');
const form = document.getElementById('f');
const queryInput = document.getElementById('q');
const noFeatured = document.getElementById('no-featured');
const moreProjects = document.getElementById('more-projects');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStaticMode = document.body.dataset.static === 'true';

let staticDataPromise = null;
function loadStaticData() {
  if (!staticDataPromise) {
    staticDataPromise = fetch('./static/portfolio-data.json').then((res) => {
      if (!res.ok) throw new Error('Failed to load portfolio data');
      return res.json();
    });
  }
  return staticDataPromise;
}

function renderAnswer(matches, message) {
  if (matches && matches.length) {
    out.replaceChildren(
      ...matches.map((match) => {
        const p = document.createElement('p');
        const m = document.createElement('mark');
        m.textContent = match;
        p.append(m);
        return p;
      })
    );
  } else {
    out.replaceChildren(document.createTextNode(message));
  }
}

async function askStatic(text) {
  const data = await loadStaticData();
  const cleaned = (text || '').trim();
  const matches = cleaned
    ? data.facts
        .filter((item) => new RegExp(item.pattern, 'i').test(cleaned))
        .map((item) => item.answer)
    : [];
  renderAnswer(matches, data.no_match_message);
}

async function ask(text) {
  try {
    if (isStaticMode) {
      await askStatic(text);
      return;
    }
    const res = await fetch(`/api/ask?q=${encodeURIComponent(text)}`);
    if (!res.ok) {
      await askStatic(text);
      return;
    }
    const data = await res.json();
    renderAnswer(data.matches, data.message);
  } catch {
    out.replaceChildren(document.createTextNode('Could not load answer right now. Please try again.'));
  }
}

// Active nav + scroll progress + solid navbar on scroll
const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const targets = links.map((a) => document.querySelector(a.getAttribute('href')));

function onScroll() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  if (navbar) navbar.classList.toggle('scrolled', scrollY > 40);

  let cur = -1;
  targets.forEach((t, i) => {
    if (t && t.getBoundingClientRect().top < 160) cur = i;
  });
  if (max > 0 && scrollY >= max - 2) cur = links.length - 1;
  links.forEach((a, i) => a.setAttribute('aria-current', i === cur));
}

addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Scroll reveal
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  document
    .querySelectorAll('.tilt-border, .stat-box, .vt-item, .skill-group-card, .project-card, .contact-card')
    .forEach((el) => {
      el.classList.add('reveal');
      io.observe(el);
    });
}

// Interactive 3D perspective tilt on hover
if (!reducedMotion) {
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-3px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
    });
  });
}

// Copy buttons
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copy;
    const original = btn.textContent;
    try {
      await navigator.clipboard.writeText(value);
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = original; }, 1600);
    } catch {
      btn.textContent = value;
    }
  });
});

// Project filtering (works on both Flask API and static GitHub Pages)
function applyVisibility(visibleIds, tag) {
  let featuredVisible = 0;
  let moreVisible = 0;

  document.querySelectorAll('#featured-grid article').forEach((card) => {
    const show = visibleIds.has(card.dataset.id);
    card.style.display = show ? '' : 'none';
    card.classList.add('in');
    if (show) featuredVisible += 1;
  });

  document.querySelectorAll('#more-projects article').forEach((card) => {
    const show = visibleIds.has(card.dataset.id);
    card.style.display = show ? '' : 'none';
    card.classList.add('in');
    if (show) moreVisible += 1;
  });

  if (noFeatured) noFeatured.style.display = featuredVisible === 0 ? '' : 'none';
  if (moreProjects) {
    moreProjects.style.display = moreVisible === 0 && tag ? 'none' : '';
    if (tag === 'web' && moreVisible > 0) moreProjects.open = true;
  }
}

document.querySelectorAll('#filters button').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const tag = btn.dataset.f;
    document
      .querySelectorAll('#filters button')
      .forEach((x) => x.setAttribute('aria-pressed', x === btn));

    try {
      if (isStaticMode) {
        const data = await loadStaticData();
        const ids = data.projects
          .filter((p) => !tag || p.tags.includes(tag))
          .map((p) => p.id);
        applyVisibility(new Set(ids), tag);
        return;
      }

      const res = await fetch(`/api/projects?tag=${encodeURIComponent(tag)}`);
      if (!res.ok) throw new Error('Request failed');
      const data = await res.json();
      applyVisibility(new Set(data.projects.map((p) => p.id)), tag);
      const url = tag ? `/?filter=${encodeURIComponent(tag)}` : '/';
      history.replaceState(null, '', url);
    } catch {
      const fallback = new Set();
      document.querySelectorAll('article[data-id]').forEach((a) => {
        if (!tag || a.dataset.t.includes(tag)) fallback.add(a.dataset.id);
      });
      applyVisibility(fallback, tag);
    }
  });
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  ask(queryInput.value);
});

document.querySelectorAll('.ask-chips button').forEach((btn) => {
  btn.addEventListener('click', () => {
    queryInput.value = btn.textContent;
    ask(btn.textContent);
  });
});
