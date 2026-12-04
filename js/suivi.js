// Notifications ntfy (appli gratuite sur téléphone) : début et fin de partie de chaque joueur.
// Rien n'est envoyé en local (file:, localhost) pour ne pas déclencher pendant les tests.
window.Suivi = (function () {
  'use strict';
  var h = location.hostname;
  var actif = !!(window.CONFIG && CONFIG.suivi) && location.protocol === 'https:' &&
    h !== 'localhost' && h !== '127.0.0.1';

  function envoyer(titre, message, tag) {
    if (!actif) { return; }
    try {
      fetch('https://ntfy.sh/', {
        method: 'POST',
        body: JSON.stringify({ topic: CONFIG.suivi, title: titre, message: message, tags: [tag] }),
        keepalive: true
      }).catch(function () { /* hors ligne : tant pis */ });
    } catch (e) { /* navigateur trop ancien */ }
  }

  return { envoyer: envoyer };
})();
