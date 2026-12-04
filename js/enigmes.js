// Mécanismes interactifs réutilisables (montés dans la fenêtre d'examen).
window.Widgets = (function () {
  'use strict';

  // Petite montre (cadran) arrêtée à une heure pile, bracelet coloré.
  function montre(heure, couleur) {
    var a = heure * 30;
    return '<svg class="montre" viewBox="0 0 80 120">' +
      '<rect x="27" y="0" width="26" height="120" rx="6" fill="' + couleur + '"/>' +
      '<circle cx="40" cy="60" r="30" class="m-boitier"/><circle cx="40" cy="60" r="25" class="m-cadran"/>' +
      [0, 3, 6, 9].map(function (i) {
        var r = i * 30 * Math.PI / 180;
        return '<circle cx="' + (40 + 20 * Math.sin(r)) + '" cy="' + (60 - 20 * Math.cos(r)) + '" r="1.8" class="m-point"/>';
      }).join('') +
      '<line x1="40" y1="60" x2="40" y2="42" class="m-aig" transform="rotate(' + a + ' 40 60)" stroke-width="3.5"/>' +
      '<line x1="40" y1="60" x2="40" y2="37" class="m-aig" stroke-width="2"/>' +
      '<circle cx="40" cy="60" r="2.5" class="m-point"/></svg>';
  }

  // Grande horloge réglable. onOk(h, m) appelé par le bouton balancier.
  function horloge(zone, onTest) {
    var romains = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    var svg = '<circle cx="100" cy="100" r="96" class="h-bord"/><circle cx="100" cy="100" r="86" class="h-fond"/>';
    for (var i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, l = i % 5 === 0 ? 8 : 4;
      svg += '<line class="h-trait" x1="' + (100 + 84 * Math.sin(a)) + '" y1="' + (100 - 84 * Math.cos(a)) +
        '" x2="' + (100 + (84 - l) * Math.sin(a)) + '" y2="' + (100 - (84 - l) * Math.cos(a)) + '"/>';
    }
    romains.forEach(function (r, i) {
      var a = i * 30 * Math.PI / 180;
      svg += '<text class="h-chiffre" x="' + (100 + 64 * Math.sin(a)) + '" y="' + (100 - 64 * Math.cos(a)) + '">' + r + '</text>';
    });
    svg += '<line class="aig aig-h" x1="100" y1="108" x2="100" y2="58"/><line class="aig aig-m" x1="100" y1="112" x2="100" y2="30"/><circle cx="100" cy="100" r="5" class="h-axe"/>';
    zone.innerHTML = '<div class="horloge-zone"><svg class="horloge" viewBox="0 0 200 200">' + svg + '</svg>' +
      '<div class="commandes"><button class="btn-petit" data-a="h" type="button">Tourner la petite aiguille ↻</button>' +
      '<button class="btn-petit" data-a="m" type="button">Tourner la grande aiguille ↻</button>' +
      '<button class="btn" data-a="ok" type="button">Lancer le balancier</button></div></div>';
    var h = 0, m = 0; // crans cumulés : l'aiguille tourne toujours dans le même sens
    var aH = zone.querySelector('.aig-h'), aM = zone.querySelector('.aig-m');
    function maj() { aH.style.transform = 'rotate(' + h * 30 + 'deg)'; aM.style.transform = 'rotate(' + m * 30 + 'deg)'; }
    function plusH() { h++; maj(); }
    function plusM() { m++; maj(); }
    zone.querySelector('[data-a=h]').addEventListener('click', plusH);
    zone.querySelector('[data-a=m]').addEventListener('click', plusM);
    aH.addEventListener('click', plusH);
    aM.addEventListener('click', plusM);
    zone.querySelector('[data-a=ok]').addEventListener('click', function () { onTest(h % 12, m % 12, zone.querySelector('.horloge')); });
    maj();
  }

  // Serrure à molettes. onTest(code, element)
  function molettes(zone, n, classe, onTest, libelle) {
    var v = [];
    var html = '<div class="molettes ' + classe + '">';
    for (var i = 0; i < n; i++) {
      v.push(0);
      html += '<div class="molette" data-i="' + i + '"><button type="button" class="m-haut" aria-label="Plus">▲</button>' +
        '<span class="m-val">0</span><button type="button" class="m-bas" aria-label="Moins">▼</button></div>';
    }
    html += '</div><p class="centre"><button class="btn" type="button" data-ok>' + (libelle || 'Essayer') + '</button></p>';
    zone.innerHTML = html;
    zone.querySelectorAll('.molette').forEach(function (mo) {
      var i = +mo.dataset.i, val = mo.querySelector('.m-val');
      mo.querySelector('.m-haut').addEventListener('click', function () { v[i] = (v[i] + 1) % 10; val.textContent = v[i]; });
      mo.querySelector('.m-bas').addEventListener('click', function () { v[i] = (v[i] + 9) % 10; val.textContent = v[i]; });
    });
    zone.querySelector('[data-ok]').addEventListener('click', function () { onTest(v.join(''), zone.querySelector('.molettes')); });
  }

  // Réglette de César (outil de lecture, pas de validation).
  function reglette(zone) {
    var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', recul = 0;
    function lettres(dec) {
      return ABC.split('').map(function (l, i) { return '<span>' + ABC[(i - dec + 26) % 26] + '</span>'; }).join('');
    }
    zone.innerHTML = '<div class="reglette">' +
      '<div class="rg-ligne"><span class="rg-nom">Carnet</span><div class="rg-lettres">' + lettres(0) + '</div></div>' +
      '<div class="rg-ligne"><span class="rg-nom">Lecture</span><div class="rg-lettres rg-bas"></div></div>' +
      '<div class="rg-reglage"><button class="btn-petit" data-d="-1" type="button">◀</button><span>Recul : <b class="rg-val">0</b></span>' +
      '<button class="btn-petit" data-d="1" type="button">▶</button></div></div>';
    function maj() { zone.querySelector('.rg-bas').innerHTML = lettres(recul); zone.querySelector('.rg-val').textContent = recul; }
    zone.querySelectorAll('[data-d]').forEach(function (b) {
      b.addEventListener('click', function () { recul = (recul + (+b.dataset.d) + 26) % 26; maj(); });
    });
    maj();
  }

  // Engrenages 3×3 : un clic bascule la case et ses voisines directes.
  var DEPART = [0, 2, 5, 6, 7]; // coups joués depuis « tout tourne » : rejouer ces 5 cases résout
  function engrenages(zone, onOk) {
    var etat, fini = false;
    zone.innerHTML = '<p class="consigne">Fais tourner les neuf engrenages en même temps.</p><div class="grille"></div>' +
      '<p class="centre"><button class="btn-petit" data-reset type="button">Remettre comme au départ</button></p>';
    var grille = zone.querySelector('.grille');
    for (var i = 0; i < 9; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'engrenage';
      b.setAttribute('aria-label', 'Engrenage ' + (i + 1));
      b.innerHTML = '<svg><use href="#gear"/></svg>';
      b.addEventListener('click', clic.bind(null, i));
      grille.appendChild(b);
    }
    function basculer(i) {
      var l = Math.floor(i / 3), c = i % 3;
      [[l, c], [l - 1, c], [l + 1, c], [l, c - 1], [l, c + 1]].forEach(function (p) {
        if (p[0] >= 0 && p[0] < 3 && p[1] >= 0 && p[1] < 3) { etat[p[0] * 3 + p[1]] = !etat[p[0] * 3 + p[1]]; }
      });
    }
    function dessiner() { grille.querySelectorAll('.engrenage').forEach(function (b, i) { b.classList.toggle('tourne', etat[i]); }); }
    function depart() { etat = [true, true, true, true, true, true, true, true, true]; DEPART.forEach(basculer); dessiner(); }
    function clic(i) {
      if (fini) { return; }
      basculer(i);
      dessiner();
      if (etat.every(Boolean)) { fini = true; setTimeout(onOk, 700); }
    }
    zone.querySelector('[data-reset]').addEventListener('click', function () { if (!fini) { depart(); } });
    depart();
  }

  return { montre: montre, horloge: horloge, molettes: molettes, reglette: reglette, engrenages: engrenages };
})();
