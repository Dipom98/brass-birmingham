export type Era = 'CANAL' | 'RAIL';

export type IndustryType =
  | 'COAL_MINE'
  | 'IRON_WORKS'
  | 'COTTON_MILL'
  | 'POTTERY'
  | 'BREWERY'
  | 'MANUFACTURED_GOODS';

export type PlayerColor = 'RED' | 'PURPLE' | 'YELLOW' | 'TEAL';

export type PlayerId = 'p1' | 'p2' | 'p3' | 'p4';

export interface IndustryTile {
  id: string;
  type: IndustryType;
  level: number;
  costMoney: number;
  costIron: number;
  costCoal: number;
  incomeBonus: number;
  vp: number;
  linkPoints: number;
  initialResources: number; // coal cubes, iron cubes, or beer barrels
  beerToSell: number; // For consumer goods: barrels of beer consumed to flip
  eraAllowed: 'CANAL_ONLY' | 'RAIL_ONLY' | 'BOTH';
  canDevelop: boolean;
}

export interface PlacedTile {
  id: string;
  ownerId: PlayerId;
  type: IndustryType;
  level: number;
  resources: number; // Available unconsumed coal/iron/beer cubes
  flipped: boolean;
  vp: number;
  linkPoints: number;
}

export interface LocationSlot {
  id: string;
  locationId: string;
  allowedTypes: IndustryType[];
  tile?: PlacedTile;
}

export interface MapLocation {
  id: string;
  name: string;
  x: number; // percentage in SVG viewBox 0..1000
  y: number; // percentage in SVG viewBox 0..800
  slots: LocationSlot[];
  isMerchant?: boolean;
  merchantBonusBeer?: number;
  merchantDemands?: IndustryType[];
  merchantBonusIncome?: number;
  merchantBonusVP?: number;
  merchantBonusMoney?: number;
  hasMerchantBeer?: boolean;
}

export interface MapConnection {
  id: string;
  from: string;
  to: string;
  allowedEra: 'CANAL_ONLY' | 'RAIL_ONLY' | 'BOTH';
  ownerId?: PlayerId;
  builtEra?: Era;
}

export type CardType = 'LOCATION' | 'INDUSTRY' | 'WILD_LOCATION' | 'WILD_INDUSTRY';

export interface Card {
  id: string;
  type: CardType;
  targetLocationId?: string;
  targetIndustryType?: IndustryType;
  name: string;
}

export interface PlayerState {
  id: PlayerId;
  name: string;
  color: PlayerColor;
  isBot: boolean;
  money: number;
  spentThisRound: number;
  incomeLevel: number; // track value: -10 to +30
  victoryPoints: number;
  hand: Card[];
  mats: Record<IndustryType, IndustryTile[]>; // tiles ready to build on mat (sorted by level asc)
}

export interface GameMarket {
  coal: number; // current supply count in market track
  iron: number; // current supply count in market track
}

export type ActionType =
  | 'BUILD'
  | 'NETWORK'
  | 'DEVELOP'
  | 'SELL'
  | 'LOAN'
  | 'SCOUT';

export interface GameLogEntry {
  id: string;
  timestamp: number;
  playerId: PlayerId;
  message: string;
  type: 'ACTION' | 'ERA' | 'INCOME' | 'MARKET' | 'BOT';
}

export interface GameState {
  gameMode: 'HOTSEAT' | 'SOLO';
  era: Era;
  round: number;
  turnOrder: PlayerId[];
  activePlayerIndex: number;
  actionsRemaining: number;
  players: Record<PlayerId, PlayerState>;
  locations: Record<string, MapLocation>;
  connections: MapConnection[];
  market: GameMarket;
  deck: Card[];
  discardPile: Card[];
  log: GameLogEntry[];
  phase: 'PLAYING' | 'END_OF_ERA' | 'GAME_OVER';
  winner?: PlayerId;
  scores?: Record<PlayerId, { linkVP: number; tileVP: number; moneyVP: number; totalVP: number }>;
}
