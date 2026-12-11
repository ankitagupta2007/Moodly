import type { BoardElement, ColorPalette, GalleryItem, MoodBoard, PaletteStyle } from '../types/moodly';

export const AESTHETIC_CATEGORIES = [
  'All',
  'Coquette',
  'Old Money',
  'Dark Academia',
  'Light Academia',
  'Cottagecore',
  'Minimalist',
  'Clean Girl',
  'Vintage',
  'Y2K',
  'Cyberpunk',
  'Streetwear',
  'Interior Design',
  'Architecture',
  'Nature',
  'Photography',
  'Fashion',
  'Art & Illustration',
  'Travel',
  'Typography',
  'Color Inspiration',
] as const;

export const GENERATED_IMAGES = {
  heroAtelier: '/src/assets/images/moodly_hero_atelier_1796972953844.jpg',
  coquetteRoom: '/src/assets/images/aesthetic_coquette_room_1796972953750.jpg',
  darkAcademia: '/src/assets/images/aesthetic_dark_academia_1796972954122.jpg',
  minimalistArch: '/src/assets/images/aesthetic_minimalist_arch_1796972953739.jpg',
  vintageFilm: '/src/assets/images/aesthetic_vintage_film_1796972953454.jpg',
  fashionEditorial: '/src/assets/images/aesthetic_fashion_editorial_1796972954163.jpg',
};

function svgArt(svgContent: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;
}

const ART_PLATES = {
  typographicMonograph: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
      <rect width="600" height="800" fill="#F4EFE9"/>
      <rect x="36" y="36" width="528" height="728" fill="none" stroke="#242321" stroke-width="1.5"/>
      <text x="68" y="130" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="#85817B">NO. 04 · MONOGRAPH</text>
      <text x="68" y="290" font-family="Georgia, serif" font-style="italic" font-size="88" fill="#242321">Quiet</text>
      <text x="68" y="385" font-family="Georgia, serif" font-size="88" fill="#242321">Luxury</text>
      <circle cx="420" cy="540" r="110" fill="#EAD8D5"/>
      <circle cx="370" cy="575" r="78" fill="#C5A6A0" opacity="0.85"/>
      <line x1="68" y1="680" x2="532" y2="680" stroke="#242321" stroke-width="1"/>
      <text x="68" y="720" font-family="sans-serif" font-size="16" letter-spacing="3" fill="#85817B">ARCHIVE EDITION · PARIS &amp; MILAN</text>
    </svg>
  `),
  bauhausArch: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#EAE4DA"/>
      <path d="M120 650 L120 300 A180 180 0 0 1 480 300 L480 650 Z" fill="#C5A6A0"/>
      <path d="M190 650 L190 340 A110 110 0 0 1 410 340 L410 650 Z" fill="#FAF9F6"/>
      <circle cx="300" cy="310" r="54" fill="#242321"/>
      <rect x="80" y="650" width="440" height="16" fill="#242321"/>
      <text x="80" y="96" font-family="Georgia, serif" font-size="28" fill="#242321">ARCHWAY STUDY IV</text>
    </svg>
  `),
  botanicalCottage: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
      <rect width="600" height="800" fill="#F2ECE1"/>
      <rect x="44" y="44" width="512" height="712" rx="220" fill="#E6E1D3"/>
      <path d="M300 660 C300 500 280 350 300 170" stroke="#5B6952" stroke-width="4" fill="none"/>
      <ellipse cx="240" cy="460" rx="58" ry="24" transform="rotate(-32 240 460)" fill="#7A8A6E"/>
      <ellipse cx="360" cy="400" rx="58" ry="24" transform="rotate(30 360 400)" fill="#8E9E82"/>
      <ellipse cx="245" cy="310" rx="50" ry="20" transform="rotate(-28 245 310)" fill="#7A8A6E"/>
      <ellipse cx="355" cy="255" rx="48" ry="20" transform="rotate(25 355 255)" fill="#8E9E82"/>
      <circle cx="300" cy="175" r="36" fill="#EAD8D5"/>
      <circle cx="300" cy="175" r="16" fill="#C5A6A0"/>
      <text x="300" y="725" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="24" fill="#464E40">Herbarium No. 12</text>
    </svg>
  `),
  softPinkSilk: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <defs>
        <linearGradient id="silk" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F7ECEA"/>
          <stop offset="50%" stop-color="#EAD8D5"/>
          <stop offset="100%" stop-color="#D5B6B0"/>
        </linearGradient>
      </defs>
      <rect width="600" height="750" fill="url(#silk)"/>
      <path d="M0 240 Q 180 140 320 280 T 600 220 L 600 750 L 0 750 Z" fill="#F9F4F2" opacity="0.55"/>
      <path d="M0 440 Q 220 350 380 480 T 600 410 L 600 750 L 0 750 Z" fill="#C5A6A0" opacity="0.35"/>
      <circle cx="445" cy="160" r="68" fill="#FAF9F6" opacity="0.7"/>
      <text x="64" y="660" font-family="Georgia, serif" font-style="italic" font-size="42" fill="#4D3D3A">Silk &amp; Peony</text>
    </svg>
  `),
  oldMoneyCrest: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#1F2922"/>
      <rect x="34" y="34" width="532" height="532" fill="none" stroke="#CBBBA0" stroke-width="2"/>
      <rect x="46" y="46" width="508" height="508" fill="none" stroke="#CBBBA0" stroke-width="0.75"/>
      <circle cx="300" cy="270" r="115" fill="none" stroke="#E9E1D6" stroke-width="1.5"/>
      <text x="300" y="286" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="76" fill="#E9E1D6">M</text>
      <text x="300" y="455" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="6" fill="#CBBBA0">ATELIER RIVE GAUCHE</text>
    </svg>
  `),
  lightAcademiaNote: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#F6F1E7"/>
      <line x1="80" y1="160" x2="520" y2="160" stroke="#DDD4C5" stroke-width="1.5"/>
      <line x1="80" y1="230" x2="520" y2="230" stroke="#DDD4C5" stroke-width="1.5"/>
      <line x1="80" y1="300" x2="520" y2="300" stroke="#DDD4C5" stroke-width="1.5"/>
      <line x1="80" y1="370" x2="520" y2="370" stroke="#DDD4C5" stroke-width="1.5"/>
      <line x1="80" y1="440" x2="520" y2="440" stroke="#DDD4C5" stroke-width="1.5"/>
      <text x="80" y="120" font-family="Georgia, serif" font-style="italic" font-size="36" fill="#3B352E">Morning Reading Notes</text>
      <text x="80" y="218" font-family="Georgia, serif" font-size="26" fill="#5D544A">Sunlight on linen bindings,</text>
      <text x="80" y="288" font-family="Georgia, serif" font-size="26" fill="#5D544A">pressed chamomile tea, and</text>
      <text x="80" y="358" font-family="Georgia, serif" font-size="26" fill="#5D544A">annotated poetry margins.</text>
      <rect x="80" y="510" width="160" height="120" fill="#E9E1D6"/>
      <circle cx="380" cy="570" r="60" fill="#C5A6A0" opacity="0.6"/>
    </svg>
  `),
  cleanGirlMinimal: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#FAF9F6"/>
      <rect x="90" y="110" width="420" height="530" rx="210" fill="#EFEBE5"/>
      <circle cx="300" cy="340" r="110" fill="#E2D7CD"/>
      <circle cx="300" cy="340" r="58" fill="#FFFFFF" opacity="0.75"/>
      <text x="300" y="695" text-anchor="middle" font-family="sans-serif" font-size="18" letter-spacing="5" fill="#85817B">DEW · LINEN · RITUAL</text>
    </svg>
  `),
  y2kChrome: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
      <defs>
        <radialGradient id="chrome" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="45%" stop-color="#D7DADF"/>
          <stop offset="85%" stop-color="#8C939E"/>
          <stop offset="100%" stop-color="#E7D8DF"/>
        </radialGradient>
      </defs>
      <rect width="600" height="600" fill="#ECEAEF"/>
      <circle cx="300" cy="290" r="155" fill="url(#chrome)"/>
      <ellipse cx="300" cy="290" rx="230" ry="62" transform="rotate(-18 300 290)" fill="none" stroke="#242321" stroke-width="2"/>
      <text x="300" y="530" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="22" letter-spacing="8" fill="#242321">CHROME 2001</text>
    </svg>
  `),
  cyberpunkDusk: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#17161C"/>
      <rect x="60" y="90" width="140" height="420" fill="#23212B"/>
      <rect x="230" y="150" width="170" height="360" fill="#2C2936"/>
      <rect x="430" y="60" width="150" height="450" fill="#1F1D26"/>
      <rect x="610" y="180" width="130" height="330" fill="#2A2734"/>
      <rect x="260" y="210" width="110" height="10" fill="#E08B9A"/>
      <rect x="460" y="140" width="90" height="10" fill="#9BB3C9"/>
      <line x1="0" y1="510" x2="800" y2="510" stroke="#C5A6A0" stroke-width="2"/>
      <text x="60" y="562" font-family="monospace" font-size="18" letter-spacing="4" fill="#A59F97">SECTOR 09 · RAIN STUDY</text>
    </svg>
  `),
  streetwearGrid: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#E6E3DD"/>
      <rect x="48" y="48" width="504" height="654" fill="#1E1D1B"/>
      <rect x="88" y="96" width="424" height="320" fill="#D8D3CA"/>
      <path d="M160 416 L230 190 L370 190 L440 416 Z" fill="#2A2927"/>
      <text x="88" y="520" font-family="sans-serif" font-weight="700" font-size="54" fill="#FAF9F6">HEAVY</text>
      <text x="88" y="578" font-family="sans-serif" font-weight="700" font-size="54" fill="#C5A6A0">COTTON</text>
      <text x="88" y="645" font-family="monospace" font-size="16" fill="#A59F97">ARCHIVE CAPSULE · 480 GSM</text>
    </svg>
  `),
  interiorCeramic: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#ECE6DC"/>
      <rect x="0" y="520" width="600" height="230" fill="#DFD5C5"/>
      <path d="M220 520 C190 420 215 310 250 265 L245 220 L355 220 L350 265 C385 310 410 420 380 520 Z" fill="#FAF9F6"/>
      <ellipse cx="300" cy="220" rx="55" ry="12" fill="#D5C9B8"/>
      <circle cx="430" cy="485" r="35" fill="#C5A6A0"/>
      <text x="64" y="100" font-family="Georgia, serif" font-size="30" fill="#242321">Sculptural Stoneware</text>
    </svg>
  `),
  natureHorizon: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#E8E4DC"/>
      <circle cx="560" cy="180" r="76" fill="#F7EFE2"/>
      <path d="M0 360 Q 210 290 420 350 T 800 320 L 800 600 L 0 600 Z" fill="#9AA692"/>
      <path d="M0 430 Q 260 380 510 430 T 800 410 L 800 600 L 0 600 Z" fill="#707E68"/>
      <text x="56" y="88" font-family="Georgia, serif" font-style="italic" font-size="34" fill="#3B4237">Misty Alpine Ridge</text>
    </svg>
  `),
  photographyContactSheet: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#22211F"/>
      <rect x="64" y="80" width="215" height="260" fill="#DDD5CB"/>
      <rect x="321" y="80" width="215" height="260" fill="#C5A6A0"/>
      <rect x="64" y="390" width="215" height="260" fill="#9E978E"/>
      <rect x="321" y="390" width="215" height="260" fill="#EAD8D5"/>
      <circle cx="171" cy="210" r="46" fill="#22211F" opacity="0.25"/>
      <circle cx="428" cy="520" r="52" fill="#22211F" opacity="0.2"/>
      <text x="64" y="704" font-family="monospace" font-size="16" fill="#A59F97">35MM PROOF SHEET · FRAMES 14-17</text>
    </svg>
  `),
  artIllustration: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#FAF6F0"/>
      <path d="M160 520 C160 320 220 200 300 200 C380 200 440 320 440 520" fill="none" stroke="#242321" stroke-width="3"/>
      <path d="M210 470 C240 350 360 350 390 470" fill="#EAD8D5"/>
      <circle cx="300" cy="145" r="34" fill="#C5A6A0"/>
      <line x1="120" y1="580" x2="480" y2="580" stroke="#242321" stroke-width="1.5"/>
      <text x="300" y="645" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="28" fill="#242321">Continuous Line Study</text>
    </svg>
  `),
  travelPostcard: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#F7F1E5"/>
      <rect x="44" y="44" width="712" height="512" fill="#E3D7C3"/>
      <rect x="64" y="64" width="672" height="310" fill="#9BB3BF"/>
      <circle cx="590" cy="150" r="46" fill="#F7E5C8"/>
      <path d="M64 310 Q 250 265 440 315 T 736 290 L 736 374 L 64 374 Z" fill="#6F8C9B"/>
      <text x="64" y="455" font-family="Georgia, serif" font-style="italic" font-size="48" fill="#242321">Postcards from Como</text>
      <text x="64" y="505" font-family="sans-serif" font-size="16" letter-spacing="4" fill="#6E665D">LOMBARDY · LATE AUGUST</text>
    </svg>
  `),
  typographyPoster: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">
      <rect width="600" height="800" fill="#242321"/>
      <text x="56" y="180" font-family="Georgia, serif" font-style="italic" font-size="112" fill="#FAF9F6">Form</text>
      <text x="56" y="300" font-family="Georgia, serif" font-size="112" fill="#EAD8D5">Follows</text>
      <text x="56" y="420" font-family="Georgia, serif" font-style="italic" font-size="112" fill="#C5A6A0">Feeling</text>
      <line x1="56" y1="500" x2="544" y2="500" stroke="#85817B" stroke-width="1"/>
      <text x="56" y="560" font-family="sans-serif" font-size="20" fill="#D4CFC7">Editorial specimen in Cormorant Garamond</text>
      <text x="56" y="720" font-family="monospace" font-size="16" fill="#85817B">SPECIMEN PLATE 08 · MOODLY PRESS</text>
    </svg>
  `),
  colorInspirationPlate: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#FAF9F6"/>
      <rect x="60" y="60" width="480" height="110" rx="14" fill="#EAD8D5"/>
      <rect x="60" y="190" width="480" height="110" rx="14" fill="#C5A6A0"/>
      <rect x="60" y="320" width="480" height="110" rx="14" fill="#E9E1D6"/>
      <rect x="60" y="450" width="480" height="110" rx="14" fill="#85817B"/>
      <rect x="60" y="580" width="480" height="110" rx="14" fill="#242321"/>
    </svg>
  `),
  digitalIdentityGrid: svgArt(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
      <rect width="600" height="750" fill="#EFECE6"/>
      <rect x="56" y="56" width="230" height="290" rx="18" fill="#FFFFFF"/>
      <rect x="314" y="56" width="230" height="170" rx="18" fill="#C5A6A0"/>
      <rect x="314" y="250" width="230" height="260" rx="18" fill="#242321"/>
      <rect x="56" y="370" width="230" height="320" rx="18" fill="#EAD8D5"/>
      <rect x="314" y="534" width="230" height="156" rx="18" fill="#FFFFFF"/>
      <text x="84" y="116" font-family="Georgia, serif" font-size="28" fill="#242321">Identity</text>
      <text x="84" y="150" font-family="Georgia, serif" font-style="italic" font-size="28" fill="#85817B">System</text>
    </svg>
  `),
};

export const CURATED_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'curated-atelier-desk',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.heroAtelier,
    title: 'Sunlit Atelier Mood Board Table',
    description: 'Linen pinboard, espresso ceramic, Polaroid coastal studies, and travertine afternoon light.',
    category: 'Interior Design',
    tags: ['atelier', 'linen', 'travertine', 'editorial', 'workspace'],
    aspectRatio: '16:9',
    palette: ['#FAF9F6', '#D5C7B8', '#A8947E', '#6E5A47', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-01T10:00:00Z',
    popularity: 99,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-coquette-bedroom',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.coquetteRoom,
    title: 'Blush Linen Canopy & Antique Mirror',
    description: 'Golden hour drapery, scalloped blush bedding, garden roses, and warm brass reflections.',
    category: 'Coquette',
    tags: ['coquette', 'pastel', 'bedroom', 'roses', 'romantic'],
    aspectRatio: '3:4',
    palette: ['#FAF5F0', '#EAD8D5', '#D6B1A8', '#9D8468', '#4A3A32'],
    visibility: 'public',
    createdAt: '2026-12-02T11:30:00Z',
    popularity: 98,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-dark-academia-study',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.darkAcademia,
    title: 'Midnight Library & Amber Desk Lamp',
    description: 'Leather-bound classics, brass inkwell, handwritten notebooks, and quiet oak shadows.',
    category: 'Dark Academia',
    tags: ['academia', 'library', 'vintage', 'books', 'autumn'],
    aspectRatio: '3:4',
    palette: ['#D7A86E', '#8B5A2B', '#52341D', '#2D2118', '#14110E'],
    visibility: 'public',
    createdAt: '2026-12-03T09:15:00Z',
    popularity: 96,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-minimalist-arch',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.minimalistArch,
    title: 'Travertine Courtyard & Reflection Pool',
    description: 'Sculptural concrete archway mirrored in still water under crisp Mediterranean sun.',
    category: 'Architecture',
    tags: ['architecture', 'minimalist', 'travertine', 'courtyard', 'concrete'],
    aspectRatio: '4:3',
    palette: ['#EAE3D8', '#CFC3B2', '#9C8F7E', '#57524A', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-04T14:20:00Z',
    popularity: 97,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-vintage-mediterranean',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.vintageFilm,
    title: 'Amalfi Terrace on 35mm Film',
    description: 'Sheer linen curtain catching the sea breeze above turquoise water and wild figs.',
    category: 'Vintage',
    tags: ['vintage', 'travel', 'film', 'summer', 'europe'],
    aspectRatio: '3:4',
    palette: ['#F4EFE6', '#9BC5CF', '#4D8E9B', '#8C7A65', '#2F3637'],
    visibility: 'public',
    createdAt: '2026-12-05T16:40:00Z',
    popularity: 95,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-fashion-wool-coat',
    ownerId: 'moodly-editorial',
    imageUrl: GENERATED_IMAGES.fashionEditorial,
    title: 'Tailored Wool Coat & Silk Foulard',
    description: 'Soft studio daylight over walnut joinery, ivory cashmere, and burgundy silk.',
    category: 'Fashion',
    tags: ['fashion', 'old money', 'tailoring', 'silk', 'minimalist'],
    aspectRatio: '3:4',
    palette: ['#F4F0E8', '#D6CEC0', '#7D3539', '#5A3E2B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-06T08:50:00Z',
    popularity: 94,
    authorName: 'MOODLY Editorial',
  },
  {
    id: 'curated-quiet-luxury-monograph',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.typographicMonograph,
    title: 'Monograph No. 04 — Quiet Luxury',
    description: 'Editorial serif print study pairing blush geometric discs with fine rule lines.',
    category: 'Typography',
    tags: ['typography', 'editorial', 'print', 'minimalist', 'serif'],
    aspectRatio: '3:4',
    palette: ['#F4EFE9', '#EAD8D5', '#C5A6A0', '#85817B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-06T12:00:00Z',
    popularity: 88,
    authorName: 'MOODLY Press',
  },
  {
    id: 'curated-bauhaus-archway',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.bauhausArch,
    title: 'Archway Study IV',
    description: 'Warm sandstone arch geometry with charcoal focal sphere.',
    category: 'Minimalist',
    tags: ['minimalist', 'architecture', 'geometry', 'poster', 'warm'],
    aspectRatio: '4:5',
    palette: ['#FAF9F6', '#EAE4DA', '#C5A6A0', '#85817B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-06T15:10:00Z',
    popularity: 85,
    authorName: 'Studio Forma',
  },
  {
    id: 'curated-herbarium-12',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.botanicalCottage,
    title: 'Herbarium No. 12 Botanical Print',
    description: 'Pressed meadow stem silhouette on unbleached cotton rag paper.',
    category: 'Cottagecore',
    tags: ['cottagecore', 'botanical', 'nature', 'illustration', 'sage'],
    aspectRatio: '3:4',
    palette: ['#F2ECE1', '#E6E1D3', '#8E9E82', '#5B6952', '#EAD8D5'],
    visibility: 'public',
    createdAt: '2026-12-07T09:00:00Z',
    popularity: 84,
    authorName: 'Clara Botanicals',
  },
  {
    id: 'curated-silk-peony',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.softPinkSilk,
    title: 'Silk & Peony Horizon Study',
    description: 'Soft layered blush gradients evoking sheer organza curtains at dawn.',
    category: 'Color Inspiration',
    tags: ['pastel', 'pink', 'coquette', 'soft girl', 'color'],
    aspectRatio: '4:5',
    palette: ['#F9F4F2', '#EAD8D5', '#D5B6B0', '#C5A6A0', '#4D3D3A'],
    visibility: 'public',
    createdAt: '2026-12-07T10:45:00Z',
    popularity: 91,
    authorName: 'MOODLY Color Lab',
  },
  {
    id: 'curated-old-money-crest',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.oldMoneyCrest,
    title: 'Atelier Rive Gauche Monogram',
    description: 'Forest green stationery embossed with warm champagne serif insignia.',
    category: 'Old Money',
    tags: ['old money', 'heritage', 'monogram', 'editorial', 'luxury'],
    aspectRatio: '1:1',
    palette: ['#1F2922', '#2E3D32', '#CBBBA0', '#E9E1D6', '#FAF9F6'],
    visibility: 'public',
    createdAt: '2026-12-07T13:00:00Z',
    popularity: 89,
    authorName: 'Atelier Rive Gauche',
  },
  {
    id: 'curated-light-academia-notes',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.lightAcademiaNote,
    title: 'Morning Reading & Chamomile Notes',
    description: 'Ruled parchment notebook page with poetry annotations and soft blush seal.',
    category: 'Light Academia',
    tags: ['light academia', 'poetry', 'journal', 'cream', 'study'],
    aspectRatio: '4:5',
    palette: ['#F6F1E7', '#E9E1D6', '#DDD4C5', '#C5A6A0', '#3B352E'],
    visibility: 'public',
    createdAt: '2026-12-07T16:15:00Z',
    popularity: 87,
    authorName: 'Sora Editions',
  },
  {
    id: 'curated-clean-girl-ritual',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.cleanGirlMinimal,
    title: 'Dew, Linen & Morning Ritual',
    description: 'Tactile ivory ceramic forms balanced in serene neutral daylight.',
    category: 'Clean Girl',
    tags: ['clean girl', 'minimalist', 'neutral', 'skincare', 'linen'],
    aspectRatio: '4:5',
    palette: ['#FAF9F6', '#EFEBE5', '#E2D7CD', '#85817B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-08T08:00:00Z',
    popularity: 90,
    authorName: 'Linen & Clay',
  },
  {
    id: 'curated-y2k-chrome',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.y2kChrome,
    title: 'Liquid Chrome Orbit 2001',
    description: 'Brushed metallic sphere with tilted orbital ring on cool pearl silver.',
    category: 'Y2K',
    tags: ['y2k', 'chrome', 'metallic', 'retro', 'graphic'],
    aspectRatio: '1:1',
    palette: ['#ECEAEF', '#D7DADF', '#8C939E', '#E7D8DF', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-08T10:30:00Z',
    popularity: 83,
    authorName: 'Archive 01',
  },
  {
    id: 'curated-cyberpunk-sector',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.cyberpunkDusk,
    title: 'Sector 09 Rain Reflections',
    description: 'Nocturnal skyline silhouettes illuminated by muted rose and steel light strips.',
    category: 'Cyberpunk',
    tags: ['cyberpunk', 'night', 'architecture', 'urban', 'neon'],
    aspectRatio: '4:3',
    palette: ['#17161C', '#2C2936', '#E08B9A', '#9BB3C9', '#C5A6A0'],
    visibility: 'public',
    createdAt: '2026-12-08T14:00:00Z',
    popularity: 82,
    authorName: 'Kuro Visuals',
  },
  {
    id: 'curated-streetwear-capsule',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.streetwearGrid,
    title: 'Heavy Cotton 480 GSM Lookbook',
    description: 'Boxy graphic silhouette study on raw concrete and charcoal stock.',
    category: 'Streetwear',
    tags: ['streetwear', 'fashion', 'typography', 'lookbook', 'monochrome'],
    aspectRatio: '4:5',
    palette: ['#1E1D1B', '#E6E3DD', '#D8D3CA', '#C5A6A0', '#A59F97'],
    visibility: 'public',
    createdAt: '2026-12-08T17:20:00Z',
    popularity: 86,
    authorName: 'Concrete Atelier',
  },
  {
    id: 'curated-sculptural-stoneware',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.interiorCeramic,
    title: 'Hand-Thrown Plaster Vessel',
    description: 'Matte chalk ceramic amphora resting beside a terracotta orb on travertine.',
    category: 'Interior Design',
    tags: ['interior design', 'ceramics', 'wabi sabi', 'minimalist', 'beige'],
    aspectRatio: '4:5',
    palette: ['#FAF9F6', '#ECE6DC', '#DFD5C5', '#C5A6A0', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-09T09:30:00Z',
    popularity: 92,
    authorName: 'Casa Pietra',
  },
  {
    id: 'curated-alpine-ridge',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.natureHorizon,
    title: 'Misty Alpine Morning Ridge',
    description: 'Layered sage foothills beneath a pale cream morning sun.',
    category: 'Nature',
    tags: ['nature', 'landscape', 'sage', 'calm', 'horizon'],
    aspectRatio: '4:3',
    palette: ['#E8E4DC', '#F7EFE2', '#9AA692', '#707E68', '#3B4237'],
    visibility: 'public',
    createdAt: '2026-12-09T11:10:00Z',
    popularity: 85,
    authorName: 'Nordic Field',
  },
  {
    id: 'curated-contact-sheet',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.photographyContactSheet,
    title: '35mm Contact Sheet — Frames 14–17',
    description: 'Analog tonal exposure tests across warm sand, rosewood, and charcoal.',
    category: 'Photography',
    tags: ['photography', 'analog', '35mm', 'contact sheet', 'film'],
    aspectRatio: '4:5',
    palette: ['#22211F', '#DDD5CB', '#C5A6A0', '#9E978E', '#EAD8D5'],
    visibility: 'public',
    createdAt: '2026-12-09T14:40:00Z',
    popularity: 88,
    authorName: 'Darkroom Lab',
  },
  {
    id: 'curated-line-study',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.artIllustration,
    title: 'Continuous Line Figure Study',
    description: 'Single-stroke ink contour over soft rose pastel wash.',
    category: 'Art & Illustration',
    tags: ['art', 'illustration', 'line art', 'minimalist', 'gallery'],
    aspectRatio: '4:5',
    palette: ['#FAF6F0', '#EAD8D5', '#C5A6A0', '#242321', '#85817B'],
    visibility: 'public',
    createdAt: '2026-12-09T18:00:00Z',
    popularity: 89,
    authorName: 'Atelier Ligne',
  },
  {
    id: 'curated-como-postcard',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.travelPostcard,
    title: 'Postcards from Lake Como',
    description: 'Late August lakeside horizon framed in warm parchment stationery.',
    category: 'Travel',
    tags: ['travel', 'europe', 'summer', 'italy', 'vintage'],
    aspectRatio: '4:3',
    palette: ['#F7F1E5', '#E3D7C3', '#9BB3BF', '#6F8C9B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-10T08:15:00Z',
    popularity: 93,
    authorName: 'Grand Tour Archive',
  },
  {
    id: 'curated-form-follows-feeling',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.typographyPoster,
    title: 'Form Follows Feeling Specimen',
    description: 'High-contrast serif display poster exploring editorial italics.',
    category: 'Typography',
    tags: ['typography', 'poster', 'graphic design', 'serif', 'dark'],
    aspectRatio: '3:4',
    palette: ['#242321', '#FAF9F6', '#EAD8D5', '#C5A6A0', '#85817B'],
    visibility: 'public',
    createdAt: '2026-12-10T10:20:00Z',
    popularity: 90,
    authorName: 'MOODLY Press',
  },
  {
    id: 'curated-moodly-palette-plate',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.colorInspirationPlate,
    title: 'Signature Dusty Rose & Stone Scale',
    description: 'Balanced five-step tonal study from warm blush to obsidian charcoal.',
    category: 'Color Inspiration',
    tags: ['color', 'palette', 'pastel', 'neutral', 'swatches'],
    aspectRatio: '4:5',
    palette: ['#EAD8D5', '#C5A6A0', '#E9E1D6', '#85817B', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-10T12:00:00Z',
    popularity: 91,
    authorName: 'MOODLY Color Lab',
  },
  {
    id: 'curated-digital-identity-bento',
    ownerId: 'moodly-editorial',
    imageUrl: ART_PLATES.digitalIdentityGrid,
    title: 'Creative Identity Grid System',
    description: 'Modular editorial layout balancing white space, rose accents, and dark anchors.',
    category: 'Art & Illustration',
    tags: ['branding', 'identity', 'layout', 'minimalist', 'design'],
    aspectRatio: '4:5',
    palette: ['#EFECE6', '#FFFFFF', '#C5A6A0', '#EAD8D5', '#242321'],
    visibility: 'public',
    createdAt: '2026-12-10T15:00:00Z',
    popularity: 87,
    authorName: 'MOODLY Studio',
  },
];

function makeEl(
  boardId: string,
  idx: number,
  partial: Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>
): BoardElement {
  return {
    id: `${boardId}_el_${idx}`,
    boardId,
    userId: 'moodly-editorial',
    createdAt: '2026-12-01T12:00:00Z',
    updatedAt: '2026-12-01T12:00:00Z',
    ...partial,
  };
}

export const CURATED_BOARDS: Array<{ board: MoodBoard; elements: BoardElement[] }> = [
  {
    board: {
      id: 'curated_soft_girl_era',
      userId: 'moodly-editorial',
      title: 'Soft Girl Era',
      description: 'Blush linen drapery, garden roses, silk ribbons, and soft morning window light.',
      coverImage: GENERATED_IMAGES.coquetteRoom,
      theme: 'Coquette',
      visibility: 'public',
      canvasBg: '#F9F4F2',
      elementCount: 5,
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_soft_girl_era', 1, {
        type: 'heading',
        text: 'Soft Girl Era',
        x: 80,
        y: 60,
        width: 380,
        height: 76,
        rotation: 0,
        zIndex: 4,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 44,
      }),
      makeEl('curated_soft_girl_era', 2, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.coquetteRoom,
        caption: 'Golden hour bedroom corner',
        x: 80,
        y: 160,
        width: 300,
        height: 400,
        rotation: -1.5,
        zIndex: 2,
      }),
      makeEl('curated_soft_girl_era', 3, {
        type: 'image',
        imageUrl: ART_PLATES.softPinkSilk,
        caption: 'Silk & peony tones',
        x: 420,
        y: 130,
        width: 240,
        height: 300,
        rotation: 2,
        zIndex: 3,
      }),
      makeEl('curated_soft_girl_era', 4, {
        type: 'swatch',
        x: 420,
        y: 460,
        width: 280,
        height: 88,
        rotation: 0,
        zIndex: 5,
        swatchColors: ['#F9F4F2', '#EAD8D5', '#C5A6A0', '#E9E1D6', '#4A3A32'],
      }),
      makeEl('curated_soft_girl_era', 5, {
        type: 'note',
        text: 'Textures: ruffled linen, pearl buttons, antique brass, pale blush roses.',
        x: 720,
        y: 200,
        width: 220,
        height: 170,
        rotation: 1.5,
        zIndex: 6,
        bgColor: '#EAD8D5',
        color: '#242321',
      }),
    ],
  },
  {
    board: {
      id: 'curated_midnight_academia',
      userId: 'moodly-editorial',
      title: 'Midnight Academia',
      description: 'Candlelit oak studies, leather bindings, inkwells, and classical literary notes.',
      coverImage: GENERATED_IMAGES.darkAcademia,
      theme: 'Dark Academia',
      visibility: 'public',
      canvasBg: '#1E1B18',
      elementCount: 4,
      createdAt: '2026-12-02T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_midnight_academia', 1, {
        type: 'heading',
        text: 'Midnight Academia',
        x: 70,
        y: 60,
        width: 440,
        height: 76,
        rotation: 0,
        zIndex: 3,
        color: '#F4F1EC',
        fontFamily: 'Cormorant Garamond',
        fontSize: 44,
      }),
      makeEl('curated_midnight_academia', 2, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.darkAcademia,
        caption: 'Evening desk lamp & classics',
        x: 70,
        y: 160,
        width: 310,
        height: 410,
        rotation: 0,
        zIndex: 2,
      }),
      makeEl('curated_midnight_academia', 3, {
        type: 'image',
        imageUrl: ART_PLATES.typographyPoster,
        caption: 'Editorial typography study',
        x: 420,
        y: 160,
        width: 240,
        height: 320,
        rotation: 1.5,
        zIndex: 4,
      }),
      makeEl('curated_midnight_academia', 4, {
        type: 'swatch',
        x: 420,
        y: 510,
        width: 280,
        height: 88,
        rotation: 0,
        zIndex: 5,
        swatchColors: ['#1E1B18', '#52341D', '#8B5A2B', '#D7A86E', '#E9E1D6'],
      }),
    ],
  },
  {
    board: {
      id: 'curated_bedroom_dreams',
      userId: 'moodly-editorial',
      title: 'Pinterest Bedroom Dreams',
      description: 'Tactile ceramic vessels, soft neutrals, vintage mirrors, and restful spaces.',
      coverImage: ART_PLATES.interiorCeramic,
      theme: 'Interior Design',
      visibility: 'public',
      canvasBg: '#FAF9F6',
      elementCount: 4,
      createdAt: '2026-12-03T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_bedroom_dreams', 1, {
        type: 'heading',
        text: 'My Dream Room',
        x: 80,
        y: 55,
        width: 380,
        height: 70,
        rotation: 0,
        zIndex: 3,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 42,
      }),
      makeEl('curated_bedroom_dreams', 2, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.coquetteRoom,
        caption: 'Soft canopy & roses',
        x: 80,
        y: 150,
        width: 290,
        height: 385,
        rotation: -1,
        zIndex: 2,
      }),
      makeEl('curated_bedroom_dreams', 3, {
        type: 'image',
        imageUrl: ART_PLATES.interiorCeramic,
        caption: 'Sculptural ceramics',
        x: 410,
        y: 150,
        width: 260,
        height: 325,
        rotation: 1,
        zIndex: 4,
      }),
      makeEl('curated_bedroom_dreams', 4, {
        type: 'swatch',
        x: 410,
        y: 505,
        width: 280,
        height: 88,
        rotation: 0,
        zIndex: 5,
        swatchColors: ['#FAF9F6', '#ECE6DC', '#EAD8D5', '#C5A6A0', '#85817B'],
      }),
    ],
  },
  {
    board: {
      id: 'curated_vintage_film',
      userId: 'moodly-editorial',
      title: 'Vintage Film Aesthetic',
      description: 'Warm 35mm grain, sunlit coastal terraces, contact sheets, and nostalgic grain.',
      coverImage: GENERATED_IMAGES.vintageFilm,
      theme: 'Vintage',
      visibility: 'public',
      canvasBg: '#F3EFEA',
      elementCount: 4,
      createdAt: '2026-12-04T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_vintage_film', 1, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.vintageFilm,
        caption: 'Kodak Portra 400 · Amalfi',
        x: 80,
        y: 120,
        width: 300,
        height: 400,
        rotation: -2,
        zIndex: 2,
      }),
      makeEl('curated_vintage_film', 2, {
        type: 'image',
        imageUrl: ART_PLATES.photographyContactSheet,
        caption: 'Analog proof sheet',
        x: 415,
        y: 140,
        width: 260,
        height: 325,
        rotation: 1.5,
        zIndex: 3,
      }),
      makeEl('curated_vintage_film', 3, {
        type: 'note',
        text: 'Shoot at golden hour, overexpose 1 stop for creamy coastal highlights.',
        x: 415,
        y: 495,
        width: 260,
        height: 120,
        rotation: 0,
        zIndex: 4,
        bgColor: '#E9E1D6',
        color: '#242321',
      }),
      makeEl('curated_vintage_film', 4, {
        type: 'heading',
        text: '35mm Daylight',
        x: 80,
        y: 48,
        width: 340,
        height: 64,
        rotation: 0,
        zIndex: 5,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 40,
      }),
    ],
  },
  {
    board: {
      id: 'curated_minimalist_architecture',
      userId: 'moodly-editorial',
      title: 'Minimalist Architecture',
      description: 'Monolithic travertine, reflection pools, stark arches, and clean shadows.',
      coverImage: GENERATED_IMAGES.minimalistArch,
      theme: 'Architecture',
      visibility: 'public',
      canvasBg: '#F6F4EF',
      elementCount: 4,
      createdAt: '2026-12-05T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_minimalist_architecture', 1, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.minimalistArch,
        caption: 'Travertine pavilion',
        x: 70,
        y: 130,
        width: 400,
        height: 300,
        rotation: 0,
        zIndex: 2,
      }),
      makeEl('curated_minimalist_architecture', 2, {
        type: 'image',
        imageUrl: ART_PLATES.bauhausArch,
        caption: 'Archway Study IV',
        x: 500,
        y: 130,
        width: 240,
        height: 300,
        rotation: 0,
        zIndex: 3,
      }),
      makeEl('curated_minimalist_architecture', 3, {
        type: 'swatch',
        x: 70,
        y: 460,
        width: 320,
        height: 88,
        rotation: 0,
        zIndex: 4,
        swatchColors: ['#FAF9F6', '#EAE3D8', '#CFC3B2', '#9C8F7E', '#242321'],
      }),
      makeEl('curated_minimalist_architecture', 4, {
        type: 'heading',
        text: 'Stone, Water & Light',
        x: 70,
        y: 50,
        width: 440,
        height: 64,
        rotation: 0,
        zIndex: 5,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 40,
      }),
    ],
  },
  {
    board: {
      id: 'curated_summer_europe',
      userId: 'moodly-editorial',
      title: 'Summer in Europe',
      description: 'Linen breezes over Lake Como, ceramic bowls, and late-August postcards.',
      coverImage: ART_PLATES.travelPostcard,
      theme: 'Travel',
      visibility: 'public',
      canvasBg: '#FAF9F6',
      elementCount: 4,
      createdAt: '2026-12-06T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_summer_europe', 1, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.vintageFilm,
        caption: 'Mediterranean veranda',
        x: 70,
        y: 130,
        width: 290,
        height: 385,
        rotation: -1,
        zIndex: 2,
      }),
      makeEl('curated_summer_europe', 2, {
        type: 'image',
        imageUrl: ART_PLATES.travelPostcard,
        caption: 'Como postcard',
        x: 400,
        y: 150,
        width: 340,
        height: 255,
        rotation: 1.5,
        zIndex: 3,
      }),
      makeEl('curated_summer_europe', 3, {
        type: 'swatch',
        x: 400,
        y: 440,
        width: 300,
        height: 88,
        rotation: 0,
        zIndex: 4,
        swatchColors: ['#F7F1E5', '#9BC5CF', '#4D8E9B', '#E3D7C3', '#8C7A65'],
      }),
      makeEl('curated_summer_europe', 4, {
        type: 'heading',
        text: 'Summer in Europe',
        x: 70,
        y: 48,
        width: 400,
        height: 64,
        rotation: 0,
        zIndex: 5,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 42,
      }),
    ],
  },
  {
    board: {
      id: 'curated_coquette_inspiration',
      userId: 'moodly-editorial',
      title: 'Coquette Inspiration',
      description: 'Delicate ribbons, heirloom mirrors, ballet pinks, and poetic prose.',
      coverImage: ART_PLATES.softPinkSilk,
      theme: 'Coquette',
      visibility: 'public',
      canvasBg: '#F9F3F2',
      elementCount: 4,
      createdAt: '2026-12-07T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_coquette_inspiration', 1, {
        type: 'image',
        imageUrl: ART_PLATES.softPinkSilk,
        caption: 'Organza study',
        x: 80,
        y: 130,
        width: 260,
        height: 325,
        rotation: -1.5,
        zIndex: 2,
      }),
      makeEl('curated_coquette_inspiration', 2, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.coquetteRoom,
        caption: 'Antique lace & brass',
        x: 380,
        y: 130,
        width: 280,
        height: 375,
        rotation: 1,
        zIndex: 3,
      }),
      makeEl('curated_coquette_inspiration', 3, {
        type: 'note',
        text: 'Silk bows, porcelain tea sets, handwritten love letters on cotton stationery.',
        x: 80,
        y: 480,
        width: 260,
        height: 120,
        rotation: 0,
        zIndex: 4,
        bgColor: '#EAD8D5',
        color: '#242321',
      }),
      makeEl('curated_coquette_inspiration', 4, {
        type: 'heading',
        text: 'Coquette Archive',
        x: 80,
        y: 50,
        width: 380,
        height: 64,
        rotation: 0,
        zIndex: 5,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 42,
      }),
    ],
  },
  {
    board: {
      id: 'curated_digital_identity',
      userId: 'moodly-editorial',
      title: 'Digital Creative Identity',
      description: 'Brand typography, bespoke monographs, tailored lookbooks, and grid rhythm.',
      coverImage: GENERATED_IMAGES.fashionEditorial,
      theme: 'Typography',
      visibility: 'public',
      canvasBg: '#FAF9F6',
      elementCount: 4,
      createdAt: '2026-12-08T10:00:00Z',
      updatedAt: '2026-12-10T09:00:00Z',
      isCuratedTemplate: true,
      authorName: 'MOODLY Curated',
    },
    elements: [
      makeEl('curated_digital_identity', 1, {
        type: 'image',
        imageUrl: GENERATED_IMAGES.fashionEditorial,
        caption: 'Editorial direction',
        x: 80,
        y: 140,
        width: 280,
        height: 375,
        rotation: 0,
        zIndex: 2,
      }),
      makeEl('curated_digital_identity', 2, {
        type: 'image',
        imageUrl: ART_PLATES.typographicMonograph,
        caption: 'Monograph cover',
        x: 395,
        y: 140,
        width: 270,
        height: 360,
        rotation: 1,
        zIndex: 3,
      }),
      makeEl('curated_digital_identity', 3, {
        type: 'image',
        imageUrl: ART_PLATES.digitalIdentityGrid,
        caption: 'Grid structure',
        x: 695,
        y: 170,
        width: 240,
        height: 300,
        rotation: -1,
        zIndex: 4,
      }),
      makeEl('curated_digital_identity', 4, {
        type: 'heading',
        text: 'Personal Brand Direction',
        x: 80,
        y: 52,
        width: 480,
        height: 64,
        rotation: 0,
        zIndex: 5,
        color: '#242321',
        fontFamily: 'Cormorant Garamond',
        fontSize: 40,
      }),
    ],
  },
];

export const PALETTE_STYLE_PRESETS: Array<{
  id: string;
  name: string;
  style: PaletteStyle;
  colors: string[];
}> = [
  { id: 'preset-pastel', name: 'Rosewater & Cream', style: 'Pastel', colors: ['#FAF9F6', '#F4E3E1', '#EAD8D5', '#C5A6A0', '#85817B'] },
  { id: 'preset-neutral', name: 'Travertine Atelier', style: 'Neutral', colors: ['#FAF9F6', '#EFECE6', '#E9E1D6', '#A69D91', '#242321'] },
  { id: 'preset-earthy', name: 'Olive & Terracotta', style: 'Earthy', colors: ['#F2ECE1', '#C8BA9F', '#8E9E82', '#9D6B53', '#3D352B'] },
  { id: 'preset-vintage', name: 'Amalfi 35mm', style: 'Vintage', colors: ['#F7F1E5', '#E3D7C3', '#9BB3BF', '#B87A61', '#3E362E'] },
  { id: 'preset-monochrome', name: 'Gallery Charcoal', style: 'Monochrome', colors: ['#FFFFFF', '#E6E3DD', '#A59F97', '#4D4A46', '#141312'] },
  { id: 'preset-warm', name: 'Golden Hour Cashmere', style: 'Warm', colors: ['#FAF4EB', '#EED8BA', '#D7A86E', '#A86F4C', '#3A261B'] },
  { id: 'preset-cool', name: 'Mist & Slate', style: 'Cool', colors: ['#F4F6F8', '#DCE3E8', '#9BB3C9', '#5A6D7E', '#1F2933'] },
  { id: 'preset-bold', name: 'Burgundy & Forest', style: 'Bold', colors: ['#FAF9F6', '#E9E1D6', '#7D3539', '#1F2922', '#141312'] },
];
