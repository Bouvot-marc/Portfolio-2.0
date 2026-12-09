/* =========================================================
   script.js — Portfolio Marc BOUVOT
   Seul fichier JavaScript du site, partagé par toutes les pages.
   Il ajoute seulement des animations : sans JavaScript, le site
   reste complet et lisible (tout est affiché directement).
     1. Bouton "retour en haut" qui apparaît quand on descend
     2. Cartes qui apparaissent en fondu quand on arrive dessus
     3. Cartes qui s'inclinent en 3D sous la souris
     4. Menu « burger » sur téléphone
     5. Nom de l'accueil tapé comme à la machine à écrire
   Si l'utilisateur a demandé « moins d'animations » dans son
   système, on ne garde que des fondus (pas de mouvement).
   ========================================================= */

// Indique au CSS que JavaScript fonctionne (voir ".js ..." dans styles.css)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
    const moinsAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    boutonRetourHaut();
    apparitionCartes();
    inclinaisonCartes(moinsAnimations);
    menuBurger();
    machineAEcrire(moinsAnimations);
});


/* 1. Bouton "retour en haut" : caché tout en haut, visible après 300 px */
function boutonRetourHaut() {
    const bouton = document.querySelector(".retour-haut");
    if (!bouton) {
        return;
    }

    const SEUIL = 300; // nombre de pixels à descendre avant d'afficher le bouton

    function mettreAJourBouton() {
        if (window.scrollY > SEUIL) {
            bouton.classList.add("visible");
        } else {
            bouton.classList.remove("visible");
        }
    }

    window.addEventListener("scroll", mettreAJourBouton, { passive: true });
    mettreAJourBouton(); // état de départ (page rechargée au milieu par exemple)
}


/* 2. Cartes qui apparaissent en fondu quand elles entrent dans l'écran */
function apparitionCartes() {
    const cartes = document.querySelectorAll(".card");
    if (cartes.length === 0 || !("IntersectionObserver" in window)) {
        return; // vieux navigateur : les cartes restent affichées normalement
    }

    // à partir d'ici seulement, le CSS cache les cartes en attendant qu'on arrive dessus
    document.documentElement.classList.add("anim-cartes");

    const observateur = new IntersectionObserver(function (entrees) {
        let rang = 0; // cartes qui arrivent ensemble : petit décalage entre elles
        entrees.forEach(function (entree) {
            if (entree.isIntersecting) {
                entree.target.style.setProperty("--delai", (rang * 120) + "ms");
                entree.target.classList.add("apparue");
                observateur.unobserve(entree.target); // l'animation ne se fait qu'une fois
                rang++;
            }
        });
    }, { threshold: 0, rootMargin: "0px 0px -60px 0px" });

    cartes.forEach(function (carte) {
        observateur.observe(carte);
    });
}


/* 3. Inclinaison 3D des cartes : la carte « regarde » la souris */
function inclinaisonCartes(moinsAnimations) {
    // seulement avec une souris (pas sur téléphone) et si les animations sont permises
    if (moinsAnimations || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return;
    }

    document.querySelectorAll(".card").forEach(function (carte) {
        // angle maximum en degrés : plus petit pour les grandes cartes
        const ANGLE_MAX = carte.classList.contains("card-large") ? 1.5 : 5;

        carte.addEventListener("pointermove", function (evenement) {
            const cadre = carte.getBoundingClientRect();
            const x = (evenement.clientX - cadre.left) / cadre.width;   // 0 à gauche, 1 à droite
            const y = (evenement.clientY - cadre.top) / cadre.height;   // 0 en haut, 1 en bas
            carte.style.setProperty("--incl-y", ((x - 0.5) * 2 * ANGLE_MAX).toFixed(2) + "deg");
            carte.style.setProperty("--incl-x", ((0.5 - y) * 2 * ANGLE_MAX).toFixed(2) + "deg");
            carte.style.setProperty("--lumiere-x", (x * 100).toFixed(1) + "%");
            carte.style.setProperty("--lumiere-y", (y * 100).toFixed(1) + "%");
        });

        carte.addEventListener("pointerleave", function () {
            carte.style.setProperty("--incl-x", "0deg");
            carte.style.setProperty("--incl-y", "0deg");
        });
    });
}


/* 4. Menu burger : sur téléphone, le menu se replie derrière un bouton « Menu » */
function menuBurger() {
    const entete = document.querySelector("header");
    const bouton = document.querySelector(".menu-burger");
    if (!entete || !bouton) {
        return; // page sans bouton : le menu reste affiché comme avant
    }

    entete.classList.add("avec-burger");

    function fermerMenu() {
        entete.classList.remove("menu-ouvert");
        bouton.setAttribute("aria-expanded", "false");
    }

    bouton.addEventListener("click", function () {
        const ouvert = entete.classList.toggle("menu-ouvert");
        bouton.setAttribute("aria-expanded", ouvert ? "true" : "false");
    });

    // touche Échap : referme le menu
    document.addEventListener("keydown", function (evenement) {
        if (evenement.key === "Escape" && entete.classList.contains("menu-ouvert")) {
            fermerMenu();
            bouton.focus();
        }
    });
}


/* 5. Machine à écrire : le texte de .machine s'écrit lettre par lettre */
function machineAEcrire(moinsAnimations) {
    const zone = document.querySelector(".machine");
    if (!zone || moinsAnimations) {
        return; // moins d'animations : le nom est affiché directement
    }

    const texte = zone.textContent.trim();
    const titre = zone.closest("h1, h2, p") || zone;
    titre.setAttribute("aria-label", texte); // les lecteurs d'écran lisent le nom en entier
    zone.setAttribute("aria-hidden", "true");

    // une balise <span> par lettre : les lettres pas encore tapées gardent leur place (rien ne bouge)
    zone.textContent = "";
    const lettres = [];
    for (const caractere of texte) {
        const lettre = document.createElement("span");
        lettre.className = "lettre";
        lettre.textContent = caractere;
        zone.appendChild(lettre);
        lettres.push(lettre);
    }

    const curseur = document.createElement("span");
    curseur.className = "curseur";
    zone.prepend(curseur);

    const VITESSE = 110; // millisecondes entre deux lettres
    let rang = 0;

    function taperLettre() {
        if (rang >= lettres.length) {
            curseur.classList.add("fin"); // clignote encore un peu puis disparaît
            return;
        }
        lettres[rang].classList.add("tapee");
        lettres[rang].after(curseur);
        rang++;
        // petite pause après un espace, comme une vraie frappe
        setTimeout(taperLettre, lettres[rang - 1].textContent === " " ? VITESSE * 2 : VITESSE);
    }

    setTimeout(taperLettre, 500);
}
