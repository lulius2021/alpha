export type Branch = 'Heer' | 'Marine' | 'Luftwaffe' | 'Sanitätsdienst';

export interface Rank {
  id: string;
  name: string;
  branch: Branch;
  payGrade: string; // NATO pay grade (OR-1, OF-1 etc)
  category: 'Mannschaft' | 'Unteroffizier' | 'Offizier' | 'General/Admiral';
  svgBadge: string; // SVG string
}

function heerSvg(stripes: number, stars: number = 0, isOfficer = false, isGeneral = false): string {
  const bg = isGeneral ? '#1a1a2e' : isOfficer ? '#1a2e1a' : '#1a1a1a';
  const stripeColor = isGeneral ? '#d4af37' : isOfficer ? '#d4af37' : '#c0c0c0';
  let content = '';

  if (isGeneral) {
    // Stars for generals
    for (let i = 0; i < stars; i++) {
      const x = 10 + i * 16;
      content += `<text x="${x}" y="32" font-size="14" fill="#d4af37" font-family="serif">★</text>`;
    }
    if (stars === 0) {
      content += `<text x="20" y="32" font-size="10" fill="#d4af37" font-family="sans-serif">BG</text>`;
    }
    // Gold border
    content += `<rect x="2" y="2" width="56" height="46" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>`;
  } else if (isOfficer) {
    for (let i = 0; i < stars; i++) {
      const x = 8 + i * 14;
      content += `<text x="${x}" y="30" font-size="12" fill="#d4af37">★</text>`;
    }
    // Gold shoulder bar
    content += `<rect x="4" y="38" width="52" height="6" rx="2" fill="#d4af37"/>`;
  } else {
    // Enlisted stripes
    const baseY = 42;
    for (let i = 0; i < stripes; i++) {
      const y = baseY - i * 9;
      content += `<rect x="4" y="${y}" width="52" height="5" rx="1" fill="${stripeColor}"/>`;
    }
    if (stars > 0) {
      content += `<text x="24" y="18" font-size="12" fill="#d4af37">★</text>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="50" viewBox="0 0 60 50">
    <rect width="60" height="50" rx="4" fill="${bg}"/>
    <rect width="60" height="50" rx="4" fill="none" stroke="#3a5a3a" stroke-width="1.5"/>
    ${content}
  </svg>`;
}

function marineSvg(stripes: number, stars: number = 0, isOfficer = false, isAdmiral = false): string {
  const bg = '#0a1628';
  const stripeColor = isAdmiral ? '#d4af37' : isOfficer ? '#d4af37' : '#c0c0c0';
  let content = '';

  if (isAdmiral) {
    for (let i = 0; i < stars; i++) {
      const x = 10 + i * 16;
      content += `<text x="${x}" y="32" font-size="14" fill="#d4af37" font-family="serif">★</text>`;
    }
    if (stars === 0) {
      content += `<text x="12" y="32" font-size="10" fill="#d4af37">FA</text>`;
    }
    content += `<rect x="2" y="2" width="56" height="46" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>`;
  } else if (isOfficer) {
    for (let i = 0; i < stripes; i++) {
      const y = 36 - i * 7;
      content += `<rect x="4" y="${y}" width="52" height="4" rx="1" fill="${stripeColor}"/>`;
    }
    if (stars > 0) {
      content += `<text x="24" y="20" font-size="12" fill="#d4af37">★</text>`;
    }
  } else {
    const baseY = 42;
    for (let i = 0; i < stripes; i++) {
      const y = baseY - i * 9;
      content += `<rect x="4" y="${y}" width="52" height="5" rx="1" fill="${stripeColor}"/>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="50" viewBox="0 0 60 50">
    <rect width="60" height="50" rx="4" fill="${bg}"/>
    <rect width="60" height="50" rx="4" fill="none" stroke="#1a3a6a" stroke-width="1.5"/>
    ${content}
  </svg>`;
}

export const heerRanks: Rank[] = [
  { id: 'h-schuetze', name: 'Schütze', branch: 'Heer', payGrade: 'OR-1', category: 'Mannschaft', svgBadge: heerSvg(0) },
  { id: 'h-gefreiter', name: 'Gefreiter', branch: 'Heer', payGrade: 'OR-2', category: 'Mannschaft', svgBadge: heerSvg(1) },
  { id: 'h-obergefreiter', name: 'Obergefreiter', branch: 'Heer', payGrade: 'OR-3', category: 'Mannschaft', svgBadge: heerSvg(2) },
  { id: 'h-hauptgefreiter', name: 'Hauptgefreiter', branch: 'Heer', payGrade: 'OR-4', category: 'Mannschaft', svgBadge: heerSvg(3) },
  { id: 'h-stabsgefreiter', name: 'Stabsgefreiter', branch: 'Heer', payGrade: 'OR-5', category: 'Mannschaft', svgBadge: heerSvg(3, 1) },
  { id: 'h-oberstabsgefreiter', name: 'Oberstabsgefreiter', branch: 'Heer', payGrade: 'OR-6', category: 'Mannschaft', svgBadge: heerSvg(4, 1) },
  { id: 'h-unteroffizier', name: 'Unteroffizier', branch: 'Heer', payGrade: 'OR-5', category: 'Unteroffizier', svgBadge: heerSvg(1) },
  { id: 'h-stabsunteroffizier', name: 'Stabsunteroffizier', branch: 'Heer', payGrade: 'OR-6', category: 'Unteroffizier', svgBadge: heerSvg(2) },
  { id: 'h-feldwebel', name: 'Feldwebel', branch: 'Heer', payGrade: 'OR-7', category: 'Unteroffizier', svgBadge: heerSvg(3) },
  { id: 'h-oberfeldwebel', name: 'Oberfeldwebel', branch: 'Heer', payGrade: 'OR-8', category: 'Unteroffizier', svgBadge: heerSvg(4) },
  { id: 'h-hauptfeldwebel', name: 'Hauptfeldwebel', branch: 'Heer', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: heerSvg(4, 1) },
  { id: 'h-stabsfeldwebel', name: 'Stabsfeldwebel', branch: 'Heer', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: heerSvg(5, 1) },
  { id: 'h-oberstabsfeldwebel', name: 'Oberstabsfeldwebel', branch: 'Heer', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: heerSvg(5, 2) },
  { id: 'h-leutnant', name: 'Leutnant', branch: 'Heer', payGrade: 'OF-1', category: 'Offizier', svgBadge: heerSvg(0, 1, true) },
  { id: 'h-oberleutnant', name: 'Oberleutnant', branch: 'Heer', payGrade: 'OF-1', category: 'Offizier', svgBadge: heerSvg(0, 2, true) },
  { id: 'h-hauptmann', name: 'Hauptmann', branch: 'Heer', payGrade: 'OF-2', category: 'Offizier', svgBadge: heerSvg(0, 3, true) },
  { id: 'h-stabshauptmann', name: 'Stabshauptmann', branch: 'Heer', payGrade: 'OF-2', category: 'Offizier', svgBadge: heerSvg(0, 4, true) },
  { id: 'h-major', name: 'Major', branch: 'Heer', payGrade: 'OF-3', category: 'Offizier', svgBadge: heerSvg(0, 1, true) },
  { id: 'h-oberstleutnant', name: 'Oberstleutnant', branch: 'Heer', payGrade: 'OF-4', category: 'Offizier', svgBadge: heerSvg(0, 2, true) },
  { id: 'h-oberst', name: 'Oberst', branch: 'Heer', payGrade: 'OF-5', category: 'Offizier', svgBadge: heerSvg(0, 3, true) },
  { id: 'h-brigadegeneral', name: 'Brigadegeneral', branch: 'Heer', payGrade: 'OF-6', category: 'General/Admiral', svgBadge: heerSvg(0, 0, false, true) },
  { id: 'h-generalmajor', name: 'Generalmajor', branch: 'Heer', payGrade: 'OF-7', category: 'General/Admiral', svgBadge: heerSvg(0, 2, false, true) },
  { id: 'h-generalleutnant', name: 'Generalleutnant', branch: 'Heer', payGrade: 'OF-8', category: 'General/Admiral', svgBadge: heerSvg(0, 3, false, true) },
  { id: 'h-general', name: 'General', branch: 'Heer', payGrade: 'OF-9', category: 'General/Admiral', svgBadge: heerSvg(0, 4, false, true) },
];

export const marineRanks: Rank[] = [
  { id: 'm-matrose', name: 'Matrose', branch: 'Marine', payGrade: 'OR-1', category: 'Mannschaft', svgBadge: marineSvg(0) },
  { id: 'm-gefreiter', name: 'Gefreiter', branch: 'Marine', payGrade: 'OR-2', category: 'Mannschaft', svgBadge: marineSvg(1) },
  { id: 'm-obergefreiter', name: 'Obergefreiter', branch: 'Marine', payGrade: 'OR-3', category: 'Mannschaft', svgBadge: marineSvg(2) },
  { id: 'm-hauptgefreiter', name: 'Hauptgefreiter', branch: 'Marine', payGrade: 'OR-4', category: 'Mannschaft', svgBadge: marineSvg(3) },
  { id: 'm-stabsgefreiter', name: 'Stabsgefreiter', branch: 'Marine', payGrade: 'OR-5', category: 'Mannschaft', svgBadge: marineSvg(4) },
  { id: 'm-oberstabsgefreiter', name: 'Oberstabsgefreiter', branch: 'Marine', payGrade: 'OR-6', category: 'Mannschaft', svgBadge: marineSvg(4) },
  { id: 'm-maat', name: 'Maat', branch: 'Marine', payGrade: 'OR-5', category: 'Unteroffizier', svgBadge: marineSvg(1) },
  { id: 'm-obermaat', name: 'Obermaat', branch: 'Marine', payGrade: 'OR-6', category: 'Unteroffizier', svgBadge: marineSvg(2) },
  { id: 'm-bootsmann', name: 'Bootsmann', branch: 'Marine', payGrade: 'OR-7', category: 'Unteroffizier', svgBadge: marineSvg(3) },
  { id: 'm-oberbootsmann', name: 'Oberbootsmann', branch: 'Marine', payGrade: 'OR-8', category: 'Unteroffizier', svgBadge: marineSvg(4) },
  { id: 'm-hauptbootsmann', name: 'Hauptbootsmann', branch: 'Marine', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: marineSvg(4, 1) },
  { id: 'm-stabsbootsmann', name: 'Stabsbootsmann', branch: 'Marine', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: marineSvg(5) },
  { id: 'm-oberstabsbootsmann', name: 'Oberstabsbootsmann', branch: 'Marine', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: marineSvg(5, 1) },
  { id: 'm-leutnant-zur-see', name: 'Leutnant zur See', branch: 'Marine', payGrade: 'OF-1', category: 'Offizier', svgBadge: marineSvg(1, 0, true) },
  { id: 'm-oberleutnant-zur-see', name: 'Oberleutnant zur See', branch: 'Marine', payGrade: 'OF-1', category: 'Offizier', svgBadge: marineSvg(1, 1, true) },
  { id: 'm-kapitaenleutnant', name: 'Kapitänleutnant', branch: 'Marine', payGrade: 'OF-2', category: 'Offizier', svgBadge: marineSvg(2, 0, true) },
  { id: 'm-stabskapitaenleutnant', name: 'Stabskapitänleutnant', branch: 'Marine', payGrade: 'OF-2', category: 'Offizier', svgBadge: marineSvg(2, 1, true) },
  { id: 'm-korvettenkapitaen', name: 'Korvettenkapitän', branch: 'Marine', payGrade: 'OF-3', category: 'Offizier', svgBadge: marineSvg(3, 0, true) },
  { id: 'm-fregattenkapitaen', name: 'Fregattenkapitän', branch: 'Marine', payGrade: 'OF-4', category: 'Offizier', svgBadge: marineSvg(3, 1, true) },
  { id: 'm-kapitaen-zur-see', name: 'Kapitän zur See', branch: 'Marine', payGrade: 'OF-5', category: 'Offizier', svgBadge: marineSvg(4, 0, true) },
  { id: 'm-flottillenadmiral', name: 'Flottillenadmiral', branch: 'Marine', payGrade: 'OF-6', category: 'General/Admiral', svgBadge: marineSvg(0, 0, false, true) },
  { id: 'm-konteradmiral', name: 'Konteradmiral', branch: 'Marine', payGrade: 'OF-7', category: 'General/Admiral', svgBadge: marineSvg(0, 2, false, true) },
  { id: 'm-vizeadmiral', name: 'Vizeadmiral', branch: 'Marine', payGrade: 'OF-8', category: 'General/Admiral', svgBadge: marineSvg(0, 3, false, true) },
  { id: 'm-admiral', name: 'Admiral', branch: 'Marine', payGrade: 'OF-9', category: 'General/Admiral', svgBadge: marineSvg(0, 4, false, true) },
];

function luftwaffeSvg(stripes: number, stars: number = 0, isOfficer = false, isGeneral = false): string {
  const bg = isGeneral ? '#1a1a3a' : isOfficer ? '#1a1a3a' : '#1a1a2a';
  const stripeColor = '#a8b8d8';
  const accentColor = '#d4af37';
  let content = '';

  if (isGeneral) {
    for (let i = 0; i < stars; i++) {
      const x = 10 + i * 16;
      content += `<text x="${x}" y="32" font-size="14" fill="#d4af37">★</text>`;
    }
    if (stars === 0) {
      content += `<text x="15" y="32" font-size="10" fill="#d4af37">BG</text>`;
    }
    content += `<rect x="2" y="2" width="56" height="46" rx="3" fill="none" stroke="#d4af37" stroke-width="2"/>`;
  } else if (isOfficer) {
    for (let i = 0; i < stars; i++) {
      const x = 8 + i * 14;
      content += `<text x="${x}" y="30" font-size="12" fill="${accentColor}">★</text>`;
    }
    content += `<rect x="4" y="38" width="52" height="6" rx="2" fill="${accentColor}"/>`;
  } else {
    const baseY = 42;
    for (let i = 0; i < stripes; i++) {
      const y = baseY - i * 9;
      content += `<rect x="4" y="${y}" width="52" height="5" rx="1" fill="${stripeColor}"/>`;
    }
    if (stars > 0) {
      content += `<text x="24" y="18" font-size="12" fill="${accentColor}">★</text>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="50" viewBox="0 0 60 50">
    <rect width="60" height="50" rx="4" fill="${bg}"/>
    <rect width="60" height="50" rx="4" fill="none" stroke="#2a3a6a" stroke-width="1.5"/>
    ${content}
  </svg>`;
}

export const luftwaffeRanks: Rank[] = [
  { id: 'lw-flieger', name: 'Flieger', branch: 'Luftwaffe', payGrade: 'OR-1', category: 'Mannschaft', svgBadge: luftwaffeSvg(0) },
  { id: 'lw-gefreiter', name: 'Gefreiter', branch: 'Luftwaffe', payGrade: 'OR-2', category: 'Mannschaft', svgBadge: luftwaffeSvg(1) },
  { id: 'lw-obergefreiter', name: 'Obergefreiter', branch: 'Luftwaffe', payGrade: 'OR-3', category: 'Mannschaft', svgBadge: luftwaffeSvg(2) },
  { id: 'lw-hauptgefreiter', name: 'Hauptgefreiter', branch: 'Luftwaffe', payGrade: 'OR-4', category: 'Mannschaft', svgBadge: luftwaffeSvg(3) },
  { id: 'lw-stabsgefreiter', name: 'Stabsgefreiter', branch: 'Luftwaffe', payGrade: 'OR-5', category: 'Mannschaft', svgBadge: luftwaffeSvg(3, 1) },
  { id: 'lw-oberstabsgefreiter', name: 'Oberstabsgefreiter', branch: 'Luftwaffe', payGrade: 'OR-6', category: 'Mannschaft', svgBadge: luftwaffeSvg(4, 1) },
  { id: 'lw-unteroffizier', name: 'Unteroffizier', branch: 'Luftwaffe', payGrade: 'OR-5', category: 'Unteroffizier', svgBadge: luftwaffeSvg(1) },
  { id: 'lw-stabsunteroffizier', name: 'Stabsunteroffizier', branch: 'Luftwaffe', payGrade: 'OR-6', category: 'Unteroffizier', svgBadge: luftwaffeSvg(2) },
  { id: 'lw-feldwebel', name: 'Feldwebel', branch: 'Luftwaffe', payGrade: 'OR-7', category: 'Unteroffizier', svgBadge: luftwaffeSvg(3) },
  { id: 'lw-oberfeldwebel', name: 'Oberfeldwebel', branch: 'Luftwaffe', payGrade: 'OR-8', category: 'Unteroffizier', svgBadge: luftwaffeSvg(4) },
  { id: 'lw-hauptfeldwebel', name: 'Hauptfeldwebel', branch: 'Luftwaffe', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: luftwaffeSvg(4, 1) },
  { id: 'lw-stabsfeldwebel', name: 'Stabsfeldwebel', branch: 'Luftwaffe', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: luftwaffeSvg(5, 1) },
  { id: 'lw-oberstabsfeldwebel', name: 'Oberstabsfeldwebel', branch: 'Luftwaffe', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: luftwaffeSvg(5, 2) },
  { id: 'lw-leutnant', name: 'Leutnant', branch: 'Luftwaffe', payGrade: 'OF-1', category: 'Offizier', svgBadge: luftwaffeSvg(0, 1, true) },
  { id: 'lw-oberleutnant', name: 'Oberleutnant', branch: 'Luftwaffe', payGrade: 'OF-1', category: 'Offizier', svgBadge: luftwaffeSvg(0, 2, true) },
  { id: 'lw-hauptmann', name: 'Hauptmann', branch: 'Luftwaffe', payGrade: 'OF-2', category: 'Offizier', svgBadge: luftwaffeSvg(0, 3, true) },
  { id: 'lw-stabshauptmann', name: 'Stabshauptmann', branch: 'Luftwaffe', payGrade: 'OF-2', category: 'Offizier', svgBadge: luftwaffeSvg(0, 4, true) },
  { id: 'lw-major', name: 'Major', branch: 'Luftwaffe', payGrade: 'OF-3', category: 'Offizier', svgBadge: luftwaffeSvg(0, 1, true) },
  { id: 'lw-oberstleutnant', name: 'Oberstleutnant', branch: 'Luftwaffe', payGrade: 'OF-4', category: 'Offizier', svgBadge: luftwaffeSvg(0, 2, true) },
  { id: 'lw-oberst', name: 'Oberst', branch: 'Luftwaffe', payGrade: 'OF-5', category: 'Offizier', svgBadge: luftwaffeSvg(0, 3, true) },
  { id: 'lw-brigadegeneral', name: 'Brigadegeneral', branch: 'Luftwaffe', payGrade: 'OF-6', category: 'General/Admiral', svgBadge: luftwaffeSvg(0, 0, false, true) },
  { id: 'lw-generalmajor', name: 'Generalmajor', branch: 'Luftwaffe', payGrade: 'OF-7', category: 'General/Admiral', svgBadge: luftwaffeSvg(0, 2, false, true) },
  { id: 'lw-generalleutnant', name: 'Generalleutnant', branch: 'Luftwaffe', payGrade: 'OF-8', category: 'General/Admiral', svgBadge: luftwaffeSvg(0, 3, false, true) },
  { id: 'lw-general', name: 'General', branch: 'Luftwaffe', payGrade: 'OF-9', category: 'General/Admiral', svgBadge: luftwaffeSvg(0, 4, false, true) },
];

function sanitaetSvg(stripes: number, stars: number = 0, isOfficer = false): string {
  const bg = '#1a1a1a';
  const stripeColor = '#c8a0a0';
  const accentColor = '#d4af37';
  let content = '';

  // Red cross symbol
  content += `<rect x="26" y="4" width="8" height="16" rx="1" fill="#cc2222" opacity="0.7"/>`;
  content += `<rect x="20" y="8" width="20" height="8" rx="1" fill="#cc2222" opacity="0.7"/>`;

  if (!isOfficer) {
    const baseY = 44;
    for (let i = 0; i < stripes; i++) {
      const y = baseY - i * 8;
      content += `<rect x="4" y="${y}" width="52" height="4" rx="1" fill="${stripeColor}"/>`;
    }
    if (stars > 0) {
      content += `<text x="24" y="26" font-size="10" fill="${accentColor}">★</text>`;
    }
  } else {
    for (let i = 0; i < stars; i++) {
      const x = 8 + i * 14;
      content += `<text x="${x}" y="44" font-size="11" fill="${accentColor}">★</text>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="50" viewBox="0 0 60 50">
    <rect width="60" height="50" rx="4" fill="${bg}"/>
    <rect width="60" height="50" rx="4" fill="none" stroke="#5a2a2a" stroke-width="1.5"/>
    ${content}
  </svg>`;
}

export const sanitaetsdienstRanks: Rank[] = [
  { id: 's-sanitaeter', name: 'Sanitäter', branch: 'Sanitätsdienst', payGrade: 'OR-1', category: 'Mannschaft', svgBadge: sanitaetSvg(0) },
  { id: 's-gefreiter', name: 'Gefreiter', branch: 'Sanitätsdienst', payGrade: 'OR-2', category: 'Mannschaft', svgBadge: sanitaetSvg(1) },
  { id: 's-obergefreiter', name: 'Obergefreiter', branch: 'Sanitätsdienst', payGrade: 'OR-3', category: 'Mannschaft', svgBadge: sanitaetSvg(2) },
  { id: 's-hauptgefreiter', name: 'Hauptgefreiter', branch: 'Sanitätsdienst', payGrade: 'OR-4', category: 'Mannschaft', svgBadge: sanitaetSvg(3) },
  { id: 's-unteroffizier', name: 'Unteroffizier', branch: 'Sanitätsdienst', payGrade: 'OR-5', category: 'Unteroffizier', svgBadge: sanitaetSvg(1) },
  { id: 's-feldwebel', name: 'Feldwebel', branch: 'Sanitätsdienst', payGrade: 'OR-7', category: 'Unteroffizier', svgBadge: sanitaetSvg(3) },
  { id: 's-oberfeldwebel', name: 'Oberfeldwebel', branch: 'Sanitätsdienst', payGrade: 'OR-8', category: 'Unteroffizier', svgBadge: sanitaetSvg(4) },
  { id: 's-stabsfeldwebel', name: 'Stabsfeldwebel', branch: 'Sanitätsdienst', payGrade: 'OR-9', category: 'Unteroffizier', svgBadge: sanitaetSvg(4, 1) },
  { id: 's-leutnant', name: 'Leutnant', branch: 'Sanitätsdienst', payGrade: 'OF-1', category: 'Offizier', svgBadge: sanitaetSvg(0, 1, true) },
  { id: 's-oberleutnant', name: 'Oberleutnant', branch: 'Sanitätsdienst', payGrade: 'OF-1', category: 'Offizier', svgBadge: sanitaetSvg(0, 2, true) },
  { id: 's-hauptmann', name: 'Stabsarzt', branch: 'Sanitätsdienst', payGrade: 'OF-2', category: 'Offizier', svgBadge: sanitaetSvg(0, 3, true) },
  { id: 's-major', name: 'Oberstabsarzt', branch: 'Sanitätsdienst', payGrade: 'OF-3', category: 'Offizier', svgBadge: sanitaetSvg(0, 1, true) },
  { id: 's-oberstleutnant', name: 'Oberfeldarzt', branch: 'Sanitätsdienst', payGrade: 'OF-4', category: 'Offizier', svgBadge: sanitaetSvg(0, 2, true) },
  { id: 's-oberst', name: 'Oberstarzt', branch: 'Sanitätsdienst', payGrade: 'OF-5', category: 'Offizier', svgBadge: sanitaetSvg(0, 3, true) },
];

export const allRanks: Rank[] = [...heerRanks, ...marineRanks, ...luftwaffeRanks, ...sanitaetsdienstRanks];

export const getRanksByBranch = (branch: Branch | 'Alle'): Rank[] => {
  if (branch === 'Alle') return allRanks;
  return allRanks.filter(r => r.branch === branch);
};
