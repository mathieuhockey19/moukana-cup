const config = {
  formulaireInscription: '',
  videoYouTube: '',
  archivesVisibles: false,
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

function ajouterListe(zone, titre, elements) {
  const enTete = document.createElement('h3');
  enTete.textContent = titre;

  const liste = document.createElement('ul');
  for (const texte of elements) {
    const ligne = document.createElement('li');
    ligne.textContent = texte;
    liste.append(ligne);
  }

  zone.append(enTete, liste);
}

async function afficherArchives() {
  const zone = document.querySelector('#archives-contenu');

  if (!config.archivesVisibles) {
    zone.textContent = 'Les archives seront disponibles prochainement.';
    return;
  }

  zone.textContent = 'Chargement des archives…';

  try {
    const reponse = await fetch('./data/archives.json');
    if (!reponse.ok) throw new Error('Export indisponible');
    const donnees = await reponse.json();

    zone.replaceChildren();
    ajouterListe(zone, 'Équipes', donnees.equipes.map(({ nom, groupe }) =>
      [nom, groupe].filter(Boolean).join(' · ')
    ));
    ajouterListe(zone, 'Calendrier', donnees.matchs.map((match) => {
      const horaire = [match.date, match.heure].filter(Boolean).join(' à ');
      return [`${match.equipeA} – ${match.equipeB}`, horaire]
        .filter(Boolean)
        .join(' · ');
    }));
  } catch {
    zone.textContent = 'Les archives sont temporairement indisponibles.';
  }
}

void afficherArchives();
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
