/* =========================================================
   Portfolio de David Elion – BTS SIO option SISR
   Fichier : js/main.js
   Rôle    : le "comportement" du site
             1. Signaler que JavaScript est actif
             2. Thème clair / sombre (mémorisé)
             3. Menu mobile (bouton à 3 barres)
             4. Année automatique dans le pied de page
             5. Animations d'apparition au défilement
   Principe : amélioration progressive. Sans JavaScript,
              le site reste lisible et utilisable.
   ========================================================= */

/* ---------------------------------------------------------
   0. Configuration : les sélecteurs utilisés dans le HTML.
   Les regrouper ici permet de les modifier à un seul endroit.
   --------------------------------------------------------- */
const CONFIG = {
  boutonTheme: '#theme-toggle, .theme-toggle',
  boutonMenu: '#menu-toggle, .menu-toggle, .nav-toggle',
  menu: '#menu-principal, .nav-menu, nav ul',
  annee: '#annee, [data-annee]',
  elementsAnimes: '.reveal, .apparition',
  cleStockage: 'theme-portfolio',
};

const racine = document.documentElement; // la balise <html>

/* ---------------------------------------------------------
   1. JavaScript est actif : on ajoute la classe "js" sur <html>.
   Le CSS ne replie le menu mobile que si cette classe existe.
   --------------------------------------------------------- */
racine.classList.add('js');

/* ---------------------------------------------------------
   2. Thème clair / sombre
   - Priorité au choix enregistré par le visiteur (localStorage)
   - Sinon, on suit le réglage de son appareil
   - Le CSS change les couleurs via [data-theme="sombre"]
   --------------------------------------------------------- */
function appliquerTheme(theme) {
  if (theme === 'sombre') {
    racine.setAttribute('data-theme', 'sombre');
  } else {
    racine.removeAttribute('data-theme');
  }

  const bouton = document.querySelector(CONFIG.boutonTheme);
  if (bouton) {
    const estSombre = theme === 'sombre';
    // aria-pressed indique aux lecteurs d'écran l'état du bouton
    bouton.setAttribute('aria-pressed', String(estSombre));
    bouton.setAttribute(
      'aria-label',
      estSombre ? 'Activer le thème clair' : 'Activer le thème sombre'
    );
    bouton.textContent = estSombre ? '☀️' : '🌙';
  }
}

function themeDeDepart() {
  const themeEnregistre = localStorage.getItem(CONFIG.cleStockage);
  if (themeEnregistre) return themeEnregistre;

  const prefereSombre = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return prefereSombre ? 'sombre' : 'clair';
}

appliquerTheme(themeDeDepart());

const boutonTheme = document.querySelector(CONFIG.boutonTheme);
if (boutonTheme) {
  boutonTheme.addEventListener('click', () => {
    const nouveauTheme =
      racine.getAttribute('data-theme') === 'sombre' ? 'clair' : 'sombre';
    appliquerTheme(nouveauTheme);
    localStorage.setItem(CONFIG.cleStockage, nouveauTheme); // mémorisation
  });
}

/* ---------------------------------------------------------
   3. Menu mobile
   - Le bouton ouvre / ferme le menu
   - aria-expanded dit si le menu est ouvert (accessibilité)
   - La touche Échap ou un clic sur un lien referme le menu
   --------------------------------------------------------- */
const boutonMenu = document.querySelector(CONFIG.boutonMenu);
const menu = document.querySelector(CONFIG.menu);

function ouvrirFermerMenu(ouvrir) {
  if (!boutonMenu || !menu) return;
  boutonMenu.setAttribute('aria-expanded', String(ouvrir));
  boutonMenu.classList.toggle('ouvert', ouvrir); // barres -> croix
  menu.classList.toggle('ouvert', ouvrir);       // affiche le menu
}

if (boutonMenu && menu) {
  boutonMenu.addEventListener('click', () => {
    const estOuvert = boutonMenu.getAttribute('aria-expanded') === 'true';
    ouvrirFermerMenu(!estOuvert);
  });

  // Touche Échap : on ferme et on remet le focus sur le bouton
  document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && boutonMenu.getAttribute('aria-expanded') === 'true') {
      ouvrirFermerMenu(false);
      boutonMenu.focus();
    }
  });

  // Clic sur un lien du menu : on ferme (utile sur téléphone)
  menu.querySelectorAll('a').forEach((lien) => {
    lien.addEventListener('click', () => ouvrirFermerMenu(false));
  });
}

/* ---------------------------------------------------------
   4. Année automatique dans le pied de page
   Plus besoin de modifier "© 2026" chaque année.
   --------------------------------------------------------- */
document.querySelectorAll(CONFIG.annee).forEach((element) => {
  element.textContent = new Date().getFullYear();
});

/* ---------------------------------------------------------
   5. Animations d'apparition au défilement
   - IntersectionObserver détecte quand un bloc entre à l'écran
   - On ajoute alors la classe "visible" (le CSS fait l'animation)
   - Si le visiteur a demandé à réduire les animations,
     on affiche tout directement, sans effet.
   --------------------------------------------------------- */
const elementsAnimes = document.querySelectorAll(CONFIG.elementsAnimes);
const reduireAnimations = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduireAnimations || !('IntersectionObserver' in window)) {
  // Pas d'animation : tout est visible tout de suite
  elementsAnimes.forEach((element) => element.classList.add('visible'));
} else {
  const observateur = new IntersectionObserver(
    (entrees) => {
      entrees.forEach((entree) => {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          observateur.unobserve(entree.target); // une seule fois suffit
        }
      });
    },
    { threshold: 0.15 } // déclenche quand 15 % du bloc est visible
  );

  elementsAnimes.forEach((element) => observateur.observe(element));
}
