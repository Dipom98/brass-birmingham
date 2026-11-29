import { Card, IndustryType, MapConnection, MapLocation } from '../types/game';

export const INITIAL_LOCATIONS: Record<string, MapLocation> = {
  // Towns
  birmingham: {
    id: 'birmingham',
    name: 'Birmingham',
    x: 520,
    y: 530,
    slots: [
      { id: 'birm_1', locationId: 'birmingham', allowedTypes: ['COTTON_MILL', 'MANUFACTURED_GOODS'] },
      { id: 'birm_2', locationId: 'birmingham', allowedTypes: ['MANUFACTURED_GOODS', 'POTTERY'] },
      { id: 'birm_3', locationId: 'birmingham', allowedTypes: ['IRON_WORKS'] },
      { id: 'birm_4', locationId: 'birmingham', allowedTypes: ['BREWERY'] }
    ]
  },
  coventry: {
    id: 'coventry',
    name: 'Coventry',
    x: 750,
    y: 590,
    slots: [
      { id: 'cov_1', locationId: 'coventry', allowedTypes: ['POTTERY'] },
      { id: 'cov_2', locationId: 'coventry', allowedTypes: ['MANUFACTURED_GOODS'] },
      { id: 'cov_3', locationId: 'coventry', allowedTypes: ['COAL_MINE'] }
    ]
  },
  nuneaton: {
    id: 'nuneaton',
    name: 'Nuneaton',
    x: 720,
    y: 470,
    slots: [
      { id: 'nun_1', locationId: 'nuneaton', allowedTypes: ['COAL_MINE'] },
      { id: 'nun_2', locationId: 'nuneaton', allowedTypes: ['COTTON_MILL'] },
      { id: 'nun_3', locationId: 'nuneaton', allowedTypes: ['BREWERY'] }
    ]
  },
  tamworth: {
    id: 'tamworth',
    name: 'Tamworth',
    x: 640,
    y: 400,
    slots: [
      { id: 'tam_1', locationId: 'tamworth', allowedTypes: ['COAL_MINE'] },
      { id: 'tam_2', locationId: 'tamworth', allowedTypes: ['COTTON_MILL'] }
    ]
  },
  burton: {
    id: 'burton',
    name: 'Burton-on-Trent',
    x: 660,
    y: 270,
    slots: [
      { id: 'bur_1', locationId: 'burton', allowedTypes: ['BREWERY'] },
      { id: 'bur_2', locationId: 'burton', allowedTypes: ['BREWERY'] },
      { id: 'bur_3', locationId: 'burton', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  derby: {
    id: 'derby',
    name: 'Derby',
    x: 760,
    y: 200,
    slots: [
      { id: 'der_1', locationId: 'derby', allowedTypes: ['COTTON_MILL'] },
      { id: 'der_2', locationId: 'derby', allowedTypes: ['BREWERY'] },
      { id: 'der_3', locationId: 'derby', allowedTypes: ['IRON_WORKS'] }
    ]
  },
  belper: {
    id: 'belper',
    name: 'Belper',
    x: 680,
    y: 110,
    slots: [
      { id: 'bel_1', locationId: 'belper', allowedTypes: ['COTTON_MILL'] },
      { id: 'bel_2', locationId: 'belper', allowedTypes: ['COAL_MINE'] },
      { id: 'bel_3', locationId: 'belper', allowedTypes: ['POTTERY'] }
    ]
  },
  walsall: {
    id: 'walsall',
    name: 'Walsall',
    x: 480,
    y: 420,
    slots: [
      { id: 'wal_1', locationId: 'walsall', allowedTypes: ['MANUFACTURED_GOODS'] },
      { id: 'wal_2', locationId: 'walsall', allowedTypes: ['IRON_WORKS'] },
      { id: 'wal_3', locationId: 'walsall', allowedTypes: ['BREWERY'] }
    ]
  },
  cannock: {
    id: 'cannock',
    name: 'Cannock',
    x: 460,
    y: 310,
    slots: [
      { id: 'can_1', locationId: 'cannock', allowedTypes: ['COAL_MINE'] },
      { id: 'can_2', locationId: 'cannock', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  stafford: {
    id: 'stafford',
    name: 'Stafford',
    x: 420,
    y: 220,
    slots: [
      { id: 'stf_1', locationId: 'stafford', allowedTypes: ['BREWERY'] },
      { id: 'stf_2', locationId: 'stafford', allowedTypes: ['POTTERY'] },
      { id: 'stf_3', locationId: 'stafford', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  stone: {
    id: 'stone',
    name: 'Stone',
    x: 400,
    y: 140,
    slots: [
      { id: 'stn_1', locationId: 'stone', allowedTypes: ['COTTON_MILL'] },
      { id: 'stn_2', locationId: 'stone', allowedTypes: ['BREWERY'] },
      { id: 'stn_3', locationId: 'stone', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  stoke: {
    id: 'stoke',
    name: 'Stoke-on-Trent',
    x: 360,
    y: 60,
    slots: [
      { id: 'stk_1', locationId: 'stoke', allowedTypes: ['POTTERY'] },
      { id: 'stk_2', locationId: 'stoke', allowedTypes: ['POTTERY'] },
      { id: 'stk_3', locationId: 'stoke', allowedTypes: ['IRON_WORKS'] },
      { id: 'stk_4', locationId: 'stoke', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  leek: {
    id: 'leek',
    name: 'Leek',
    x: 500,
    y: 50,
    slots: [
      { id: 'lek_1', locationId: 'leek', allowedTypes: ['COTTON_MILL'] },
      { id: 'lek_2', locationId: 'leek', allowedTypes: ['COAL_MINE'] },
      { id: 'lek_3', locationId: 'leek', allowedTypes: ['MANUFACTURED_GOODS'] }
    ]
  },
  wolverhampton: {
    id: 'wolverhampton',
    name: 'Wolverhampton',
    x: 350,
    y: 430,
    slots: [
      { id: 'wlv_1', locationId: 'wolverhampton', allowedTypes: ['MANUFACTURED_GOODS'] },
      { id: 'wlv_2', locationId: 'wolverhampton', allowedTypes: ['COAL_MINE'] },
      { id: 'wlv_3', locationId: 'wolverhampton', allowedTypes: ['IRON_WORKS'] }
    ]
  },
  coalbrookdale: {
    id: 'coalbrookdale',
    name: 'Coalbrookdale',
    x: 170,
    y: 430,
    slots: [
      { id: 'cbd_1', locationId: 'coalbrookdale', allowedTypes: ['IRON_WORKS'] },
      { id: 'cbd_2', locationId: 'coalbrookdale', allowedTypes: ['IRON_WORKS'] },
      { id: 'cbd_3', locationId: 'coalbrookdale', allowedTypes: ['BREWERY'] }
    ]
  },
  dudley: {
    id: 'dudley',
    name: 'Dudley',
    x: 380,
    y: 530,
    slots: [
      { id: 'dud_1', locationId: 'dudley', allowedTypes: ['COAL_MINE'] },
      { id: 'dud_2', locationId: 'dudley', allowedTypes: ['IRON_WORKS'] }
    ]
  },
  kidderminster: {
    id: 'kidderminster',
    name: 'Kidderminster',
    x: 270,
    y: 620,
    slots: [
      { id: 'kid_1', locationId: 'kidderminster', allowedTypes: ['COTTON_MILL'] },
      { id: 'kid_2', locationId: 'kidderminster', allowedTypes: ['COAL_MINE'] }
    ]
  },
  worcester: {
    id: 'worcester',
    name: 'Worcester',
    x: 290,
    y: 720,
    slots: [
      { id: 'wor_1', locationId: 'worcester', allowedTypes: ['COTTON_MILL'] },
      { id: 'wor_2', locationId: 'worcester', allowedTypes: ['MANUFACTURED_GOODS'] },
      { id: 'wor_3', locationId: 'worcester', allowedTypes: ['BREWERY'] }
    ]
  },
  redditch: {
    id: 'redditch',
    name: 'Redditch',
    x: 490,
    y: 670,
    slots: [
      { id: 'red_1', locationId: 'redditch', allowedTypes: ['MANUFACTURED_GOODS'] },
      { id: 'red_2', locationId: 'redditch', allowedTypes: ['IRON_WORKS'] }
    ]
  },

  // Merchants (Border locations)
  gloucester: {
    id: 'gloucester',
    name: 'Gloucester',
    x: 130,
    y: 740,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusMoney: 4,
    merchantDemands: ['COTTON_MILL', 'MANUFACTURED_GOODS']
  },
  oxford: {
    id: 'oxford',
    name: 'Oxford',
    x: 770,
    y: 730,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusVP: 2,
    merchantDemands: ['COTTON_MILL', 'POTTERY']
  },
  london: {
    id: 'london',
    name: 'London',
    x: 900,
    y: 610,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusMoney: 5,
    merchantDemands: ['COTTON_MILL', 'POTTERY', 'MANUFACTURED_GOODS']
  },
  shrewsbury: {
    id: 'shrewsbury',
    name: 'Shrewsbury',
    x: 80,
    y: 330,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusIncome: 1,
    merchantDemands: ['MANUFACTURED_GOODS', 'COTTON_MILL']
  },
  warrington: {
    id: 'warrington',
    name: 'Warrington',
    x: 210,
    y: 30,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusMoney: 3,
    merchantDemands: ['POTTERY', 'MANUFACTURED_GOODS']
  },
  nottingham: {
    id: 'nottingham',
    name: 'Nottingham',
    x: 880,
    y: 220,
    slots: [],
    isMerchant: true,
    merchantBonusBeer: 1,
    hasMerchantBeer: true,
    merchantBonusIncome: 2,
    merchantDemands: ['COTTON_MILL', 'MANUFACTURED_GOODS']
  }
};

export const INITIAL_CONNECTIONS: MapConnection[] = [
  // Canal & Rail Links
  { id: 'c_birm_walsall', from: 'birmingham', to: 'walsall', allowedEra: 'BOTH' },
  { id: 'c_birm_dudley', from: 'birmingham', to: 'dudley', allowedEra: 'BOTH' },
  { id: 'c_birm_tamworth', from: 'birmingham', to: 'tamworth', allowedEra: 'BOTH' },
  { id: 'c_birm_coventry', from: 'birmingham', to: 'coventry', allowedEra: 'BOTH' },
  { id: 'c_birm_redditch', from: 'birmingham', to: 'redditch', allowedEra: 'BOTH' },
  { id: 'c_birm_wolverhampton', from: 'birmingham', to: 'wolverhampton', allowedEra: 'BOTH' },

  { id: 'c_wlv_dudley', from: 'wolverhampton', to: 'dudley', allowedEra: 'BOTH' },
  { id: 'c_wlv_walsall', from: 'wolverhampton', to: 'walsall', allowedEra: 'BOTH' },
  { id: 'c_wlv_cannock', from: 'wolverhampton', to: 'cannock', allowedEra: 'BOTH' },
  { id: 'c_wlv_coalbrookdale', from: 'wolverhampton', to: 'coalbrookdale', allowedEra: 'BOTH' },

  { id: 'c_dud_kidderminster', from: 'dudley', to: 'kidderminster', allowedEra: 'BOTH' },
  { id: 'c_kid_worcester', from: 'kidderminster', to: 'worcester', allowedEra: 'BOTH' },
  { id: 'c_kid_coalbrookdale', from: 'kidderminster', to: 'coalbrookdale', allowedEra: 'BOTH' },
  { id: 'c_wor_gloucester', from: 'worcester', to: 'gloucester', allowedEra: 'BOTH' },
  { id: 'c_wor_redditch', from: 'worcester', to: 'redditch', allowedEra: 'BOTH' },

  { id: 'c_red_oxford', from: 'redditch', to: 'oxford', allowedEra: 'BOTH' },
  { id: 'c_cov_oxford', from: 'coventry', to: 'oxford', allowedEra: 'BOTH' },
  { id: 'c_cov_london', from: 'coventry', to: 'london', allowedEra: 'BOTH' },
  { id: 'c_cov_nuneaton', from: 'coventry', to: 'nuneaton', allowedEra: 'BOTH' },

  { id: 'c_nun_tamworth', from: 'nuneaton', to: 'tamworth', allowedEra: 'BOTH' },
  { id: 'c_tam_burton', from: 'tamworth', to: 'burton', allowedEra: 'BOTH' },
  { id: 'c_wal_cannock', from: 'walsall', to: 'cannock', allowedEra: 'BOTH' },
  { id: 'c_can_stafford', from: 'cannock', to: 'stafford', allowedEra: 'BOTH' },
  { id: 'c_stf_stone', from: 'stafford', to: 'stone', allowedEra: 'BOTH' },
  { id: 'c_stn_stoke', from: 'stone', to: 'stoke', allowedEra: 'BOTH' },
  { id: 'c_stn_burton', from: 'stone', to: 'burton', allowedEra: 'BOTH' },
  { id: 'c_stk_warrington', from: 'stoke', to: 'warrington', allowedEra: 'BOTH' },
  { id: 'c_stk_leek', from: 'stoke', to: 'leek', allowedEra: 'BOTH' },
  { id: 'c_lek_belper', from: 'leek', to: 'belper', allowedEra: 'BOTH' },

  { id: 'c_bur_derby', from: 'burton', to: 'derby', allowedEra: 'BOTH' },
  { id: 'c_der_belper', from: 'derby', to: 'belper', allowedEra: 'BOTH' },
  { id: 'c_der_nottingham', from: 'derby', to: 'nottingham', allowedEra: 'BOTH' },

  { id: 'c_cbd_shrewsbury', from: 'coalbrookdale', to: 'shrewsbury', allowedEra: 'BOTH' },

  // Rail-only specific connections (expanding network in Rail Era)
  { id: 'r_wlv_stafford', from: 'wolverhampton', to: 'stafford', allowedEra: 'RAIL_ONLY' },
  { id: 'r_birm_derby', from: 'birmingham', to: 'derby', allowedEra: 'RAIL_ONLY' },
  { id: 'r_stafford_derby', from: 'stafford', to: 'derby', allowedEra: 'RAIL_ONLY' }
];

export const generateDeck = (): Card[] => {
  const cards: Card[] = [];
  let cardId = 1;

  // Location Cards (locations except merchants)
  const townIds = Object.keys(INITIAL_LOCATIONS).filter(
    (id) => !INITIAL_LOCATIONS[id].isMerchant
  );

  townIds.forEach((locId) => {
    const locName = INITIAL_LOCATIONS[locId].name;
    // 2 cards for each location
    for (let i = 0; i < 2; i++) {
      cards.push({
        id: `card_${cardId++}`,
        type: 'LOCATION',
        targetLocationId: locId,
        name: locName
      });
    }
  });

  // Industry Cards
  const industries: { type: IndustryType; name: string; count: number }[] = [
    { type: 'COAL_MINE', name: 'Coal Mine', count: 4 },
    { type: 'IRON_WORKS', name: 'Iron Works', count: 4 },
    { type: 'COTTON_MILL', name: 'Cotton Mill', count: 5 },
    { type: 'POTTERY', name: 'Pottery', count: 3 },
    { type: 'BREWERY', name: 'Brewery', count: 5 },
    { type: 'MANUFACTURED_GOODS', name: 'Manufactured Goods', count: 6 }
  ];

  industries.forEach(({ type, name, count }) => {
    for (let i = 0; i < count; i++) {
      cards.push({
        id: `card_${cardId++}`,
        type: 'INDUSTRY',
        targetIndustryType: type,
        name
      });
    }
  });

  // Wild Cards
  cards.push({
    id: `card_${cardId++}`,
    type: 'WILD_LOCATION',
    name: 'Wild Location'
  });
  cards.push({
    id: `card_${cardId++}`,
    type: 'WILD_INDUSTRY',
    name: 'Wild Industry'
  });

  // Shuffle deck using Fisher-Yates
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  return cards;
};
