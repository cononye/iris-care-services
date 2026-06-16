/* ============================================================
   IRIS CARE SERVICES — Main JavaScript
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initAnimations();
  initTestimonialsCarousel();
  initCounters();
  initFAQ();
  initChat();
  setActiveNavLink();
});

/* --- Navigation --- */
function initNav() {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (nav) {
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    // close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }
}

function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* --- Scroll Animations --- */
function initAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, entry.target.dataset.delay || 0);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.animate-fade-up').forEach((el, i) => {
    el.dataset.delay = (i % 4) * 100;
    observer.observe(el);
  });
}

/* --- Testimonials Carousel --- */
function initTestimonialsCarousel() {
  const track = document.querySelector('.testimonials-track');
  if (!track) return;

  const cards = track.querySelectorAll('.testimonial-card');
  const dots = document.querySelectorAll('.carousel-dots .dot');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');

  let current = 0;
  let autoPlay;

  function getVisible() {
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  function go(index) {
    const visible = getVisible();
    const max = Math.max(0, cards.length - visible);
    current = Math.max(0, Math.min(index, max));
    const cardW = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${current * cardW}px)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { clearInterval(autoPlay); go(current - 1); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { clearInterval(autoPlay); go(current + 1); startAuto(); });
  dots.forEach((d, i) => d.addEventListener('click', () => { clearInterval(autoPlay); go(i); startAuto(); }));

  function startAuto() {
    autoPlay = setInterval(() => {
      const visible = getVisible();
      const max = Math.max(0, cards.length - visible);
      go(current >= max ? 0 : current + 1);
    }, 5000);
  }

  startAuto();
  window.addEventListener('resize', () => go(current));
}

/* --- Animated Counters --- */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      let start = 0;
      const duration = 1800;
      const step = target / (duration / 16);

      const timer = setInterval(() => {
        start += step;
        if (start >= target) {
          el.textContent = prefix + target + suffix;
          clearInterval(timer);
        } else {
          el.textContent = prefix + Math.floor(start) + suffix;
        }
      }, 16);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

/* --- FAQ Accordion --- */
function initFAQ() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-answer');
      const icon = btn.querySelector('.faq-icon');
      const isOpen = answer.classList.contains('open');

      // close all
      document.querySelectorAll('.faq-answer').forEach(a => a.classList.remove('open'));
      document.querySelectorAll('.faq-icon').forEach(i => i.classList.remove('open'));

      if (!isOpen) {
        answer.classList.add('open');
        icon.classList.add('open');
      }
    });
  });
}

/* --- Floating Chat --- */
function initChat() {
  const chatFloat = document.querySelector('.chat-float');
  const chatBubble = document.querySelector('.chat-bubble');
  const chatClose = document.querySelector('.chat-close');

  if (!chatFloat || !chatBubble) return;

  chatFloat.addEventListener('click', () => {
    chatBubble.classList.toggle('open');
  });
  if (chatClose) {
    chatClose.addEventListener('click', () => chatBubble.classList.remove('open'));
  }
}

/* --- Form Validation Helper --- */
function validateForm(formEl) {
  let valid = true;
  formEl.querySelectorAll('[required]').forEach(field => {
    const err = field.parentElement.querySelector('.form-error');
    if (!field.value.trim()) {
      valid = false;
      field.style.borderColor = 'var(--danger)';
      if (err) err.style.display = 'block';
    } else {
      field.style.borderColor = '';
      if (err) err.style.display = 'none';
    }
  });
  return valid;
}

/* --- Multi-step Assessment --- */
window.AssessmentApp = {
  current: 1,
  total: 5,
  answers: {},

  init() {
    this.showStep(1);
    this.updateProgress();
  },

  next() {
    if (this.current < this.total) {
      this.current++;
      this.showStep(this.current);
      this.updateProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  },

  prev() {
    if (this.current > 1) {
      this.current--;
      this.showStep(this.current);
      this.updateProgress();
    }
  },

  showStep(n) {
    document.querySelectorAll('.assessment-step-panel').forEach(p => p.classList.add('hidden'));
    const panel = document.getElementById(`step-${n}`);
    if (panel) panel.classList.remove('hidden');
  },

  updateProgress() {
    const pct = ((this.current - 1) / (this.total - 1)) * 100;
    const fill = document.querySelector('.progress-fill');
    const label = document.querySelector('.progress-current');
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = this.current;
  },

  selectOption(el) {
    const group = el.closest('.option-grid');
    if (!group) return;
    const multi = el.dataset.multi === 'true';
    if (!multi) {
      group.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
    }
    el.classList.toggle('selected');
  },

  submit() {
    const selected = [];
    document.querySelectorAll('#step-4 .option-card.selected').forEach(c => selected.push(c.querySelector('h4').textContent));
    document.querySelectorAll('#step-3 .option-card.selected').forEach(c => selected.push(c.querySelector('h4').textContent));

    const result = this.calculateResult();
    this.current = this.total;
    this.showStep(this.total);
    this.updateProgress();

    const recEl = document.getElementById('recommendation');
    if (recEl) recEl.innerHTML = result;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  calculateResult() {
    const step2 = document.querySelector('#step-2 .option-card.selected h4');
    const care = step2 ? step2.textContent : 'Personalised';
    const step3Cards = [...document.querySelectorAll('#step-3 .option-card.selected h4')].map(e => e.textContent);

    let services = ['Personalised Care Plan'];
    if (care.includes('Memory') || care.includes('Dementia')) services = ['Dementia & Alzheimer\'s Care', 'Specialist Memory Support', 'Companion Care'];
    else if (care.includes('Full')) services = ['Live-in Care', 'Personal Care', 'Companionship'];
    else if (care.includes('Companionship')) services = ['Companionship', 'Social Support', 'Light Personal Care'];
    else services = ['Personal Care', 'Companionship', 'Flexible Home Support'];

    const tags = services.map(s => `<span class="result-service-tag">${s}</span>`).join('');
    return `
      <div class="result-icon">🌸</div>
      <h2>Your Personalised Care Recommendation</h2>
      <p>Based on your answers, we recommend a tailored care package focused on <strong>${services[0]}</strong>. Our care coordinators will work with you to create a plan that perfectly fits your loved one's needs.</p>
      <div class="result-services">${tags}</div>
      <p style="font-size:0.9rem; color: var(--text-light);">This is a starting point — our team will conduct a free, no-obligation home assessment to refine your care plan.</p>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap; margin-top:24px;">
        <a href="contact.html" class="btn btn-primary btn-lg">Book Free Assessment</a>
        <a href="tel:07369206962" class="btn btn-secondary">Call Us Now</a>
      </div>
    `;
  }
};

/* --- Contact Form Handler --- */
window.handleContactForm = function(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateForm(form)) return;
  const btn = form.querySelector('button[type="submit"]');
  btn.textContent = 'Sending…';
  btn.disabled = true;
  setTimeout(() => {
    form.innerHTML = '<div class="form-success">✅ Thank you! We\'ll be in touch within 2 hours.</div>';
  }, 1500);
};

/* --- Careers Apply Handler --- */
window.handleApply = function(jobTitle) {
  document.getElementById('apply-job-title').textContent = jobTitle;
  document.getElementById('apply-modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
};
window.closeApplyModal = function() {
  document.getElementById('apply-modal').classList.add('hidden');
  document.body.style.overflow = '';
};
window.handleApplicationForm = function(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateForm(form)) return;
  const btn = form.querySelector('button[type="submit"]');
  btn.textContent = 'Submitting…';
  btn.disabled = true;
  setTimeout(() => {
    form.innerHTML = '<div class="form-success" style="padding:40px;">✅ Application submitted! We\'ll review your application and be in touch within 3 business days.</div>';
  }, 1500);
};

/* --- Cost Estimator --- */
window.updateEstimate = function() {
  const hoursEl = document.getElementById('est-hours');
  const daysEl  = document.getElementById('est-days');
  const typeEl  = document.getElementById('est-type');
  const outEl   = document.getElementById('est-output');
  if (!hoursEl || !outEl) return;

  const hours = parseInt(hoursEl.value, 10) || 0;
  const days  = parseInt(daysEl.value, 10) || 1;
  const type  = typeEl ? typeEl.value : 'personal';

  const rates = { personal: 22, dementia: 26, livein: 180, companion: 18 };
  const rate = rates[type] || 22;

  let weekly = 0;
  if (type === 'livein') {
    weekly = rate * 7;
  } else {
    weekly = rate * hours * days;
  }

  outEl.innerHTML = `
    <div style="text-align:center; padding:16px 0;">
      <div style="font-size:0.85rem; color:var(--text-light); margin-bottom:6px;">Estimated weekly cost</div>
      <div style="font-size:2.5rem; font-weight:800; color:var(--primary); font-family:var(--font-heading);">£${weekly.toFixed(0)}<span style="font-size:1rem; font-weight:400;">/week</span></div>
      <div style="font-size:0.8rem; color:var(--text-light); margin-top:8px;">≈ £${(weekly*4.3).toFixed(0)}/month • Indicative only</div>
      <a href="contact.html" class="btn btn-primary" style="margin-top:20px; display:inline-flex;">Get Exact Quote</a>
    </div>
  `;
  if (hoursEl) document.getElementById('hours-val').textContent = hours + 'h';
};

/* --- Callback Form --- */
window.handleCallback = function(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateForm(form)) return;
  const btn = form.querySelector('button[type="submit"]');
  btn.textContent = 'Requesting…';
  btn.disabled = true;
  setTimeout(() => {
    form.innerHTML = '<div class="form-success">📞 Callback requested! We\'ll call you within 30 minutes during office hours.</div>';
  }, 1200);
};
