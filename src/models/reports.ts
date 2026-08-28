export interface PlayerIdentity {
  jersey: string;
  name: string;
  grade?: string;
}

export interface PlayerStatistics extends PlayerIdentity {
  rushingAttempts: number;
  rushingYardsGained: number;
  rushingYardsLost: number;
  rushingNetYards: number;
  rushingAverage: number | null;
  rushingLong: number | null;
  rushingTouchdowns: number;
  rushingTwoPointConversions: number;
  fumbles: number;
  fumblesLost: number;
  passCompletions: number;
  passAttempts: number;
  passInterceptions: number;
  passingYards: number;
  completionPercentage: number | null;
  passingLong: number | null;
  passingTouchdowns: number;
  receivingTargets: number;
  receptions: number;
  receivingYards: number;
  receivingLong: number | null;
  receivingTouchdowns: number;
  soloTackles: number;
  tackleAssists: number;
  totalTackles: number;
  sacks: number;
  sackYards: number;
  tacklesForLoss: number;
  tflYards: number;
  passesDefensed: number;
  defensiveInterceptions: number;
  interceptionReturnYards: number;
  forcedFumbles: number;
  fumbleRecoveries: number;
  safeties: number;
  patAttempts: number;
  patMade: number;
  fieldGoalAttempts: number;
  fieldGoalsMade: number;
  punts: number;
  kickoffs: number;
  returnAttempts: number;
  returnYards: number;
}

export class ConfSumIndividual {
  constructor(
    readonly opponent: string,
    readonly date: string | number | null,
    readonly players: readonly PlayerStatistics[],
  ) {}
}

export class ConfSumTackles {
  constructor(
    readonly opponent: string,
    readonly date: string | number | null,
    readonly players: readonly PlayerStatistics[],
  ) {}
}

export interface TeamSideStatistics {
  firstDowns: number;
  rushingAttempts: number;
  rushingYardsGained: number;
  rushingYardsLost: number;
  rushingNetYards: number;
  passAttempts: number;
  passingYards: number;
  penalties: number;
}

export class ConfSumTeamForm {
  readonly finalScore: number;

  constructor(
    readonly opponent: string,
    readonly date: string | number | null,
    readonly quarters: Readonly<Record<string, number>>,
    readonly lakeWashington: TeamSideStatistics,
    readonly opponentStats: TeamSideStatistics,
  ) {
    this.finalScore = Object.values(quarters).reduce(
      (sum, score) => sum + score,
      0,
    );
  }
}
