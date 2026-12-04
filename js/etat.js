// Progression sauvegardée dans le navigateur (on peut fermer et reprendre).
window.Etat = (function () {
  'use strict';
  var CLE = 'atelier-horloger-v2';

  function neuf() {
    return {
      ecran: 'intro',       // intro | jeu | bon
      piece: 'boutique',    // boutique | atelier
      debut: null, fin: null,
      inventaire: [],       // ids d'objets
      selection: null,      // objet tenu en main
      fragments: [],        // [{chiffre, symbole}]
      flags: {},
      indices: {}           // par objectif : nombre d'indices révélés
    };
  }

  var s, efface = false;
  // Lien …/?reset : repart de zéro comme à la première ouverture (le paramètre est retiré de l'adresse).
  var url = new URL(location.href);
  if (url.searchParams.has('reset')) {
    try { localStorage.removeItem(CLE); } catch (e) { /* mode privé */ }
    url.searchParams.delete('reset');
    try { history.replaceState(null, '', url.pathname + url.search + url.hash); } catch (e) { /* cadre */ }
  }
  try { s = JSON.parse(localStorage.getItem(CLE)) || neuf(); } catch (e) { s = neuf(); }

  return {
    get: function () { return s; },
    save: function () { if (efface) { return; } try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) { /* mode privé */ } },
    // Après un reset, plus aucune sauvegarde jusqu'au rechargement (sinon la pause du déchargement réécrirait l'ancienne partie).
    reset: function () { efface = true; try { localStorage.removeItem(CLE); } catch (e) { /* rien */ } },
    totalIndices: function () {
      var t = 0;
      for (var k in s.indices) { t += s.indices[k]; }
      return t;
    }
  };
})();
