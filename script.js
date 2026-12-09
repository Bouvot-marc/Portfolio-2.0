/* =========================================================
   script.js — Portfolio Marc BOUVOT
   Seul fichier JavaScript du site, partagé par toutes les pages.
   Bouton "retour en haut" : caché tout en haut de la page,
   il apparaît (avec une animation CSS) quand on descend.
   Sans JavaScript, le bouton reste simplement toujours visible.
   ========================================================= */

// Indique au CSS que JavaScript fonctionne (voir ".js .retour-haut" dans styles.css)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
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
});
