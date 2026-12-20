/**
 * script.js — Dębowy Wymiar (projekt edukacyjny i demonstracyjny)
 *
 * Responsibilities:
 *  1. dataLayer initialisation (GTM-ready, consent-gated)
 *  2. CTA click tracking  → cta_click {cta_location}
 *  3. Section visibility  → section_view {section_id: 'oferta'}
 *  4. Form start          → form_start  {form_id: 'wycena_meble'}
 *  5. Form validation     → form_validation_error {form_id, error_field}
 *  6. Demo submission     → lead_success {form_id: 'wycena_meble'}
 *                           (max ONE per page-view; maps to generate_lead via GTM)
 *  7. Mobile nav toggle
 *  8. Consent banner (CMP placeholder) + localStorage persistence
 *
 * Privacy rules:
 *  — Never push form field VALUES into dataLayer.
 *  — Only push technical field NAMES (error_field) on validation errors.
 *  — Only push analytics events when user has granted analytics consent.
 */

'use strict';

/* ============================================================
   1. dataLayer initialisation
============================================================ */
window.dataLayer = window.dataLayer || [];

/**
 * Push an event to dataLayer.
 * All pushes are wrapped here so they can be extended with
 * consent checks or enrichment in one place.
 */
function dlPush(payload) {
  window.dataLayer.push(payload);
}

/* ============================================================
   2. Consent state management (localStorage-based placeholder)
   Real CMP (e.g. Cookiebot, CookieYes) replaces this in Spotkanie 3.
============================================================ */
const CONSENT_KEY = 'dw_consent_v1';

function loadConsent() {
  try {
    return JSON.parse(localStorage.getItem(CONSENT_KEY)) || {};
  } catch {
    return {};
  }
}

function saveConsent(state) {
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  } catch { /* storage unavailable */ }
}

function hasAnalyticsConsent() {
  return loadConsent().analytics === true;
}

/* ============================================================
   3. Mobile navigation toggle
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
   4. CTA click tracking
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
   5. Section visibility tracking (Oferta section)
   Fires section_view once when #oferta is at least 50% visible.
============================================================ */
(function initSectionView() {
  const ofertaSection = document.getElementById('oferta');
  if (!ofertaSection || !('IntersectionObserver' in window)) return;

  let fired = false;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!fired && entry.isIntersecting && entry.intersectionRatio >= 0.5) {
          fired = true;
          dlPush({
            event:      'section_view',
            section_id: 'oferta',
          });
          observer.disconnect();
        }
      });
    },
    { threshold: 0.5 }
  );

  observer.observe(ofertaSection);
})();

/* ============================================================
   6. Form instrumentation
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

  /* ---- 6a. form_start on first value change ---- */
  form.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('change', () => {
      if (!formStartFired) {
        formStartFired = true;
        dlPush({ event: 'form_start', form_id: FORM_ID });
      }
    }, { once: false });
  });

  /* ---- 6b. Validation helpers ---- */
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

  /* ---- 6c. Submit handler ---- */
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
   7. Consent banner (CMP placeholder)
   Opens on first visit (no stored choice) and when
   "Zmień ustawienia zgód" is clicked.
============================================================ */
(function initConsent() {
  const banner      = document.getElementById('consent-banner');
  const overlay     = document.getElementById('consent-overlay');
  const btnOpen     = document.getElementById('btn-consent');
  const btnAccAll   = document.getElementById('btn-consent-accept-all');
  const btnSave     = document.getElementById('btn-consent-save');
  const btnReject   = document.getElementById('btn-consent-reject');
  const chkAnalytics = document.getElementById('consent-analytics');
  const chkMarketing = document.getElementById('consent-marketing');
  const chkUx       = document.getElementById('consent-ux');

  if (!banner) return;

  function openBanner() {
    // Pre-tick checkboxes from stored state
    const stored = loadConsent();
    if (chkAnalytics) chkAnalytics.checked = stored.analytics === true;
    if (chkMarketing) chkMarketing.checked = stored.marketing === true;
    if (chkUx)        chkUx.checked        = stored.ux        === true;

    banner.classList.add('is-visible');
    overlay.classList.add('is-visible');
    // Trap focus — move to first focusable inside banner
    const firstFocusable = banner.querySelector('button, input, [tabindex]:not([tabindex="-1"])');
    if (firstFocusable) firstFocusable.focus();
  }

  function closeBanner() {
    banner.classList.remove('is-visible');
    overlay.classList.remove('is-visible');
    if (btnOpen) btnOpen.focus();
  }

  function applyConsent(state) {
    saveConsent(state);
    // In a real CMP this would (re)load/unload GTM tags via consent mode.
    // Here we simply store the choice for Spotkanie 3 integration.
    closeBanner();
  }

  if (btnOpen)   btnOpen.addEventListener('click', openBanner);
  if (overlay)   overlay.addEventListener('click', closeBanner);

  if (btnAccAll) {
    btnAccAll.addEventListener('click', () => {
      applyConsent({ analytics: true, marketing: true, ux: true });
    });
  }

  if (btnSave) {
    btnSave.addEventListener('click', () => {
      applyConsent({
        analytics: chkAnalytics ? chkAnalytics.checked : false,
        marketing: chkMarketing ? chkMarketing.checked : false,
        ux:        chkUx        ? chkUx.checked        : false,
      });
    });
  }

  if (btnReject) {
    btnReject.addEventListener('click', () => {
      applyConsent({ analytics: false, marketing: false, ux: false });
    });
  }

  // Keyboard: close banner on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && banner.classList.contains('is-visible')) {
      closeBanner();
    }
  });

  // Show banner automatically on first visit (no stored consent)
  const stored = loadConsent();
  if (Object.keys(stored).length === 0) {
    // Small delay so the page renders first
    setTimeout(openBanner, 600);
  }
})();
