// ============================================
// LEVELS — Zone data, platforms, enemy spawns
// ============================================

export const WORLD_WIDTH = 4200;
export let GROUND_Y = 420; // default; updated dynamically

/** Call when canvas resizes */
export function updateGroundY(canvasH) {
  GROUND_Y = canvasH - 60;
}

export const ZONE_NAMES = [
  'ZONE 1 — CURSED FOREST',
  'ZONE 2 — SHADOW CITADEL',
  'ZONE 3 — INFERNAL DEPTHS',
];

export const ZONE_THEMES = [
  {
    sky1: '#0d1b2a', sky2: '#1b2838', sky3: '#2d4a3e',
    ground: '#2d5a27', groundTop: '#4a8a3f', groundDeep: '#1a3a12',
    platformFill: '#5a3a1a', platformTop: '#7a5a3a', platformEdge: '#3d2510',
    treeColor: '#1a3a1a', treeCrown: '#2a5a2a',
    fogColor: 'rgba(40,80,60,0.06)',
    accent: '#4a8a3f',
  },
  {
    sky1: '#0a0a2e', sky2: '#1a1a3e', sky3: '#2a1a4e',
    ground: '#3a3a5a', groundTop: '#5a5a7a', groundDeep: '#22223a',
    platformFill: '#4a2a6a', platformTop: '#6a4a8a', platformEdge: '#301850',
    treeColor: '#3a2a6a', treeCrown: '#5a4a9a',
    fogColor: 'rgba(60,40,100,0.06)',
    accent: '#6a4a8a',
  },
  {
    sky1: '#1a0500', sky2: '#300a00', sky3: '#401500',
    ground: '#4a2a1a', groundTop: '#6a4a3a', groundDeep: '#2a1208',
    platformFill: '#5a2a2a', platformTop: '#7a4a4a', platformEdge: '#3a1515',
    treeColor: '#3a1a1a', treeCrown: '#5a2a2a',
    fogColor: 'rgba(100,40,20,0.06)',
    accent: '#8a3a2a',
  },
];

// Platform configs per zone — Y values are OFFSETS above ground (pixels up from GROUND_Y)
const PLATFORM_SETS = [
  // Zone 1 — Cursed Forest
  [
    {x:300,y:80,w:120},{x:520,y:130,w:100},{x:720,y:170,w:80},
    {x:920,y:120,w:140},{x:1120,y:160,w:100},{x:1320,y:110,w:120},
    {x:1520,y:150,w:90},{x:1720,y:100,w:100},{x:1920,y:140,w:90},
    {x:2120,y:180,w:120},{x:2320,y:120,w:80},{x:2520,y:160,w:110},
    {x:2720,y:110,w:100},{x:2920,y:150,w:80},
    {x:3120,y:190,w:120},{x:3320,y:140,w:90},{x:3520,y:170,w:100},
    {x:3720,y:120,w:130},
  ],
  // Zone 2 — Shadow Citadel
  [
    {x:250,y:70,w:100},{x:460,y:120,w:80},{x:660,y:170,w:100},
    {x:860,y:110,w:120},{x:1060,y:160,w:90},{x:1260,y:120,w:100},
    {x:1460,y:170,w:80},{x:1660,y:120,w:110},{x:1860,y:160,w:90},
    {x:2060,y:200,w:120},{x:2260,y:140,w:80},{x:2460,y:180,w:100},
    {x:2660,y:130,w:110},{x:2860,y:170,w:90},
    {x:3060,y:210,w:120},{x:3260,y:150,w:100},{x:3460,y:190,w:90},
    {x:3660,y:140,w:130},
  ],
  // Zone 3 — Infernal Depths
  [
    {x:280,y:90,w:110},{x:490,y:140,w:90},{x:690,y:180,w:100},
    {x:890,y:130,w:130},{x:1090,y:170,w:80},{x:1290,y:130,w:110},
    {x:1490,y:180,w:80},{x:1690,y:130,w:100},{x:1890,y:170,w:90},
    {x:2090,y:210,w:130},{x:2290,y:150,w:80},{x:2490,y:190,w:110},
    {x:2690,y:140,w:100},{x:2890,y:180,w:80},
    {x:3090,y:220,w:130},{x:3290,y:160,w:90},{x:3490,y:200,w:100},
    {x:3690,y:150,w:140},
  ],
];

// Enemy types per zone
const ENEMY_TYPES_PER_ZONE = [
  ['skeleton', 'goblin', 'wraith'],
  ['knight', 'archer', 'mage'],
  ['demon', 'hellknight', 'phoenix'],
];

// Enemy spawn positions (x coords)
const ENEMY_POSITIONS = [380, 620, 880, 1140, 1420, 1740, 2020, 2260, 2540, 2820, 3040, 3300];

// Item spawn positions (x coords)
const ITEM_POSITIONS = [400, 800, 1200, 1600, 2000, 2400, 2800, 3200];

/**
 * Build level data for a given zone index.
 * Returns { platforms, enemySpawns, itemSpawns, portalX }
 */
export function buildLevelData(zoneIndex) {
  const zi = zoneIndex % 3;
  const platforms = [
    // Ground
    { x: 0, y: GROUND_Y, w: WORLD_WIDTH, h: 60 },
    // Zone platforms — convert Y offset to absolute position
    ...PLATFORM_SETS[zi].map(p => ({ ...p, y: GROUND_Y - p.y, h: 14 })),
  ];

  const types = ENEMY_TYPES_PER_ZONE[zi];
  const enemySpawns = ENEMY_POSITIONS.map((px, i) => ({
    x: px,
    y: GROUND_Y - 42,
    type: types[i % types.length],
  }));

  const itemSpawns = ITEM_POSITIONS
    .filter(() => Math.random() < 0.6)
    .map(px => ({
      x: px,
      y: GROUND_Y - 18,
      type: Math.random() < 0.45 ? 'hp' : Math.random() < 0.5 ? 'mp' : 'xp',
    }));

  return {
    platforms,
    enemySpawns,
    itemSpawns,
    portalX: WORLD_WIDTH - 100,
  };
}
