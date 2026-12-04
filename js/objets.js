// Les pièces, leurs objets et ce qu'on peut en faire. Tout le scénario est ici.
window.Monde = (function () {
  'use strict';
  var J = function () { return window.Jeu; };
  var SOLEIL = '☀︎', LUNE = '☾', ETOILE = '★';

  // ---------- icônes (trait laiton) ----------
  var I = {
    lettre: '<rect x="8" y="16" width="48" height="32" rx="2"/><path d="M8 18l24 18 24-18"/>',
    sonnette: '<path d="M18 46c0-14 6-20 14-20s14 6 14 20z"/><circle cx="32" cy="21" r="3.5"/><path d="M10 50h44"/>',
    vitrine: '<rect x="8" y="14" width="48" height="36" rx="2"/><path d="M8 32h48"/><circle cx="20" cy="23" r="4"/><circle cx="36" cy="23" r="4"/><circle cx="26" cy="41" r="4"/><circle cx="44" cy="41" r="4"/>',
    portrait: '<rect x="12" y="8" width="40" height="48" rx="2"/><rect x="17" y="13" width="30" height="38"/><circle cx="32" cy="27" r="7"/><path d="M20 51c2-10 8-14 12-14s10 4 12 14"/>',
    caisse: '<path d="M10 52h44l-4-22H14z"/><rect x="18" y="14" width="28" height="12" rx="1"/><path d="M22 38h4M30 38h4M38 38h4M22 45h4M30 45h4M38 45h4"/>',
    registre: '<path d="M12 12h30a6 6 0 0 1 6 6v34H18a6 6 0 0 1-6-6z"/><path d="M18 52a6 6 0 0 1 0-12h30"/><path d="M20 20h20M20 26h16"/>',
    paillasson: '<rect x="8" y="26" width="48" height="20" rx="3"/><path d="M14 31v10M20 31v10M26 31v10M32 31v10M38 31v10M44 31v10M50 31v10"/>',
    porte: '<path d="M16 56V12a2 2 0 0 1 2-2h28a2 2 0 0 1 2 2v44"/><path d="M10 56h44"/><circle cx="41" cy="34" r="2.5"/>',
    retour: '<path d="M38 14L20 32l18 18"/><path d="M20 32h28"/>',
    tableau: '<rect x="14" y="8" width="36" height="48" rx="2"/><path d="M35 16l-9 15h11l-9 15"/>',
    horloge: '<rect x="20" y="6" width="24" height="52" rx="3"/><circle cx="32" cy="18" r="8"/><path d="M32 18v-5M32 18l4 2M32 30v14"/><circle cx="32" cy="46" r="3"/>',
    etabli: '<path d="M8 30h48M12 30v24M52 30v24"/><path d="M18 30l3-14h22l3 14"/><path d="M26 22h12"/>',
    etagere: '<rect x="10" y="8" width="44" height="48"/><path d="M10 24h44M10 40h44M15 24V12M20 24V14M25 24V12M32 40V28M37 40V30M16 56V44M22 56V46"/>',
    tiroir: '<rect x="10" y="22" width="44" height="26" rx="2"/><path d="M26 35h12"/><circle cx="18" cy="16" r="5"/><circle cx="30" cy="14" r="4"/>',
    calendrier: '<rect x="12" y="12" width="40" height="42" rx="2"/><path d="M12 22h40M22 8v8M42 8v8"/><circle cx="36" cy="38" r="6"/>',
    coffre: '<rect x="10" y="26" width="44" height="28" rx="2"/><path d="M10 26c0-10 8-14 22-14s22 4 22 14"/><circle cx="32" cy="39" r="5"/>',
    loupe: '<circle cx="27" cy="27" r="13"/><path d="M37 37l15 15"/>',
    cle: '<circle cx="20" cy="32" r="9"/><path d="M29 32h26M47 32v8M53 32v6"/>',
    fusible: '<rect x="16" y="24" width="32" height="16" rx="8"/><path d="M8 32h8M48 32h8M22 32h20"/>',
    reglette: '<rect x="6" y="22" width="52" height="20" rx="2"/><path d="M14 22v8M22 22v5M30 22v8M38 22v5M46 22v8"/>'
  };
  function icone(nom) {
    return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + I[nom] + '</svg>';
  }

  var ITEMS = {
    loupe: { nom: 'Loupe', icone: 'loupe' },
    cle: { nom: 'Clé en laiton', icone: 'cle' },
    fusible: { nom: 'Fusible', icone: 'fusible' },
    reglette: { nom: 'Réglette', icone: 'reglette' }
  };

  // ---------- sonnette : il faut sonner exactement 5 fois, puis dire où on a trouvé la réponse (la lettre) ----------
  var coups = 0, attente;
  function sonner(carte) {
    var S = J().S;
    carte.classList.remove('ding'); void carte.getBoundingClientRect(); carte.classList.add('ding');
    if (S.flags.tiroirComptoir) { J().toast('Ding ! Le petit tiroir est déjà ouvert.'); return; }
    coups++;
    J().toast(coups === 1 ? 'Ding !' : 'Ding ! (' + coups + ')');
    clearTimeout(attente);
    attente = setTimeout(function () {
      if (coups === 5) {
        demanderMot(); // 5 coups ne suffisent pas : il faut prouver qu'on a compris la lettre
      } else {
        J().toast('… Le silence retombe. Rien ne se passe.');
      }
      coups = 0;
    }, 1600);
  }

  // Après les 5 coups, une voix demande où on a trouvé la réponse : impossible de passer en sonnant au hasard.
  // Toute réponse qui montre qu'on a compris est acceptée si elle parle de la lettre : « la lettre », « dans la lettre », « les premières lettres », « acrostiche »…
  function simplifier(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function aCompris(t) { return /lettre|acrostiche/.test(simplifier(t)); }
  function demanderMot() {
    J().fenetre('Une voix sous le comptoir',
      '<div class="recompense"><p>Au cinquième coup, une voix étouffée monte de sous le comptoir :</p>' +
      '<blockquote class="plaque">« Qui t\'a dit de sonner ainsi ? Où as-tu trouvé la réponse ? »</blockquote>' +
      '<p class="centre"><input class="mot-cache" type="text" autocomplete="off" spellcheck="false" maxlength="80" placeholder="Ta réponse" aria-label="Où as-tu trouvé la réponse ?"></p>' +
      '<p class="centre"><button class="btn" type="button" data-ok>Répondre</button></p></div>',
      function (el) {
        var champ = el.querySelector('.mot-cache');
        function repondre() {
          if (!aCompris(champ.value)) { J().rate(champ, '« Ce n\'est pas ça. Réfléchis bien… »'); return; }
          J().poser('tiroirComptoir');
          J().donner('loupe');
          J().message('Le comptoir répond',
            '<p>« Bien lu. » Un déclic résonne sous le comptoir et un tiroir secret glisse vers toi.</p>' +
            '<p>À l\'intérieur, une <b>loupe</b> au manche de corne. Tu la prends.</p>');
        }
        el.querySelector('[data-ok]').addEventListener('click', repondre);
        champ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { repondre(); } });
        setTimeout(function () { champ.focus(); }, 50);
      });
  }

  var LIVRES = ['Traité des échappements', 'L\'art du balancier', 'Ressorts et spiraux', 'Mémoires d\'un horloger',
    'Le temps perdu', 'Rouages anciens', 'Horloges de Bourgogne', 'La lune et les marées', 'Petit manuel du remontoir', 'Cadrans solaires'];
  var COULEURS_LIVRES = ['#5b3a24', '#2f4a3a', '#7a2a24', '#28344f', '#6b5a2a', '#3d2a40', '#4f3020', '#1f3f45', '#6a3b1f', '#3a3a3a'];

  var PIECES = {
    boutique: {
      nom: 'La boutique',
      desc: 'Une petite boutique d\'horlogerie qui sent la cire et la poussière. Le tic-tac s\'est tu. Au fond, une porte mène à l\'atelier.',
      objets: [
        { id: 'lettre', nom: 'La lettre', icone: 'lettre', examiner: function (S, P) {
          return { titre: 'Une lettre posée sur le comptoir', html:
            '<div class="parchemin lettre"><p>Ma chère ' + P + ',</p><p>' +
            'Comme tu le vois, je suis parti sans prévenir.<br>' +
            'Ici, tout a été verrouillé avec soin, mais rien n\'est impossible.<br>' +
            'N\'oublie pas : un bon horloger écoute avant de regarder.<br>' +
            'Quand tu sauras combien de fois m\'appeler, je t\'ouvrirai mon tiroir.</p>' +
            '<p class="signature">— Maître Anselme</p></div>' };
        } },
        { id: 'sonnette', nom: 'La sonnette', icone: 'sonnette', action: sonner },
        { id: 'vitrine', nom: 'La vitrine', icone: 'vitrine', examiner: function () {
          return { titre: 'La vitrine des montres', html:
            '<p class="recit">Quatre montres attendent leur propriétaire, chacune arrêtée à une heure différente.</p>' +
            '<div class="montres">' + Widgets.montre(8, '#3f7a4a') + Widgets.montre(3, '#a8322d') + Widgets.montre(1, '#2f5d9a') + Widgets.montre(6, '#d8b23a') + '</div>' };
        }, utiliser: function (item) {
          if (item !== 'loupe') { return false; }
          J().message('À la loupe', '<p>Les cadrans sont impeccables. Ces quatre montres ont été réglées avec soin… et arrêtées exprès.</p>');
          return true;
        } },
        { id: 'portrait', nom: 'Le portrait', icone: 'portrait', examiner: function (S) {
          return { titre: 'Portrait de Maître Anselme', html:
            '<p class="recit">Un vieil homme moustachu, une loupe vissée à l\'œil, pose fièrement devant une horloge. Dans le coin inférieur droit, quelques traits minuscules, presque invisibles.</p>' +
            (S.flags.portrait ? '<blockquote class="plaque">« Ma caisse ne s\'ouvre qu\'aux couleurs de l\'arc-en-ciel. »</blockquote>' :
              '<p class="note">C\'est bien trop petit pour être lu à l\'œil nu.</p>') };
        }, utiliser: function (item) {
          if (item !== 'loupe') { return false; }
          J().poser('portrait');
          J().examinerId('portrait');
          return true;
        } },
        { id: 'caisse', nom: 'La caisse', icone: 'caisse', examiner: function (S) {
          if (S.flags.caisse) { return { titre: 'La caisse', html: '<p>Le tiroir-caisse est ouvert et vide. Quelques vieux tickets, rien de plus.</p>' }; }
          return { titre: 'La caisse enregistreuse', html:
            '<p class="recit">Une caisse en fonte, verrouillée par quatre molettes.</p><div data-zone></div>',
            apres: function (el) {
              Widgets.molettes(el.querySelector('[data-zone]'), 4, 'laiton', function (code, m) {
                if (code !== '3681' || !J().S.flags.portrait) { J().rate(m, 'Le tiroir-caisse reste bloqué.'); return; } // sans l'indice du portrait, même le bon code échoue
                J().poser('caisse');
                J().donner('cle');
                J().message('Kaching !', '<p>Le tiroir-caisse jaillit avec un « kaching » joyeux. Au milieu des pièces : une <b>clé en laiton</b>, étiquetée « Atelier ».</p>');
              }, 'Ouvrir');
            } };
        } },
        { id: 'registre', nom: 'Le registre', icone: 'registre', examiner: function () {
          return { titre: 'Le registre des réparations', html:
            '<div class="parchemin registre"><p>12 mars — Coucou de Mme Ferrand : l\'oiseau sort à reculons. Réparé.</p>' +
            '<p>15 mars — Réveil de M. Dumas : sonne le mardi seulement. Impossible à expliquer.</p>' +
            '<p>19 mars — Montre gousset du notaire : avance de 3 minutes par jour. Le notaire aussi.</p>' +
            '<p>22 mars — Commande spéciale : coffre à combinaison, pour une personne très curieuse.</p></div>' };
        } },
        { id: 'paillasson', nom: 'Le paillasson', icone: 'paillasson', examiner: function (S) {
          if (S.flags.paillasson) { return { titre: 'Le paillasson', html: '<p>Un vieux paillasson « BIENVENUE ». Plus rien dessous.</p>' }; }
          J().poser('paillasson');
          J().donner('fusible');
          return { titre: 'Le paillasson', html: '<p>Un vieux paillasson « BIENVENUE », un peu de travers. Tu le soulèves…</p><p>Dessous : un <b>fusible</b> en verre. Bizarre endroit pour le ranger. Tu le prends.</p>' };
        } },
        { id: 'porte', nom: function (S) { return S.flags.porte ? 'Aller à l\'atelier' : 'Porte de l\'atelier'; }, icone: 'porte',
          action: function () {
            if (J().S.flags.porte) { J().aller('atelier'); return true; }
            return false;
          },
          examiner: function () {
            return { titre: 'Porte de l\'atelier', html: '<p>Une lourde porte en chêne, avec une serrure en laiton. Fermée à clé.</p>' };
          },
          utiliser: function (item) {
            if (item !== 'cle') { return false; }
            J().poser('porte');
            J().retirer('cle');
            J().message('La porte s\'ouvre', '<p>La clé tourne avec un claquement sec. La porte s\'ouvre sur l\'atelier… plongé dans le noir complet.</p>', function () { J().aller('atelier'); });
            return true;
          } }
      ]
    },

    atelier: {
      nom: 'L\'atelier',
      desc: 'Des dizaines d\'horloges couvrent les murs, toutes arrêtées. Ça sent l\'huile et le métal.',
      descSombre: 'Il fait noir comme dans un four. Tu distingues à peine des formes… et, près de l\'entrée, la silhouette d\'un tableau électrique.',
      objets: [
        { id: 'retour', nom: 'Retour à la boutique', icone: 'retour', toujours: true, action: function () { J().aller('boutique'); return true; } },
        { id: 'tableau', nom: 'Tableau électrique', icone: 'tableau', toujours: true, examiner: function (S) {
          return { titre: 'Le tableau électrique', html: S.flags.lumiere ?
            '<p>Le fusible est en place. La lumière éclaire tout l\'atelier.</p>' :
            '<p>Un vieux tableau à manette. Un emplacement est vide : <b>il manque un fusible</b>.</p>' };
        }, utiliser: function (item) {
          if (item !== 'fusible') { return false; }
          J().poser('lumiere');
          J().retirer('fusible');
          J().message('Lumière !', '<p>Tu enfonces le fusible et abaisses la manette. Les ampoules grésillent… puis l\'atelier s\'illumine.</p>');
          return true;
        } },
        { id: 'horloge', nom: 'La grande horloge', icone: 'horloge', examiner: function (S) {
          if (S.flags.horloge) {
            return { titre: 'La grande horloge', html: '<p>Le balancier bat la mesure. Dans la cache derrière le cadran, une inscription : <em>« Pour lire mes secrets, recule de trois. »</em></p>' };
          }
          return { titre: 'La grande horloge', html:
            '<blockquote class="plaque">Mon atelier s\'est endormi à l\'heure exacte où<br>la petite aiguille regardait là où le soleil se couche,<br>et la grande comptait les faces d\'un dé.</blockquote><div data-zone></div>',
            apres: function (el) {
              Widgets.horloge(el.querySelector('[data-zone]'), function (h, m, svg) {
                if (h !== 9 || m !== 6) { J().rate(svg, 'Le balancier oscille… puis s\'arrête. Ce n\'est pas la bonne heure.'); return; }
                J().poser('horloge');
                J().fragment(9, LUNE);
                J().donner('reglette');
                J().message('Tic… tac…',
                  '<p>Le balancier repart ! Le cadran pivote et dévoile une cache.</p>' +
                  '<p>Dedans : un <b>fragment de cuivre gravé d\'une lune et du chiffre 9</b>, et une <b>réglette</b> en laiton couverte de lettres.</p>' +
                  '<p>Gravé dans le bois : <em>« Pour lire mes secrets, recule de trois. »</em></p>');
              });
            } };
        } },
        { id: 'etabli', nom: 'L\'établi', icone: 'etabli', examiner: function (S) {
          var a = J().a('reglette');
          if (a) { J().poser('carnet'); } // le livre ne s'ouvre qu'une fois le carnet lu
          return { titre: 'L\'établi', html:
            '<p class="recit">Des pinces, des vis minuscules, et un carnet ouvert sur une seule ligne.</p>' +
            '<div class="parchemin code">PRQ VHFUHW GRUW GDQV OH WHPSV SHUGX</div>' +
            (a ? '<div data-zone></div>' : '<p class="note">Ces lettres ne veulent rien dire. Il faudrait un outil pour les déchiffrer.</p>'),
            apres: a ? function (el) { Widgets.reglette(el.querySelector('[data-zone]')); } : null };
        }, utiliser: function (item) {
          if (item !== 'reglette') { return false; }
          J().examinerId('etabli');
          return true;
        } },
        { id: 'etagere', nom: 'La bibliothèque', icone: 'etagere', examiner: function (S) {
          return { titre: 'La bibliothèque', html:
            '<p class="recit">Une étagère de vieux livres d\'horlogerie. Touche un livre pour l\'ouvrir.</p><div class="livres">' +
            LIVRES.map(function (t, i) {
              return '<button type="button" class="livre" data-i="' + i + '" style="background:' + COULEURS_LIVRES[i] + '"><span>' + t + '</span></button>';
            }).join('') + '</div>',
            apres: function (el) {
              el.querySelectorAll('.livre').forEach(function (b) {
                b.addEventListener('click', function () {
                  if (+b.dataset.i !== 4 || !J().S.flags.carnet) { J().toast('« ' + LIVRES[b.dataset.i] + ' » : rien entre les pages.'); return; }
                  if (J().S.flags.livre) { J().toast('Le creux dans les pages est vide maintenant.'); return; }
                  J().poser('livre');
                  J().fragment(7, ETOILE);
                  J().message('Le temps perdu', '<p>Les pages du milieu ont été découpées pour former un creux. Dedans : un <b>fragment gravé d\'une étoile et du chiffre 7</b>.</p>');
                });
              });
            } };
        } },
        { id: 'tiroir', nom: 'Le tiroir à engrenages', icone: 'tiroir', examiner: function (S) {
          if (S.flags.tiroir) { return { titre: 'Le tiroir', html: '<p>Les neuf engrenages tournent ensemble. Le tiroir est ouvert et vide.</p>' }; }
          return { titre: 'Le tiroir à engrenages', html:
            '<p class="recit">Sous l\'établi, un tiroir bloqué par neuf engrenages. Certains tournent, d\'autres sont grippés. En toucher un le fait changer… et ses voisins directs aussi.</p><div data-zone></div>',
            apres: function (el) {
              Widgets.engrenages(el.querySelector('[data-zone]'), function () {
                J().poser('tiroir');
                J().fragment(4, SOLEIL);
                J().message('Cliquetis parfait', '<p>Le mécanisme se débloque, le tiroir s\'ouvre. Dedans : un <b>fragment gravé d\'un soleil et du chiffre 4</b>.</p>');
              });
            } };
        } },
        { id: 'calendrier', nom: 'Le calendrier', icone: 'calendrier', examiner: function () {
          return { titre: 'Le calendrier', html: '<p>Un calendrier de l\'an dernier. Une date est entourée en rouge, avec un mot : « Partir ». Rien d\'autre.</p>' };
        } },
        { id: 'coffre', nom: 'Le coffre', icone: 'coffre', examiner: function (S, P) {
          return { titre: 'Le coffre de ' + P, html:
            '<p class="recit">Un coffre de fer, ton prénom gravé sur le dessus. Trois molettes. Sur le couvercle, trois symboles incrustés :</p>' +
            '<p class="symboles">' + SOLEIL + ' &nbsp; ' + LUNE + ' &nbsp; ' + ETOILE + '</p><div data-zone></div>',
            apres: function (el) {
              Widgets.molettes(el.querySelector('[data-zone]'), 3, 'fer', function (code, m) {
                if (code !== '497' || J().S.fragments.length < 3) { J().rate(m, 'Le coffre ne bronche pas.'); return; } // pas de victoire sans les 3 fragments
                J().victoire();
              }, 'Ouvrir le coffre');
            } };
        } }
      ]
    }
  };

  // ---------- indices : on aide sur le premier objectif pas encore atteint ----------
  var OBJECTIFS = [
    { fait: 'tiroirComptoir', ou: ['portrait', 'caisse', 'porte'], indices: [
      'La lettre cache un mot dans sa forme, pas dans son sens. Et elle parle d\'« écouter ».',
      'Lis la première lettre de chaque ligne de la lettre : C-I-N-Q. La dernière ligne parle de « m\'appeler ».',
      'Sonne la sonnette 5 fois d\'affilée, attends, puis dis où tu as trouvé la réponse : « dans la lettre ».'] },
    { fait: 'portrait', ou: ['caisse', 'porte'], indices: [
      'La loupe sert à lire les détails minuscules. Touche-la dans ton inventaire pour la prendre en main, puis touche un objet.',
      'Le portrait d\'Anselme a quelque chose d\'écrit tout petit dans un coin.',
      'Prends la loupe en main, puis touche le portrait.'] },
    { fait: 'caisse', ou: ['porte'], indices: [
      'Les montres de la vitrine sont arrêtées à des heures différentes, et leurs bracelets ont chacun leur couleur.',
      'Arc-en-ciel : rouge, orange, jaune, vert, bleu… Range les montres dans cet ordre et lis l\'heure de chacune.',
      'Code de la caisse : 3 6 8 1.'] },
    { fait: 'porte', indices: [
      'La caisse t\'a donné quelque chose.',
      'Une clé, une porte fermée à clé…',
      'Prends la clé en main (dans l\'inventaire), puis touche la porte de l\'atelier.'] },
    { fait: 'lumiere', indices: [
      'Il manque une pièce au tableau électrique. Elle n\'est sûrement pas dans l\'atelier.',
      'Dans la boutique, regarde là où tout le monde s\'essuie les pieds en entrant.',
      'Le fusible est sous le paillasson de la boutique. Prends-le en main puis touche le tableau électrique.'] },
    { fait: 'horloge', ou: ['livre'], indices: [
      'Imagine le cadran de la grande horloge comme une boussole : le XII est au nord, le III à l\'est.',
      'Le soleil se couche à l\'ouest, donc sur le IX. Un dé a 6 faces : la grande aiguille va sur le VI.',
      'Règle 9 h 30 (petite aiguille sur IX, grande sur VI) puis lance le balancier.'] },
    { fait: 'livre', indices: [
      'La réglette sert à lire le carnet de l\'établi. L\'horloge t\'a dit comment la régler.',
      'Mets la réglette sur « recul 3 » : sous chaque lettre du carnet, lis la vraie lettre (P donne M, R donne O…).',
      'Le carnet dit : MON SECRET DORT DANS LE TEMPS PERDU. Ouvre ce livre dans la bibliothèque.'] },
    { fait: 'tiroir', indices: [
      'Dans le tiroir à engrenages, un clic change l\'engrenage touché ET ceux juste au-dessus, en dessous, à gauche et à droite.',
      'Cliquer deux fois au même endroit annule le coup. Depuis le départ, 5 clics suffisent.',
      'Depuis le départ : en haut à gauche, en haut à droite, milieu droite, en bas à gauche, en bas au milieu.'] },
    { fait: 'fini', indices: [
      'Chaque fragment porte un symbole gravé. Regarde-les en haut de l\'écran.',
      'Le couvercle du coffre donne l\'ordre des symboles : soleil, lune, étoile.',
      'Code du coffre : 4 9 7.'] }
  ];

  return { PIECES: PIECES, ITEMS: ITEMS, OBJECTIFS: OBJECTIFS, icone: icone };
})();
