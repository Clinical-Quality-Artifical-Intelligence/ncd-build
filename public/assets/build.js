(() => {
  const header = document.getElementById('top');
  const menuBtn = document.querySelector('.menu');
  const nav = document.getElementById('nav');

  // Sticky frosted header
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile navigation
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Interactive 3-path chooser
  const pathCards = document.querySelectorAll('[data-choose-path]');
  const diyPanel = document.getElementById('diy-launchpad');
  const formSection = document.getElementById('request');
  const pathRadios = document.querySelectorAll('input[name="pathway"]');

  function highlightCard(pathKey) {
    document.querySelectorAll('.path-card').forEach((card) => {
      card.classList.toggle('selected', card.dataset.pathCard === pathKey);
    });
  }

  pathCards.forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosen = btn.getAttribute('data-choose-path');
      highlightCard(chosen);

      if (chosen === 'diy') {
        if (diyPanel) {
          diyPanel.hidden = false;
          diyPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      if (diyPanel) diyPanel.hidden = true;
      pathRadios.forEach((radio) => {
        radio.checked = radio.value === chosen;
      });
      if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const nameInput = document.getElementById('name');
        if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 420);
      }
    });
  });

  // Live IG / Clinical Safety warning banner
  const pidSelect = document.getElementById('patientData');
  const clinicalSelect = document.getElementById('clinicalDecision');
  const igNotice = document.getElementById('ig-safety-notice');

  function updateSafetyBanner() {
    if (!igNotice || !pidSelect || !clinicalSelect) return;
    const flagged =
      pidSelect.value === 'yes' ||
      pidSelect.value === 'unsure' ||
      clinicalSelect.value === 'yes' ||
      clinicalSelect.value === 'unsure';
    igNotice.hidden = !flagged;
  }

  if (pidSelect) pidSelect.addEventListener('change', updateSafetyBanner);
  if (clinicalSelect) clinicalSelect.addEventListener('change', updateSafetyBanner);
  updateSafetyBanner();

  // Form submission to /api/request (Cloudflare Worker -> Jira Automation)
  const form = document.getElementById('app-request-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusBox = document.getElementById('form-status');

  function showStatus(kind, title, message, reference) {
    if (!statusBox) return;
    statusBox.className = `callout ${kind}`;
    statusBox.hidden = false;
    statusBox.innerHTML = '';

    const strong = document.createElement('strong');
    strong.textContent = title;
    statusBox.appendChild(strong);

    const p = document.createElement('p');
    p.textContent = message;
    statusBox.appendChild(p);

    if (reference) {
      const refEl = document.createElement('span');
      refEl.className = 'ref-code';
      refEl.textContent = `Reference: ${reference}`;
      statusBox.appendChild(refEl);
    }

    statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    statusBox.focus();
  }

  if (form && submitBtn) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const payload = {
        pathway: String(data.get('pathway') || 'cic-grant'),
        name: String(data.get('name') || '').trim(),
        email: String(data.get('email') || '').trim(),
        organisation: String(data.get('organisation') || '').trim(),
        role: String(data.get('role') || '').trim(),
        appTitle: String(data.get('appTitle') || '').trim(),
        problem: String(data.get('problem') || '').trim(),
        patientData: String(data.get('patientData') || 'no'),
        clinicalDecision: String(data.get('clinicalDecision') || 'no'),
        funding: String(data.get('funding') || 'unsure'),
        timeline: String(data.get('timeline') || 'exploratory'),
        consent: data.get('consent') === 'on',
        website_url: String(data.get('website_url') || '')
      };

      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = 'Sending request…';

      try {
        const response = await fetch('/api/request', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok || !result.ok) {
          showStatus(
            'red',
            'We could not submit your request right now',
            result.error ||
              'Please check your details and try again, or email info@nursingcitizendevelopment.com directly.'
          );
          return;
        }

        form.reset();
        updateSafetyBanner();
        showStatus(
          'green',
          'App request logged with Nursing Citizen Development CIC',
          'Thank you. Your brief has been added directly to our App Building Requests triage board. We review new submissions within 5 working days and will reply by email with suggested next steps.',
          result.reference || ''
        );
      } catch {
        showStatus(
          'red',
          'Network error while submitting',
          'Your connection interrupted the submission. Please try again or email info@nursingcitizendevelopment.com directly.'
        );
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });
  }
})();
