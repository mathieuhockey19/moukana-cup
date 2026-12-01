const config = {
  formulaireInscription: '',
  videoYouTube: '',
};

function ajouterLien(zone, texte, url) {
  const lien = document.createElement('a');
  lien.href = url;
  lien.textContent = texte;
  lien.className = 'button';
  zone.append(lien);
}

const inscription = document.querySelector('#inscription-contenu');
if (config.formulaireInscription) {
  ajouterLien(inscription, 'Ouvrir le formulaire', config.formulaireInscription);
} else {
  inscription.textContent = 'Les inscriptions ouvriront prochainement.';
}

const live = document.querySelector('#live-contenu');
const video = config.videoYouTube.trim();

if (/^[\w-]{11}$/.test(video)) {
  const lecteur = document.createElement('iframe');
  lecteur.src = `https://www.youtube-nocookie.com/embed/${video}`;
  lecteur.title = 'MouKANA Cup en direct sur YouTube';
  lecteur.allowFullscreen = true;
  lecteur.loading = 'lazy';
  live.append(lecteur);
  ajouterLien(live, 'Ouvrir sur YouTube', `https://www.youtube.com/watch?v=${video}`);
} else {
  live.textContent = 'Le lecteur sera disponible à l’ouverture du direct.';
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
