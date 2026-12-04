// Moteur : écrans, pièces, inventaire, fenêtre d'examen, chrono, indices, bon cadeau.
window.Jeu = (function () {
  'use strict';
  function $(s) { return document.querySelector(s); }
  var C = window.CONFIG, S = Etat.get(), M = window.Monde;
  var apresMessage = null;

  // ---------- écrans ----------
  function ecran(nom) {
    S.ecran = nom;
    Etat.save();
    $('#intro').hidden = nom !== 'intro';
    $('#jeu').hidden = nom !== 'jeu';
    $('#bon').hidden = nom !== 'bon';
    $('#hud').hidden = nom === 'intro';
    $('#btn-indice').hidden = nom !== 'jeu';
    document.body.classList.toggle('mode-jeu', nom === 'jeu');
    orienter();
    if (nom === 'jeu') { rendre(); centrerCamera(); montrerLegende(); }
    if (nom === 'bon') { remplirBon(); }
    majFragments();
    window.scrollTo(0, 0);
  }

  // ---------- format de l'écran ----------
  // Téléphone tenu droit : le jeu est couché (classe tourne) pour occuper toute la hauteur ; il suffit de tourner le téléphone.
  // large / compact décrivent la zone de jeu telle qu'on la voit (donc après rotation).
  var TACTILE = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  function orienter() {
    var b = document.body, w = window.innerWidth, h = window.innerHeight;
    var couche = TACTILE && h > w && b.classList.contains('mode-jeu');
    var W = couche ? h : w, H = couche ? w : h;
    b.style.setProperty('--ecran-l', w + 'px'); // taille réelle (les vh des navigateurs mobiles sont peu fiables)
    b.style.setProperty('--ecran-h', h + 'px');
    b.classList.toggle('tourne', couche);
    b.classList.toggle('large', W > H);
    b.classList.toggle('compact', H <= 520);
  }
  // Plein écran : seulement possible juste après un clic (règle des navigateurs), et si le cadre de claude.ai l'autorise.
  function pleinEcranPossible() { return document.fullscreenEnabled && document.documentElement.requestFullscreen; }
  var demandePleinEcran = 0;
  function passerPleinEcran() {
    if (!pleinEcranPossible() || document.fullscreenElement) { return; }
    demandePleinEcran = Date.now();
    document.documentElement.requestFullscreen().then(function () {
      // Android : on garde l'écran à l'horizontale (iPhone ne le permet pas, le jeu couché prend le relais)
      if (TACTILE && screen.orientation && screen.orientation.lock) { screen.orientation.lock('landscape').catch(function () { /* refusé : tant pis */ }); }
    }).catch(function () { /* refusé par le navigateur : le jeu reste dans la page */ });
  }
  function brancherPleinEcran() {
    var btn = $('#btn-plein');
    if (!pleinEcranPossible()) { return; } // refusé par le cadre : pas de bouton
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (document.fullscreenElement) { document.exitFullscreen(); } else { passerPleinEcran(); }
    });
  }

  // ---------- pièce ----------
  function sombre() { return S.piece === 'atelier' && !S.flags.lumiere; }
  function nomDe(o) { return typeof o.nom === 'function' ? o.nom(S) : o.nom; }

  function rendre() {
    var P = M.PIECES[S.piece], noir = sombre();
    $('#piece-nom').textContent = P.nom;
    $('#piece-desc').textContent = noir ? P.descSombre : P.desc;
    var sc = $('#scene'), garde = sc.scrollLeft, gardeY = sc.scrollTop;
    sc.innerHTML = Decors[S.piece](S.flags);
    sc.scrollLeft = garde;
    sc.scrollTop = gardeY;
    majCamera();
    sc.className = 'scene piece-' + S.piece + (noir ? ' sombre' : '') +
      Object.keys(S.flags).map(function (f) { return ' f-' + f; }).join('');
    bulle(null);
    P.objets.forEach(function (o) {
      var g = sc.querySelector('[data-id="' + o.id + '"]');
      if (!g) { return; }
      var visible = !noir || o.toujours;
      g.classList.add('hs');
      if (!visible) { g.classList.add('ombre'); }
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', visible ? nomDe(o) : 'Forme indistincte');
      g.addEventListener('click', function () { clicObjet(o, g); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); clicObjet(o, g); } });
      g.addEventListener('mouseenter', function () { bulle(visible ? nomDe(o) : '???'); });
      g.addEventListener('mouseleave', function () { bulle(null); });
    });
    rendreInventaire();
  }

  // ---------- caméra : la pièce défile quand elle est plus large que l'écran ----------
  var glisse = null, aGlisse = false;
  function majCamera() {
    var sc = $('#scene'), max = sc.scrollWidth - sc.clientWidth;
    $('#cam-g').hidden = max <= 4 || sc.scrollLeft <= 4;
    $('#cam-d').hidden = max <= 4 || sc.scrollLeft >= max - 4;
  }
  function centrerCamera() {
    var sc = $('#scene');
    sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
    sc.scrollTop = (sc.scrollHeight - sc.clientHeight) / 2;
    majCamera();
  }
  function bougerCamera(sens) {
    var sc = $('#scene');
    sc.scrollBy({ left: sens * sc.clientWidth * 0.6, behavior: 'smooth' });
  }
  function brancherCamera() {
    var sc = $('#scene');
    sc.addEventListener('scroll', majCamera);
    window.addEventListener('resize', function () { orienter(); majCamera(); });
    $('#cam-g').addEventListener('click', function () { bougerCamera(-1); });
    $('#cam-d').addEventListener('click', function () { bougerCamera(1); });
    // glisser à la souris (au doigt, le défilement natif s'en charge)
    sc.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) { return; }
      glisse = { x: e.clientX, y: e.clientY, depart: sc.scrollLeft, departY: sc.scrollTop };
    });
    window.addEventListener('pointermove', function (e) {
      if (!glisse) { return; }
      var dx = e.clientX - glisse.x, dy = e.clientY - glisse.y;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) { aGlisse = true; sc.classList.add('glisse'); bulle(null); }
      if (aGlisse) { sc.scrollLeft = glisse.depart - dx; sc.scrollTop = glisse.departY - dy; }
    });
    window.addEventListener('pointerup', function () {
      glisse = null;
      sc.classList.remove('glisse');
      setTimeout(function () { aGlisse = false; }, 0);
    });
  }
  var tl;
  function montrerLegende() {
    var l = $('#piece-desc');
    l.classList.add('visible');
    clearTimeout(tl);
    tl = setTimeout(function () { l.classList.remove('visible'); }, 9000);
  }

  // Étiquette qui suit la souris au survol d'un objet.
  var SOURIS = window.matchMedia && window.matchMedia('(hover: hover)').matches; // pas d'étiquette au doigt
  function bulle(texte) {
    if (!SOURIS) { texte = null; }
    var b = $('#bulle');
    b.hidden = !texte;
    if (texte) { b.textContent = texte; }
  }
  function suivreSouris(e) {
    var r = $('#scene-cadre').getBoundingClientRect(), b = $('#bulle');
    b.style.left = (e.clientX - r.left) + 'px';
    b.style.top = (e.clientY - r.top) + 'px';
  }
  function reperer() {
    var sc = $('#scene');
    sc.classList.remove('reperer'); void sc.getBoundingClientRect(); sc.classList.add('reperer');
    setTimeout(function () { sc.classList.remove('reperer'); }, 4200);
  }

  function rendreInventaire() {
    var inv = $('#inventaire-items');
    inv.innerHTML = '';
    if (!S.inventaire.length) { inv.innerHTML = '<span class="inv-vide">Rien pour l\'instant.</span>'; }
    S.inventaire.forEach(function (id) {
      var it = M.ITEMS[id], b = document.createElement('button');
      b.type = 'button';
      b.className = 'item' + (S.selection === id ? ' en-main' : '');
      b.innerHTML = M.icone(it.icone) + '<span>' + it.nom + '</span>';
      b.addEventListener('click', function () {
        S.selection = S.selection === id ? null : id;
        Etat.save();
        rendreInventaire();
        if (S.selection) { toast(it.nom + ' en main : touche un objet pour l\'utiliser.'); }
      });
      inv.appendChild(b);
    });
    document.body.classList.toggle('tient', !!S.selection);
  }

  function clicObjet(o, carte) {
    if (aGlisse) { return; } // c'était un déplacement de caméra, pas un clic
    if (sombre() && !o.toujours) { toast('Il fait trop sombre pour distinguer quoi que ce soit.'); return; }
    if (S.selection) {
      var item = S.selection;
      S.selection = null;
      Etat.save();
      rendreInventaire();
      if (!(o.utiliser && o.utiliser(item))) { toast('Utiliser « ' + M.ITEMS[item].nom + ' » ici ne donne rien.'); }
      return;
    }
    if (o.action && o.action(carte) !== false) { return; }
    examiner(o);
  }

  // ---------- fenêtre d'examen ----------
  function examiner(o) {
    var r = o.examiner(S, C.prenom);
    ouvrirFenetre(r.titre, r.html, r.apres);
    rendre(); // un examen peut donner un objet (paillasson)
  }
  function examinerId(id) {
    var o = M.PIECES[S.piece].objets.filter(function (x) { return x.id === id; })[0];
    if (o) { examiner(o); }
  }
  function ouvrirFenetre(titre, html, apres) {
    apresMessage = null;
    $('#ex-titre').textContent = titre;
    var corps = $('#ex-corps');
    corps.innerHTML = html;
    if (apres) { apres(corps); }
    $('#examen').hidden = false;
  }
  function message(titre, html, ensuite) {
    ouvrirFenetre(titre, '<div class="recompense">' + html + '</div>');
    apresMessage = ensuite || null;
    rendre();
  }
  function fermer() {
    $('#examen').hidden = true;
    $('#ex-corps').innerHTML = '';
    var f = apresMessage;
    apresMessage = null;
    if (f) { f(); }
  }

  // ---------- actions du monde ----------
  function poser(f) { S.flags[f] = true; Etat.save(); }
  function donner(id) { if (S.inventaire.indexOf(id) < 0) { S.inventaire.push(id); } Etat.save(); rendreInventaire(); }
  function retirer(id) { S.inventaire = S.inventaire.filter(function (x) { return x !== id; }); Etat.save(); rendreInventaire(); }
  function fragment(chiffre, symbole) { S.fragments.push({ chiffre: chiffre, symbole: symbole }); Etat.save(); majFragments(); }
  function aller(p) { S.piece = p; S.selection = null; Etat.save(); rendre(); centrerCamera(); montrerLegende(); }
  function victoire() {
    poser('fini');
    S.fin = Date.now();
    var n = Etat.totalIndices();
    Suivi.envoyer(C.prenom + ' a réussi !', 'Temps : ' + format(duree()) + ' · ' +
      (n === 0 ? 'aucun indice' : n + ' indice' + (n > 1 ? 's' : '')), 'trophy');
    $('#examen').hidden = true;
    ecran('bon');
    confettis();
  }

  function rate(el, texte) {
    el.classList.remove('secoue'); void el.offsetWidth; el.classList.add('secoue');
    toast(texte);
  }
  var tt;
  function toast(texte) {
    var t = $('#toast');
    t.textContent = texte;
    t.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(function () { t.hidden = true; }, 2800);
  }
  function majFragments() {
    document.querySelectorAll('.frag').forEach(function (f, i) {
      var v = S.fragments[i];
      f.innerHTML = v ? '<small>' + v.symbole + '</small>' + v.chiffre : '?';
      f.classList.toggle('trouve', !!v);
    });
  }

  // ---------- chrono ----------
  // Temps de jeu en secondes, pauses retirées.
  function duree() {
    if (!S.debut) { return 0; }
    var fin = S.fin || S.pauseDebut || Date.now();
    return Math.max(0, Math.floor((fin - S.debut - (S.pauseTotal || 0)) / 1000));
  }

  // ---------- pause quand la page n'a plus le focus ----------
  function enJeu() { return S.ecran === 'jeu' && !S.fin; }
  function mettreEnPause() {
    if (!enJeu() || S.pauseDebut) { return; }
    if (Date.now() - demandePleinEcran < 1500) { return; } // le passage en plein écran peut faire perdre le focus un instant
    S.pauseDebut = Date.now();
    Etat.save();
    $('#pause').hidden = false;
  }
  function reprendre() {
    if (S.pauseDebut) {
      S.pauseTotal = (S.pauseTotal || 0) + (Date.now() - S.pauseDebut);
      S.pauseDebut = null;
      Etat.save();
    }
    $('#pause').hidden = true;
  }
  function format(sec) { var m = Math.floor(sec / 60), s = sec % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  setInterval(function () {
    $('#chrono').textContent = format(duree());
    if (!$('#fenetre-indice').hidden) { dessinerIndices(); }
  }, 1000);

  // ---------- indices ----------
  function objectifCourant() {
    return M.OBJECTIFS.map(function (o, i) { o.i = i; return o; }).filter(function (o) {
      return !S.flags[o.fait] && !(o.ou || []).some(function (f) { return S.flags[f]; });
    })[0];
  }
  function dessinerIndices() {
    var o = objectifCourant(), liste = $('#liste-indices'), b = $('#b-indice-suivant');
    liste.innerHTML = '';
    if (!o) { liste.innerHTML = '<li class="vide">Plus rien à révéler.</li>'; b.hidden = true; return; }
    var vus = S.indices[o.i] || 0;
    for (var i = 0; i < vus; i++) {
      var li = document.createElement('li');
      li.textContent = o.indices[i];
      liste.appendChild(li);
    }
    if (!vus) { liste.innerHTML = '<li class="vide">Les indices portent sur ta prochaine étape. Aucun révélé pour l\'instant.</li>'; }
    b.hidden = vus >= o.indices.length;
    var reste = attenteIndice();
    b.disabled = reste > 0;
    b.textContent = reste > 0 ? 'Prochain indice dans ' + format(reste) :
      (vus === o.indices.length - 1 ? 'Révéler la solution' : 'Révéler un indice');
  }
  // Délai entre deux indices (toutes étapes confondues), pour ne pas tout prendre d'un coup.
  var DELAI_INDICE = 120;
  function attenteIndice() {
    // compté en temps de jeu : l'attente ne s'écoule pas pendant une pause
    if (S.dernierIndice === undefined || S.dernierIndice === null || S.dernierIndice > 1e9) { return 0; }
    return Math.max(0, DELAI_INDICE - (duree() - S.dernierIndice));
  }
  function indiceSuivant() {
    var o = objectifCourant();
    if (!o || attenteIndice() > 0) { return; }
    S.indices[o.i] = (S.indices[o.i] || 0) + 1;
    S.dernierIndice = duree();
    Etat.save();
    dessinerIndices();
  }

  // ---------- bon cadeau ----------
  function remplirBon() {
    if (C.invite) {
      $('#bon .bravo').innerHTML = 'Le couvercle se soulève…<br>Bravo, vous avez fini !';
      $('#bon .bon-carte').hidden = true;
    }
    $('#bon-cadeau').textContent = C.cadeau;
    $('#bon-lieu').textContent = C.lieu;
    $('#bon-de').textContent = C.offertPar;
    $('#bon-message').textContent = C.message;
    $('#bon-validite').textContent = C.validite;
    var sec = duree(), n = Etat.totalIndices();
    $('#score').textContent = (C.invite ? 'Terminé en ' : 'Évadée en ') + Math.floor(sec / 60) + ' min ' + (sec % 60) + ' s, avec ' +
      (n === 0 ? 'aucun indice. Impressionnant.' : n + ' indice' + (n > 1 ? 's' : '') + '.');
  }
  function confettis() {
    var couleurs = ['#d9b45a', '#f3e6c8', '#a8322d', '#8a6a2b', '#ffffff'];
    for (var i = 0; i < 90; i++) {
      var c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = couleurs[i % couleurs.length];
      c.style.animationDuration = (2.5 + Math.random() * 3) + 's';
      c.style.animationDelay = Math.random() * 0.8 + 's';
      document.body.appendChild(c);
      setTimeout(c.remove.bind(c), 7000);
    }
  }

  function appliquerPrenom() {
    document.querySelectorAll('.prenom').forEach(function (el) { el.textContent = C.prenom; });
    document.querySelectorAll('.pour-prenom').forEach(function (el) { el.hidden = !C.prenom; });
  }

  // ---------- démarrage ----------
  function demarrer() {
    // Prénom : celui du lien (?j=), sinon celui de la partie en cours ; sinon le joueur le tape à l'accueil.
    if (C.choisirPrenom(C.prenomLien) || C.choisirPrenom(S.prenom)) { S.prenom = C.prenom; Etat.save(); }
    $('#prenom-saisi').value = C.prenom;
    $('#prenom-saisi').addEventListener('keydown', function (e) { if (e.key === 'Enter') { $('#btn-commencer').click(); } });
    appliquerPrenom();
    // Dégradés et motifs communs : posés une seule fois dans le sprite toujours présent (jamais caché).
    document.querySelector('#sprite').insertAdjacentHTML('beforeend', Decors.DEFS);
    $('#devanture').innerHTML = Decors.devanture();
    $('#scene-cadre').addEventListener('mousemove', suivreSouris);
    $('#scene-cadre').addEventListener('mouseleave', function () { bulle(null); });
    $('#b-reperer').addEventListener('click', reperer);
    $('#piece-nom').addEventListener('click', montrerLegende);
    $('#piece-desc').addEventListener('click', function () { $('#piece-desc').classList.remove('visible'); });
    brancherCamera();
    $('#btn-commencer').addEventListener('click', function () {
      if (!S.debut) {
        var champ = $('#prenom-saisi');
        if (!C.choisirPrenom(champ.value)) {
          champ.classList.remove('secoue'); void champ.offsetWidth; champ.classList.add('secoue'); champ.focus();
          return;
        }
        S.prenom = C.prenom; appliquerPrenom();
        S.debut = Date.now();
        Suivi.envoyer(C.prenom + ' a commencé', "La partie de l'Atelier de l'Horloger vient de démarrer.", 'clock3');
      }
      passerPleinEcran(); ecran('jeu');
    });
    $('#ex-fermer').addEventListener('click', fermer);
    $('#examen').addEventListener('click', function (e) { if (e.target.id === 'examen') { fermer(); } });
    brancherPleinEcran();
    $('#btn-indice').addEventListener('click', function () { dessinerIndices(); $('#fenetre-indice').hidden = false; });
    $('#b-indice-suivant').addEventListener('click', indiceSuivant);
    $('#b-indice-fermer').addEventListener('click', function () { $('#fenetre-indice').hidden = true; });
    $('#b-rejouer').addEventListener('click', function () { Etat.reset(); location.reload(); });
    window.addEventListener('blur', mettreEnPause);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { mettreEnPause(); } });
    $('#pause').addEventListener('click', function () { passerPleinEcran(); reprendre(); }); // reprise d'une partie : on repasse en plein écran
    ecran(S.ecran);
    if (S.pauseDebut && enJeu()) { $('#pause').hidden = false; }
  }
  document.addEventListener('DOMContentLoaded', demarrer);

  return {
    S: S, poser: poser, donner: donner, retirer: retirer, fragment: fragment, aller: aller, victoire: victoire,
    a: function (id) { return S.inventaire.indexOf(id) >= 0; },
    toast: toast, rate: rate, message: message, fenetre: ouvrirFenetre, examinerId: examinerId
  };
})();
