/**
 * script.js — Dębowy Wymiar (projekt edukacyjny i demonstracyjny)
 *
 * Responsibilities:
 *  1. dataLayer initialisation
 *  2. Mobile nav toggle
 *  3. CTA click tracking  → cta_click {cta_location}
 *  4. Form start          → form_start  {form_id: 'wycena_meble'}
 *     Form validation     → form_validation_error {form_id, error_field}
 *     Demo submission     → lead_success {form_id: 'wycena_meble'}
 *                           (max ONE per page view; GTM maps it to generate_lead)
 *  5. Cookiebot: privacy settings button + reload after consent withdrawal
 *
 * section_view is NOT pushed here: the GTM Element Visibility trigger measures it.
 *
 * Privacy rules:
 *  — Never push form field VALUES into dataLayer, only technical field names.
 *  — dataLayer pushes are local signals and are not consent-gated. Consent
 *    requirements on the GTM tags decide whether anything is sent.
 */

'use strict';

/* ============================================================
   1. dataLayer initialisation
============================================================ */
window.dataLayer = window.dataLayer || [];

function dlPush(payload) {
  window.dataLayer.push(payload);
}

/* ============================================================
   2. Mobile navigation toggle
============================================================ */
(function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const menu   = document.getElementById('nav-menu');
  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a nav link is clicked
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

/* ============================================================
   3. CTA click tracking
   Fires cta_click for any element with [data-cta-location].
   Each REAL click is tracked once (no debounce needed; the
   anchor navigates to #formularz, so the user leaves the CTA).
============================================================ */
(function initCtaTracking() {
  document.querySelectorAll('[data-cta-location]').forEach(el => {
    el.addEventListener('click', () => {
      const ctaLocation = el.getAttribute('data-cta-location');
      dlPush({
        event:        'cta_click',
        cta_location: ctaLocation,
      });
    });
  });
})();

/* ============================================================
   4. Form instrumentation
   — form_start  : fires ONCE on first field interaction
   — form_validation_error : fires on submit with invalid fields
                             (technical field name only, NO values)
   — lead_success : fires ONCE after successful validation
                    (max one per page-view, disables re-submit)
============================================================ */
(function initForm() {
  const form       = document.getElementById('lead-form');
  const submitBtn  = document.getElementById('btn-submit');
  const successEl  = document.getElementById('form-success');
  const globalErr  = document.getElementById('form-global-error');

  if (!form) return;

  const FORM_ID = form.dataset.formId || 'wycena_meble';
  let formStartFired  = false;
  let leadSuccessFired = false;

  /* ----- field refs ----- */
  const fields = {
    furniture_type: document.getElementById('furniture_type'),
    dimensions:     document.getElementById('dimensions'),
    email:          document.getElementById('email'),
  };

  /* ---- 4a. form_start on first value change ---- */
  form.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('change', () => {
      if (!formStartFired) {
        formStartFired = true;
        dlPush({ event: 'form_start', form_id: FORM_ID });
      }
    }, { once: false });
  });

  /* ---- 4b. Validation helpers ---- */
  function getGroup(input) {
    return input.closest('.form-group');
  }

  function setFieldError(input, message) {
    const group = getGroup(input);
    if (!group) return;
    group.classList.add('has-error');
    const errEl = group.querySelector('.field-error');
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(input) {
    const group = getGroup(input);
    if (!group) return;
    group.classList.remove('has-error');
    const errEl = group.querySelector('.field-error');
    if (errEl) errEl.textContent = '';
  }

  function validateEmail(value) {
    // Basic RFC5322-compatible pattern
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function validateForm() {
    let valid = true;
    const errorFields = [];

    // furniture_type — required, min 3 chars
    if (!fields.furniture_type.value.trim() || fields.furniture_type.value.trim().length < 3) {
      setFieldError(fields.furniture_type, 'Podaj rodzaj mebla (np. stół do jadalni, szafka RTV).');
      errorFields.push('furniture_type');
      valid = false;
    } else {
      clearFieldError(fields.furniture_type);
    }

    // dimensions — required, min 5 chars
    if (!fields.dimensions.value.trim() || fields.dimensions.value.trim().length < 5) {
      setFieldError(fields.dimensions, 'Podaj orientacyjne wymiary (np. 200 × 95 × 76 cm).');
      errorFields.push('dimensions');
      valid = false;
    } else {
      clearFieldError(fields.dimensions);
    }

    // email — required + format
    if (!fields.email.value.trim()) {
      setFieldError(fields.email, 'Podaj adres e-mail do testu demonstracyjnego (np. test@example.com).');
      errorFields.push('email');
      valid = false;
    } else if (!validateEmail(fields.email.value)) {
      setFieldError(fields.email, 'Wpisz poprawny adres e-mail (np. test@example.com).');
      errorFields.push('email');
      valid = false;
    } else {
      clearFieldError(fields.email);
    }

    return { valid, errorFields };
  }

  /* Clear individual field errors on input */
  Object.values(fields).forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => clearFieldError(input));
  });

  /* ---- 4c. Submit handler ---- */
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // never submit to server

    // Block re-submit if already succeeded
    if (leadSuccessFired) return;

    // Hide any previous global error
    globalErr.hidden = true;
    globalErr.textContent = '';

    const { valid, errorFields } = validateForm();

    if (!valid) {
      // Push validation error event (technical field names only, no values)
      errorFields.forEach(fieldName => {
        dlPush({
          event:       'form_validation_error',
          form_id:     FORM_ID,
          error_field: fieldName,
        });
      });

      // Show global error summary
      globalErr.textContent = 'Uzupełnij wymagane pola oznaczone gwiazdką i wpisz poprawny adres e-mail (np. test@example.com).';
      globalErr.hidden = false;

      // Move focus to first field with error
      const firstErrField = fields[errorFields[0]];
      if (firstErrField) firstErrField.focus();
      return;
    }

    /* ----- Success path ----- */
    leadSuccessFired = true;

    // Push lead_success (GTM maps this → GA4 generate_lead + Meta Lead)
    dlPush({
      event:   'lead_success',
      form_id: FORM_ID,
    });

    // Disable the form and submit button to prevent duplicate submissions
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-disabled', 'true');
    form.querySelectorAll('input, textarea').forEach(el => { el.disabled = true; });

    // Hide form, show success panel
    form.hidden = true;
    successEl.hidden = false;
    successEl.focus();
  });
})();

/* ============================================================
   5. Cookiebot (loaded by GTM)
   — "Ustawienia prywatności" reopens the consent dialog
   — the page reloads only when a previously granted category is
     withdrawn, so already loaded libraries stop running
============================================================ */
(function initCookiebot() {
  const CATEGORIES = ['preferences', 'statistics', 'marketing'];
  const button = document.getElementById('btn-consent');
  const status = document.getElementById('consent-status');

  function readConsent() {
    const consent = window.Cookiebot.consent;
    return Object.fromEntries(CATEGORIES.map(name => [name, consent[name] === true]));
  }

  // Last known decision in this page view; null until a decision exists.
  // Covers the case where Cookiebot was ready before this script ran.
  let previous = window.Cookiebot?.hasResponse ? readConsent() : null;

  window.addEventListener('CookiebotOnConsentReady', () => {
    const current = readConsent();
    const withdrawn = previous !== null &&
      CATEGORIES.some(name => previous[name] && !current[name]);
    previous = current;
    // No loop: after the reload the first event only sets the baseline.
    if (withdrawn) window.location.reload();
  });

  button?.addEventListener('click', () => {
    if (typeof window.Cookiebot?.renew === 'function') {
      status.textContent = '';
      window.Cookiebot.renew();
    } else {
      status.textContent = 'Panel zgód nie został załadowany. Narzędzia pomiarowe wymagające zgody pozostają wyłączone.';
    }
  });
})();
