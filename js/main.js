/* ==========================================================
   PORTFOLIO DAVID ELION – BTS SIO SISR
   Fichier : js/main.js (version corrigée)
   Rôle : thème clair/sombre, menu mobile, année du pied de page,
          animations au défilement.
   ========================================================== */

/* On attend que toute la page HTML soit chargée avant d'agir.
   Sans ça, si le script est lu trop tôt, il ne trouve pas le bouton
   et rien ne fonctionne. */
document.addEventListener("DOMContentLoaded", function () {

  var racine = document.documentElement; // la balise <html>

  /* Indique au CSS que JavaScript fonctionne
     (amélioration progressive : sans JS, le menu reste visible) */
  racine.classList.add("js");

  /* ---------- 1. Thème clair / sombre ---------- */

  // On cherche le bouton sous plusieurs noms possibles, pour être sûr de le trouver
  var boutonTheme = document.querySelector(
    ".theme-toggle, #theme-toggle, [data-theme-toggle]"
  );

  // Lit le thème enregistré (try/catch : certains navigateurs bloquent localStorage)
  function lireTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  function enregistrerTheme(valeur) {
    try { localStorage.setItem("theme", valeur); } catch (e) { /* on ignore */ }
  }

  // Applique un thème : "sombre" ou "clair"
  function appliquerTheme(theme) {
    if (theme === "sombre") {
      racine.setAttribute("data-theme", "sombre"); // active les variables sombres du CSS
    } else {
      racine.removeAttribute("data-theme");        // revient aux variables claires
    }

    // Met à jour le bouton (icône + texte pour les lecteurs d'écran)
    if (boutonTheme) {
      var estSombre = theme === "sombre";
      boutonTheme.textContent = estSombre ? "☀️" : "🌙";
      boutonTheme.setAttribute("aria-pressed", estSombre ? "true" : "false");
      boutonTheme.setAttribute(
        "aria-label",
        estSombre ? "Passer au thème clair" : "Passer au thème sombre"
      );
    }
  }

  // Au chargement : thème enregistré, sinon préférence de l'appareil
  var themeDepart = lireTheme();
  if (!themeDepart) {
    var prefereSombre = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    themeDepart = prefereSombre ? "sombre" : "clair";
  }
  appliquerTheme(themeDepart);

  // Au clic : on inverse le thème et on le mémorise
  if (boutonTheme) {
    boutonTheme.addEventListener("click", function () {
      var nouveau = racine.getAttribute("data-theme") === "sombre" ? "clair" : "sombre";
      appliquerTheme(nouveau);
      enregistrerTheme(nouveau);
    });
  }

  /* ---------- 2. Menu mobile ---------- */

  var boutonMenu = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".site-nav");

  function fermerMenu() {
    if (!boutonMenu || !menu) return;
    menu.classList.remove("ouvert");
    boutonMenu.setAttribute("aria-expanded", "false");
  }

  if (boutonMenu && menu) {
    boutonMenu.addEventListener("click", function () {
      var ouvert = menu.classList.toggle("ouvert");
      // aria-expanded dit aux lecteurs d'écran si le menu est ouvert
      boutonMenu.setAttribute("aria-expanded", ouvert ? "true" : "false");
    });

    // La touche Échap ferme le menu et remet le focus sur le bouton
    document.addEventListener("keydown", function (evenement) {
      if (evenement.key === "Escape" && menu.classList.contains("ouvert")) {
        fermerMenu();
        boutonMenu.focus();
      }
    });
  }

  /* ---------- 3. Année du pied de page ---------- */

  var annee = String(new Date().getFullYear());
  document.querySelectorAll("#annee, .annee, [data-annee]").forEach(function (el) {
    el.textContent = annee;
  });

  /* ---------- 4. Animations au défilement ---------- */

  var elementsAnimes = document.querySelectorAll(".reveal, .animer, [data-reveal]");

  // Si l'utilisateur a demandé moins d'animations, ou si le navigateur est ancien,
  // on affiche tout directement
  var moinsAnimations = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function afficher(el) {
    el.classList.add("visible", "est-visible");
  }

  if (moinsAnimations || !("IntersectionObserver" in window)) {
    elementsAnimes.forEach(afficher);
  } else {
    // IntersectionObserver prévient quand un élément entre dans l'écran
    var observateur = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (entree) {
        if (entree.isIntersecting) {
          afficher(entree.target);
          observateur.unobserve(entree.target); // une seule animation par élément
        }
      });
    }, { threshold: 0.15 });

    elementsAnimes.forEach(function (el) { observateur.observe(el); });
  }
});
