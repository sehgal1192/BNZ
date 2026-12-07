import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

// media query match that indicates mobile/tablet width
const isDesktop = window.matchMedia('(min-width: 900px)');

/**
 * Closes the open nav dropdown (desktop) or the nav menu (mobile) on Escape
 * @param {KeyboardEvent} e keydown event
 */
function closeOnEscape(e) {
  if (e.code === 'Escape') {
    const nav = document.getElementById('nav');
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections);
      navSectionExpanded.focus();
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections);
      nav.querySelector('button').focus();
    }
  }
}

/**
 * Closes the open nav dropdown (desktop) or the nav menu (mobile) when focus leaves the nav
 * @param {FocusEvent} e focusout event
 */
function closeOnFocusLost(e) {
  const nav = e.currentTarget;
  if (!nav.contains(e.relatedTarget)) {
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections, false);
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections, false);
    }
  }
}

/**
 * Toggles all nav sections
 * @param {Element} sections The container element
 * @param {Boolean|string} expanded Whether the element should be expanded or collapsed
 */
function toggleAllNavSections(sections, expanded = false) {
  if (!sections) return;
  sections.querySelectorAll('.nav-drop > button').forEach((button) => {
    button.setAttribute('aria-expanded', expanded);
  });
}

/**
 * Toggles the entire nav
 * @param {Element} nav The container element
 * @param {Element} navSections The nav sections within the container element
 * @param {*} forceExpanded Optional param to force nav expand behavior when not null
 */
function toggleMenu(nav, navSections, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = (expanded || isDesktop.matches) ? '' : 'hidden';
  // the desktop nav is always expanded, so aria-expanded only applies to the mobile menu
  if (isDesktop.matches) nav.removeAttribute('aria-expanded');
  else nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  toggleAllNavSections(navSections, expanded || isDesktop.matches ? 'false' : 'true');
  button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');

  // enable menu collapse on escape keypress
  if (!expanded || isDesktop.matches) {
    // collapse menu on escape press
    window.addEventListener('keydown', closeOnEscape);
    // collapse menu on focus lost
    nav.addEventListener('focusout', closeOnFocusLost);
  } else {
    window.removeEventListener('keydown', closeOnEscape);
    nav.removeEventListener('focusout', closeOnFocusLost);
  }
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  // decorate nav DOM
  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  const navChildren = [...nav.children];
  if (navChildren[0]) {
    navChildren[0].classList.add('nav-audience');
    const audienceList = navChildren[0].querySelector('ul');
    if (audienceList) {
      const personal = document.createElement('li');
      personal.innerHTML = '<a href="/" aria-current="page">Personal</a>';
      audienceList.prepend(personal);

      const wrapper = navChildren[0].querySelector('.default-content-wrapper');
      if (wrapper) {
        const utility = document.createElement('ul');
        utility.className = 'nav-utility';
        utility.innerHTML = '<li><a href="/locations"><span class="nav-symbol nav-location" aria-hidden="true"></span><span>Find a branch or ATM</span></a></li><li><a href="/help"><span class="nav-symbol nav-help" aria-hidden="true"></span><span>Help</span></a></li>';
        wrapper.append(utility);
      }
    }
  }
  if (navChildren[1]) {
    navChildren[1].classList.add('nav-sections');

    const sectionWrapper = navChildren[1].querySelector(':scope > .default-content-wrapper');
    if (sectionWrapper) {
      const brandPicture = sectionWrapper.querySelector(':scope > p');
      const brand = document.createElement('div');
      brand.className = 'nav-brand';
      if (brandPicture) brand.append(brandPicture);
      nav.insertBefore(brand, navChildren[1]);

      sectionWrapper.querySelectorAll(':scope > p').forEach((element) => {
        if (!element.querySelector('.icon-search')) return;
        const tools = document.createElement('div');
        tools.className = 'nav-tools';
        tools.innerHTML = `
          <a class="nav-tool nav-search" href="/search" aria-label="Search BNZ">
            <span class="icon icon-search"></span>
            <span>Search</span>
          </a>
          <a class="nav-tool nav-register" href="/register"><span class="nav-symbol nav-user" aria-hidden="true"></span><span>Register</span></a>
          <a class="nav-tool nav-login" href="/login-choices">Log in</a>`;
        element.replaceWith(tools);
        nav.append(tools);
      });
    }
  }

  const navBrand = nav.querySelector('.nav-brand');
  const brandLink = navBrand?.querySelector('.button');
  if (brandLink) {
    brandLink.className = '';
    brandLink.closest('.button-container').className = '';
  }

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    const secondaryLabels = {
      'Products & Services': 'Ngā hautaonga me ngā ratonga',
      'Calculators & rates': 'Ngā tātaitai me ngā pāpātanga',
      'Guides & articles': 'Ngā tuhinga me ngā aratohu',
    };

    navSections.querySelectorAll(':scope .default-content-wrapper > ul > li').forEach((navSection) => {
      const subList = navSection.querySelector(':scope > ul');
      if (!subList) return;
      navSection.classList.add('nav-drop');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-expanded', false);
      const labelText = navSection.querySelector(':scope > p')?.textContent.trim()
        || navSection.firstChild?.textContent?.trim()
        || '';
      [...navSection.childNodes].forEach((node) => {
        if (node !== subList) button.append(node);
      });
      const secondaryText = secondaryLabels[labelText];
      if (secondaryText) {
        const secondary = document.createElement('span');
        secondary.className = 'nav-secondary-label';
        secondary.textContent = secondaryText;
        button.append(secondary);
      }
      navSection.prepend(button);
      button.addEventListener('click', () => {
        const expanded = button.getAttribute('aria-expanded') === 'true';
        if (isDesktop.matches) {
          button.focus();
          toggleAllNavSections(navSections);
        }
        button.setAttribute('aria-expanded', !expanded);
      });

      const label = navSection.querySelector('a');
      if (label) {
        const secondaryLabel = document.createElement('div');
        secondaryLabel.className = 'nav-secondary-label';
        secondaryLabel.textContent = secondaryLabels[label.textContent.trim()] || '';
        navSection.append(secondaryLabel);
      }
    });
  }

  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav, navSections));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');
  toggleMenu(nav, navSections, isDesktop.matches);
  isDesktop.addEventListener('change', () => toggleMenu(nav, navSections, isDesktop.matches));

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
