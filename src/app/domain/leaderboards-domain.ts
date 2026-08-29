export enum Leaderboard {
  MAP1_REGULAR = '2790672',
  MAP1_SKIPLESS = '3360788',
  MAP1_ICE = '5242211',
  MAP1_INVISIBLE = '3856270',
  MAP1_NAS = '8015946',
  MAP1_PUZZLE = '15785677',
  MAP1_UD = '10155419',
  MAP1_RUBBERBAND = '3477751',

  MAP1_MICRO_NOBOOST = '15885501',
  MAP1_MICRO_REGULAR = '15885496',

  MAP2_REGULAR = '4159383',
  MAP2_DJ = '4159385',
  MAP2_720 = '4159387',
  MAP2_PUZZLE = '4759659',
  MAP2_UD = '5371204',

  MAP3_REGULAR = '5694790',
  MAP3_DJ = '5694791',
  MAP3_PUZZLE = '5694795',
  MAP3_UD = '9392497',

  DRAKULAS_CASTLE = '9147460',
  RIBBON_CHALLENG = '20506762',

  LOOT_SOLO = '3801998',
  LOOT_COOP = '3801999',
  LOOT_SPEEDRUN = '5607930',

  SKATE = '3814334',

  MASTERY = '5001423',
  LEGEND_NUMBER = '7473423',
  LEGEND_TIME = '10391220',
}

export interface LeaderboardEntry {
  rank: number;
  score: number;
}

export interface UserRankings {
  id: string;
  name: string;
  leaderboards: Record<Leaderboard, LeaderboardEntry>;
}

export const leaderboardConfig: Record<Leaderboard, any> = {
  [Leaderboard.MAP1_REGULAR]: {
    name: 'Map 1: Regular',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_SKIPLESS]: {
    name: 'Map 1: Skipless',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_ICE]: {
    name: 'Map 1: Ice',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_INVISIBLE]: {
    name: 'Map 1: Invisible',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_NAS]: {
    name: 'Map 1: NAS',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_PUZZLE]: {
    name: 'Map 1: Puzzle',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_UD]: {
    name: 'Map 1: UD',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_RUBBERBAND]: {
    name: 'Map 1: Rubberband',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.MAP1_MICRO_NOBOOST]: {
    name: 'Map 1 Micro: No Boost',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP1_MICRO_REGULAR]: {
    name: 'Map 1 Micro: Regular',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.MAP2_REGULAR]: {
    name: 'Map 2: Regular',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP2_DJ]: {
    name: 'Map 2: Double Jump',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP2_720]: {
    name: 'Map 2: 720',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP2_PUZZLE]: {
    name: 'Map 2: Puzzle',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP2_UD]: {
    name: 'Map 2: Upside Down',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.MAP3_REGULAR]: {
    name: 'Map 3: Regular',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP3_DJ]: {
    name: 'Map 3: Double Jump',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP3_PUZZLE]: {
    name: 'Map 3: Puzzle',
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.MAP3_UD]: {
    name: 'Map 3: Upside Down',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.DRAKULAS_CASTLE]: {
    name: "Drakula's Castle",
    isTime: true,
    lowerIsBetter: true,
  },
  [Leaderboard.RIBBON_CHALLENG]: {
    name: 'Ribbon Challenge',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.LOOT_SOLO]: {
    name: 'Loot Solo',
    isTime: false,
    lowerIsBetter: false,
  },
  [Leaderboard.LOOT_COOP]: {
    name: 'Loot Coop',
    isTime: false,
    lowerIsBetter: false,
  },
  [Leaderboard.LOOT_SPEEDRUN]: {
    name: 'Loot Speedrun',
    isTime: true,
    lowerIsBetter: true,
  },

  [Leaderboard.SKATE]: {
    name: 'Skate',
    isTime: false,
    lowerIsBetter: false,
  },

  [Leaderboard.MASTERY]: {
    name: 'Mastery',
    isTime: false,
    lowerIsBetter: false,
  },
  [Leaderboard.LEGEND_NUMBER]: {
    name: 'Legend Number',
    isTime: false,
    lowerIsBetter: true,
  },
  [Leaderboard.LEGEND_TIME]: {
    name: 'Legend Time',
    isTime: true,
    lowerIsBetter: true,
  },
};
