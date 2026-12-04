// Décor de l'écran d'accueil en SVG, et pièces = images rendues dans Blender (dossier blender/) avec zones cliquables.
// Chaque objet cliquable est un <g data-id="..."> (id = objet de objets.js).
window.Decors = (function () {
  'use strict';

  var DEFS = `
  <defs>
    <pattern id="damas" width="64" height="64" patternUnits="userSpaceOnUse">
      <rect width="64" height="64" fill="#1c3a33"/>
      <path d="M32 6c7 9 7 17 0 26c-7-9-7-17 0-26z M32 38c5 6 5 11 0 17c-5-6-5-11 0-17z" fill="#22463d"/>
      <path d="M0 32c4-3 8-3 12 0c-4 3-8 3-12 0z M52 32c4-3 8-3 12 0c-4 3-8 3-12 0z" fill="#22463d"/>
    </pattern>
    <pattern id="planches" width="70" height="470" patternUnits="userSpaceOnUse">
      <rect width="70" height="470" fill="#2b241e"/><rect width="2" height="470" fill="#1a1511"/>
      <rect x="22" width="1" height="470" fill="#332a23"/>
    </pattern>
    <linearGradient id="noyer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#734528"/><stop offset="1" stop-color="#4a2b18"/></linearGradient>
    <linearGradient id="noyerH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2b18"/><stop offset=".5" stop-color="#6e4227"/><stop offset="1" stop-color="#4a2b18"/></linearGradient>
    <linearGradient id="sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1c10"/><stop offset="1" stop-color="#4f311c"/></linearGradient>
    <linearGradient id="laiton" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d995"/><stop offset=".45" stop-color="#c9a050"/><stop offset="1" stop-color="#7d5f26"/></linearGradient>
    <linearGradient id="fer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a5c61"/><stop offset="1" stop-color="#2c2d31"/></linearGradient>
    <linearGradient id="verre" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6e0" stop-opacity=".22"/><stop offset=".5" stop-color="#cfe6e0" stop-opacity=".06"/><stop offset="1" stop-color="#cfe6e0" stop-opacity=".16"/></linearGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd892" stop-opacity=".38"/><stop offset="1" stop-color="#ffd892" stop-opacity="0"/></linearGradient>
    <radialGradient id="halo"><stop offset="0" stop-color="#ffd892" stop-opacity=".22"/><stop offset="1" stop-color="#ffd892" stop-opacity="0"/></radialGradient>
    <radialGradient id="nuit" cx="0.08" cy="0.48" r="0.9"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".22" stop-color="#000" stop-opacity=".55"/><stop offset=".4" stop-color="#000" stop-opacity=".93"/><stop offset="1" stop-color="#000" stop-opacity=".97"/></radialGradient>
    <linearGradient id="filet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd892" stop-opacity=".8"/><stop offset="1" stop-color="#ffd892" stop-opacity="0"/></linearGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 .55  0 0 0 0 .45  0 0 0 0 .32  0 0 0 .9 0"/>
    </filter>
    <filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
    <radialGradient id="vignette" cx=".5" cy=".42" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
    <radialGradient id="ombre"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="flaque"><stop offset="0" stop-color="#ffd892" stop-opacity=".28"/><stop offset="1" stop-color="#ffd892" stop-opacity="0"/></radialGradient>
    <radialGradient id="ampoule"><stop offset="0" stop-color="#fff2c8" stop-opacity=".9"/><stop offset=".25" stop-color="#ffd892" stop-opacity=".35"/><stop offset="1" stop-color="#ffd892" stop-opacity="0"/></radialGradient>
    <linearGradient id="pied" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <pattern id="veines" width="240" height="46" patternUnits="userSpaceOnUse">
      <path d="M0 10 C60 4 120 18 240 9 M0 26 C80 32 150 20 240 28 M0 40 C70 36 170 44 240 38" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="1.4"/>
      <path d="M0 18 C90 14 140 24 240 17" fill="none" stroke="#fff" stroke-opacity=".05"/>
    </pattern>
  </defs>`;

  // ---------- petits éléments réutilisés ----------
  function cadranPendule(x, y, r) { // horloge décorative arrêtée à 10 h 10
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="url(#laiton)"/><circle r="${r - 4}" fill="#efe3c8"/>
      <line y2="${-(r - 9)}" stroke="#1a120c" stroke-width="1.6" transform="rotate(60)"/>
      <line y2="${-(r - 12)}" stroke="#1a120c" stroke-width="2.4" transform="rotate(-60)"/><circle r="1.8" fill="#1a120c"/></g>`;
  }
  // ---------- pièces : image rendue dans Blender + zones cliquables (js/zones.js) ----------
  function piece(nom, etat) {
    var Z = window.ZONES[nom + '-' + etat];
    var ids = Object.keys(Z).sort(function (a, b) { return Z[b][2] * Z[b][3] - Z[a][2] * Z[a][3]; }); // petits objets au-dessus
    return `<svg viewBox="0 0 1200 545" class="scene-svg" preserveAspectRatio="xMidYMid meet">
      <image href="img/${nom}-${etat}.jpg" width="1200" height="545" preserveAspectRatio="none"/>
      ${ids.map(function (id) {
        var r = Z[id], m = 6, w = Math.max(r[2] + 2 * m, 44), h = Math.max(r[3] + 2 * m, 44);
        var cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2;
        return `<g data-id="${id}"><rect class="zone" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}"/><circle class="point" cx="${cx}" cy="${cy}" r="7"/></g>`;
      }).join('')}
    </svg>`;
  }
  function boutique(flags) { return piece('boutique', flags.porte ? 'porte' : 'base'); }
  function atelier(flags) { return piece('atelier', flags.lumiere ? 'allume' : 'noir'); }

  // ---------- devanture (écran d'accueil) ----------
  function devanture() {
    return `<svg viewBox="0 0 900 520" class="devanture" role="img" aria-label="La devanture de l'horlogerie">
      <rect width="900" height="520" fill="#0f1a17"/>
      <rect x="60" y="40" width="780" height="480" fill="#1c3a33"/>
      <rect x="60" y="40" width="780" height="92" fill="#132a24" stroke="url(#laiton)" stroke-width="3"/>
      <text x="450" y="100" text-anchor="middle" font-size="44" fill="url(#laiton)" font-family="'IM Fell English',Georgia,serif" letter-spacing="3">Anselme, horloger</text>
      <rect x="100" y="166" width="420" height="300" fill="#0b1411" stroke="url(#laiton)" stroke-width="4"/>
      <rect x="100" y="166" width="420" height="300" fill="url(#halo)"/>
      ${cadranPendule(190, 280, 46)}${cadranPendule(320, 250, 34)}${cadranPendule(430, 300, 52)}${cadranPendule(260, 380, 28)}
      <rect x="120" y="420" width="380" height="10" fill="url(#noyerH)"/>
      <rect x="100" y="166" width="420" height="300" fill="url(#verre)"/>
      <path d="M130 176 L230 176 L120 380Z" fill="#fff" opacity=".06"/>
      <rect x="580" y="166" width="200" height="354" fill="url(#noyer)"/>
      <rect x="598" y="184" width="164" height="150" fill="#0b1411" stroke="url(#laiton)" stroke-width="2"/><rect x="598" y="184" width="164" height="150" fill="url(#verre)"/>
      <rect x="598" y="352" width="164" height="150" fill="none" stroke="#2c190d" stroke-width="3"/>
      <circle cx="752" cy="360" r="8" fill="url(#laiton)"/>
      <g transform="translate(680 236) rotate(-4)"><line x1="-30" y1="-30" x2="0" y2="-12" stroke="#c9a050"/><line x1="30" y1="-30" x2="0" y2="-12" stroke="#c9a050"/>
        <rect x="-44" y="-12" width="88" height="36" rx="3" fill="#efe3c8"/><text y="12" text-anchor="middle" font-size="18" fill="#8e2a22" font-family="'IM Fell English',Georgia,serif">Fermé</text></g>
      <rect x="40" y="500" width="820" height="20" fill="#2a1a10"/>
    </svg>`;
  }

  return { DEFS: DEFS, boutique: boutique, atelier: atelier, devanture: devanture };
})();
