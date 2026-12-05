// ===== À PERSONNALISER =====
// Change seulement le texte entre guillemets.
window.CONFIG = {
  cadeauPour: ["Justine", "Juju"],                   // qui a le bon à la fin (le joueur tape son prénom au début)
  offertPar: "Marine et Nicolas",                      // qui offre
  cadeau: "Surprise !",                 // le cadeau (grand titre du bon)
  lieu: "Tu vas recevoir dans ta boîte aux lettres un cadeau pour ton nouveau hobby !",  // précision sous le titre
  message: "",
  validite: "",
  suivi: "atelier-horloger-7408d289723e"               // canal ntfy : abonne-toi à ce nom dans l'appli ntfy pour être prévenu
};

// Prénom du joueur : tapé sur l'écran d'accueil, ou donné par le lien …/?j=Paul.
// Pas dans cadeauPour (casse ignorée) : pas de bon à la fin, juste « Bravo, vous avez fini ! ».
window.CONFIG.prenom = '';
window.CONFIG.choisirPrenom = function (nom) {
  nom = String(nom || '').trim().slice(0, 30);
  if (!nom) { return false; }
  var liste = window.CONFIG.cadeauPour.map(function (n) { return n.toLowerCase(); });
  window.CONFIG.invite = liste.indexOf(nom.toLowerCase()) < 0;
  window.CONFIG.prenom = nom.charAt(0).toUpperCase() + nom.slice(1).toLowerCase();
  return true;
};
window.CONFIG.prenomLien = new URLSearchParams(location.search).get('j') || '';
