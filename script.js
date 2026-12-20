/* =============================================================
   style.css — Base styles, design tokens, layout, typography
   Project: Dębowy Wymiar (projekt edukacyjny i demonstracyjny)
   Stack: vanilla HTML + CSS + JS, no frameworks
============================================================= */

/* -------------------------------------------------------
   1. Design tokens (CSS custom properties)
------------------------------------------------------- */
:root {
  /* Colour palette — warm oak-inspired */
  --clr-bg:          #f5f3ef;
  --clr-surface:     #ffffff;
  --clr-surface-alt: #faf8f4;
  --clr-border:      #d8d0c4;
  --clr-border-dark: #b0a090;

  --clr-text:        #24211d;
  --clr-text-muted:  #5e584f;
  --clr-text-light:  #8c8375;

  --clr-accent:      #7a4e2d;   /* oak brown — primary CTA */
  --clr-accent-dark: #5c3a1e;
  --clr-accent-light:#efe5da;

  --clr-track:       #2f6f5e;   /* teal — analytics tags */
  --clr-track-bg:    #e6f2ee;

  --clr-error:       #c0392b;
  --clr-error-bg:    #fdf0ee;
  --clr-success:     #2f6f5e;
  --clr-success-bg:  #e6f2ee;

  --clr-footer-bg:   #2d2925;
  --clr-footer-text: #eae6df;

  /* Typography */
  --font-sans: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-size-base: 1rem;       /* 16px */
  --line-height: 1.6;

  /* Spacing scale */
  --space-1:  0.25rem;
  --space-2:  0.5rem;
  --space-3:  0.75rem;
  --space-4:  1rem;
  --space-5:  1.25rem;
  --space-6:  1.5rem;
  --space-8:  2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;

  /* Layout */
  --container-max: 1200px;
  --container-pad: var(--space-6);
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:  12px;

  /* Transitions */
  --transition: 0.18s ease;
}

/* -------------------------------------------------------
   2. Reset & base
------------------------------------------------------- */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: smooth;
  font-size: 100%;
}

body {
  font-family: var(--font-sans);
  font-size: var(--font-size-base);
  line-height: var(--line-height);
  color: var(--clr-text);
  background-color: var(--clr-bg);
  min-height: 100vh;
}

img, svg {
  display: block;
  max-width: 100%;
}

ul, ol {
  list-style: none;
}

a {
  color: var(--clr-accent);
  text-decoration: underline;
}

a:focus-visible,
button:focus-visible,
input:focus-visible,
textarea:focus-visible,
select:focus-visible {
  outline: 3px solid var(--clr-accent);
  outline-offset: 3px;
  border-radius: var(--radius-sm);
}

/* -------------------------------------------------------
   3. Screen-reader utility
------------------------------------------------------- */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
  border: 0;
}

/* -------------------------------------------------------
   4. Container
------------------------------------------------------- */
.container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--container-pad);
}

/* -------------------------------------------------------
   5. Typography scale
------------------------------------------------------- */
h1, h2, h3, h4 {
  line-height: 1.25;
  color: var(--clr-text);
}

h1 { font-size: clamp(1.6rem, 4vw, 2.4rem); font-weight: 700; }
h2 { font-size: clamp(1.3rem, 3vw, 1.9rem); font-weight: 700; margin-bottom: var(--space-8); }
h3 { font-size: clamp(1rem, 2vw, 1.2rem);   font-weight: 600; }
p  { max-width: 72ch; }

/* -------------------------------------------------------
   6. Buttons
------------------------------------------------------- */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-6);
  font-family: var(--font-sans);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.4;
  border-radius: var(--radius-md);
  border: 2px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: background-color var(--transition), color var(--transition), border-color var(--transition), box-shadow var(--transition);
  white-space: nowrap;
}

.btn-primary {
  background-color: var(--clr-accent);
  color: #fff;
  border-color: var(--clr-accent);
}
.btn-primary:hover,
.btn-primary:focus-visible {
  background-color: var(--clr-accent-dark);
  border-color: var(--clr-accent-dark);
  box-shadow: 0 4px 12px rgba(90, 58, 30, 0.25);
}

.btn-outline {
  background-color: transparent;
  color: var(--clr-accent);
  border-color: var(--clr-accent);
}
.btn-outline:hover,
.btn-outline:focus-visible {
  background-color: var(--clr-accent-light);
}

.btn-ghost {
  background-color: transparent;
  color: var(--clr-text-muted);
  border-color: var(--clr-border-dark);
}
.btn-ghost:hover,
.btn-ghost:focus-visible {
  background-color: var(--clr-bg);
}

/* -------------------------------------------------------
   7. Header / Navigation
------------------------------------------------------- */
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--clr-accent-light);
  border-bottom: 1px solid var(--clr-border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding-block: var(--space-3);
  min-height: 56px;
}

.header-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-shrink: 0;
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--clr-accent);
  letter-spacing: 0.01em;
}

.demo-badge {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--clr-text-muted);
  background-color: var(--clr-surface);
  border: 1px solid var(--clr-border-dark);
  border-radius: var(--radius-sm);
  padding: var(--space-1) var(--space-2);
  text-transform: uppercase;
  white-space: nowrap;
}

/* Nav */
.header-nav { display: flex; align-items: center; }

.nav-menu {
  display: flex;
  gap: var(--space-5);
}

.nav-menu a {
  font-size: 0.9rem;
  font-weight: 500;
  color: var(--clr-text);
  text-decoration: none;
  padding-block: var(--space-1);
  border-bottom: 2px solid transparent;
  transition: color var(--transition), border-color var(--transition);
}
.nav-menu a:hover,
.nav-menu a:focus-visible {
  color: var(--clr-accent);
  border-bottom-color: var(--clr-accent);
}

/* Hamburger */
.nav-toggle {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  width: 40px;
  height: 40px;
  padding: var(--space-2);
  background: none;
  border: 1px solid var(--clr-border-dark);
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.hamburger-line {
  display: block;
  width: 100%;
  height: 2px;
  background-color: var(--clr-text);
  border-radius: 2px;
  transition: transform var(--transition), opacity var(--transition);
}

/* -------------------------------------------------------
   8. Hero section
------------------------------------------------------- */
.hero {
  background-color: var(--clr-surface);
  border-bottom: 1px solid var(--clr-border);
  padding-block: var(--space-16) var(--space-12);
}

.hero-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-12);
  align-items: center;
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.hero h1 {
  color: var(--clr-text);
}

.hero-lead {
  font-size: 1.05rem;
  color: var(--clr-text-muted);
  max-width: 56ch;
}

/* Hero image placeholder */
.hero-image {
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-placeholder {
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: var(--clr-accent-light);
  border: 2px dashed var(--clr-border-dark);
  border-radius: var(--radius-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-4);
  padding: var(--space-6);
  text-align: center;
}

.image-placeholder svg {
  width: 80px;
  height: 80px;
  opacity: 0.5;
}

.image-placeholder__caption {
  font-size: 0.85rem;
  color: var(--clr-text-muted);
  max-width: 28ch;
  margin-inline: auto;
}

.image-placeholder__caption small {
  display: block;
  margin-top: var(--space-1);
  color: var(--clr-text-light);
  font-size: 0.75rem;
}

/* -------------------------------------------------------
   9. Oferta section
------------------------------------------------------- */
.oferta {
  padding-block: var(--space-16);
  background-color: var(--clr-surface-alt);
  border-bottom: 1px solid var(--clr-border);
}

.oferta-cta {
  margin-top: var(--space-10);
  text-align: center;
}

/* -------------------------------------------------------
   10. Wycena / Process section
------------------------------------------------------- */
.wycena {
  padding-block: var(--space-16);
  background-color: var(--clr-surface);
  border-bottom: 1px solid var(--clr-border);
}

/* -------------------------------------------------------
   11. Formularz section
------------------------------------------------------- */
.formularz-section {
  padding-block: var(--space-16);
  background-color: var(--clr-surface-alt);
  border-bottom: 1px solid var(--clr-border);
}

.formularz-section h2 { text-align: center; }

.demo-label {
  font-size: 0.75em;
  font-weight: 500;
  color: var(--clr-text-muted);
  display: block;
  margin-top: var(--space-1);
}

.formularz-desc {
  max-width: 72ch;
  margin-inline: auto;
  margin-bottom: var(--space-10);
  text-align: center;
  color: var(--clr-text-muted);
  font-size: 0.95rem;
}

/* -------------------------------------------------------
   12. Responsive breakpoints
------------------------------------------------------- */
@media (max-width: 768px) {
  /* Header: show hamburger, hide nav by default */
  .nav-toggle {
    display: flex;
  }

  .nav-menu {
    display: none;
    position: absolute;
    top: 56px;
    left: 0;
    right: 0;
    flex-direction: column;
    gap: 0;
    background-color: var(--clr-surface);
    border-bottom: 2px solid var(--clr-border);
    padding-block: var(--space-4);
    z-index: 99;
  }

  .nav-menu.is-open {
    display: flex;
  }

  .nav-menu a {
    padding: var(--space-3) var(--container-pad);
    font-size: 1rem;
    border-bottom: none;
    border-top: 1px solid var(--clr-border);
  }

  /* Demo badge hides on small screens to save space */
  .demo-badge {
    display: none;
  }

  /* Hero: stack vertically, text first, image second */
  .hero {
    padding-block: var(--space-10) var(--space-8);
  }

  .hero-inner {
    grid-template-columns: 1fr;
    gap: var(--space-8);
  }

  .hero h1 { font-size: 1.5rem; }
  .hero-lead { font-size: 1rem; }

  .hero-image { order: 2; }
  .hero-content { order: 1; }

  /* General section padding */
  .oferta,
  .wycena,
  .formularz-section {
    padding-block: var(--space-10);
  }
}

@media (max-width: 480px) {
  :root {
    --container-pad: var(--space-4);
  }

  .btn {
    width: 100%;
    text-align: center;
  }
}
