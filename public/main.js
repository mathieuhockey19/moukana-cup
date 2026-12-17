const config = {
  videoYouTube: '',
};

function ajouterLien(zone, texte, url) {
  const lien = document.createElement('a');
  lien.href = url;
  lien.textContent = texte;
  lien.className = 'button';
  zone.append(lien);
  return lien;
}

const live = document.querySelector('#live-contenu');
const video = config.videoYouTube.trim();

if (live && /^[\w-]{11}$/.test(video)) {
  document.querySelector('#live-status').hidden = true;
  const lecteur = document.createElement('iframe');
  lecteur.src = `https://www.youtube-nocookie.com/embed/${video}`;
  lecteur.title = 'Moukana Cup en direct sur YouTube';
  lecteur.dataset.enTitle = 'Moukana Cup live on YouTube';
  lecteur.allowFullscreen = true;
  lecteur.loading = 'lazy';
  live.append(lecteur);
  const link = ajouterLien(live, 'Ouvrir sur YouTube', `https://www.youtube.com/watch?v=${video}`);
  link.dataset.en = 'Watch on YouTube';
}

const menuButton = document.querySelector('#menu-button');
const navigation = document.querySelector('#navigation');

function fermerMenu(rendreFocus = false) {
  menuButton.setAttribute('aria-expanded', 'false');
  if (rendreFocus) menuButton.focus();
}

menuButton.hidden = false;
menuButton.addEventListener('click', () => {
  const ouvert = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!ouvert));
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) fermerMenu();
});

document.querySelector('.topbar').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    fermerMenu(true);
  }
});

const languageKey = 'moukana-language';
const validLanguages = ['fr', 'en'];
const storageNames = ['localStorage', 'sessionStorage'];
const translationTargets = [
  ['data-en', null],
  ['data-en-aria-label', 'aria-label'],
  ['data-en-alt', 'alt'],
  ['data-en-content', 'content'],
  ['data-en-title', 'title'],
];

const localized = translationTargets.flatMap(([marker, attribute]) =>
  Array.from(document.querySelectorAll(`[${marker}]`), (element) => ({
    element,
    attribute,
    fr: attribute ? element.getAttribute(attribute) : element.textContent,
    en: element.getAttribute(marker),
  })),
);

function readLanguage() {
  for (const storageName of storageNames) {
    try {
      const language = window[storageName].getItem(languageKey);
      if (validLanguages.includes(language)) return language;
    } catch {
      // Continue when browser storage is unavailable.
    }
  }
  return null;
}

function rememberLanguage(language) {
  for (const storageName of storageNames) {
    try {
      window[storageName].setItem(languageKey, language);
    } catch {
      // The current page can still be translated without storage.
    }
  }
}

const languageButton = document.createElement('button');
languageButton.type = 'button';
languageButton.className = 'language-button';
languageButton.setAttribute('aria-haspopup', 'dialog');
languageButton.setAttribute('aria-controls', 'language-dialog');
navigation.before(languageButton);

const languageDialog = document.createElement('dialog');
languageDialog.id = 'language-dialog';
languageDialog.className = 'language-dialog';
languageDialog.setAttribute('aria-labelledby', 'language-dialog-title');
languageDialog.innerHTML = `
  <h2 id="language-dialog-title"><span lang="fr">Choisis ta langue</span> / <span lang="en">Choose your language</span></h2>
  <div class="language-options">
    <button class="button" type="button" lang="fr" data-choose-language="fr">Français</button>
    <button class="button" type="button" lang="en" data-choose-language="en">English</button>
  </div>
`;
document.body.append(languageDialog);

const languageOptions = languageDialog.querySelectorAll('[data-choose-language]');
let selectedLanguage = readLanguage();

function applyLanguage(language) {
  document.documentElement.lang = language;
  for (const translation of localized) {
    const { element, attribute } = translation;
    if (attribute) element.setAttribute(attribute, translation[language]);
    else element.textContent = translation[language];
  }
  languageButton.textContent = language === 'en' ? 'English' : 'Français';
  languageButton.setAttribute('aria-label', language === 'en' ? 'Change language (English)' : 'Changer de langue (français)');
  languageOptions.forEach((option) => {
    option.setAttribute('aria-pressed', String(option.dataset.chooseLanguage === language));
  });
  document.dispatchEvent(new CustomEvent('moukana:languagechange', { detail: language }));
}

languageButton.addEventListener('click', () => languageDialog.showModal());
languageOptions.forEach((option) => {
  option.addEventListener('click', () => {
    selectedLanguage = option.dataset.chooseLanguage;
    rememberLanguage(selectedLanguage);
    applyLanguage(selectedLanguage);
    languageDialog.close();
    languageButton.focus();
  });
});
languageDialog.addEventListener('cancel', () => {
  if (!selectedLanguage) {
    selectedLanguage = 'fr';
    rememberLanguage(selectedLanguage);
  }
});
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  const language = readLanguage();
  if (language && language !== selectedLanguage) {
    selectedLanguage = language;
    applyLanguage(language);
    if (languageDialog.open) languageDialog.close();
  }
});

applyLanguage(selectedLanguage ?? 'fr');
if (!selectedLanguage) languageDialog.showModal();
