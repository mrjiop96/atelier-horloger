// ===== À PERSONNALISER =====
// Change seulement le texte entre guillemets.
window.CONFIG = {
  prenom: "Justine",                                   // prénom de la personne qui joue
  offertPar: "Marine et Nicolas",                      // qui offre
  cadeau: "Sport 2000",                 // le cadeau (grand titre du bon)
  lieu: "Un bon d'achat à utiliser dans ton magasin Sport 2000",  // précision sous le titre
  message: "Tu as déjoué tous les pièges de Maître Anselme. À toi de choisir ce qui te fait plaisir !",
  validite: "",
  suivi: "atelier-horloger-7408d289723e"               // canal ntfy : abonne-toi à ce nom dans l'appli ntfy pour être prévenu
};

// Un lien par joueur : …/?j=Paul remplace le prénom.
(function () {
  var j = new URLSearchParams(location.search).get('j');
  if (j && j.trim()) {
    j = j.trim().slice(0, 30);
    // Pas Justine : pas de bon cadeau à la fin, juste « Bravo, vous avez fini ! ».
    window.CONFIG.invite = [window.CONFIG.prenom.toLowerCase(), 'juju'].indexOf(j.toLowerCase()) < 0;
    window.CONFIG.prenom = j.charAt(0).toUpperCase() + j.slice(1).toLowerCase();
  }
})();
