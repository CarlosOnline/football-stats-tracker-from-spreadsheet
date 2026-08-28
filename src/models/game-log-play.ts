export type Possession = 'LW' | 'Opponent' | string;
export type Unit = 'Offense' | 'Defense' | 'Special Teams' | string;

/** Normalized representation of Game Log_Master columns A:BF. */
export class GameLogPlay {
  readonly playNumber!: number | null;
  readonly quarter!: string;
  readonly down!: string;
  readonly sideOfField!: string;
  readonly yardlineStart!: number | null;
  readonly calculatedYardageStep1!: number | null;
  readonly calculatedYardage!: number | null;
  readonly minutes!: number | null;
  readonly seconds!: number | null;
  readonly clockConversion!: string;
  readonly elapsedTime!: number | null;
  readonly possession!: Possession;
  readonly unit!: Unit;
  readonly playType!: string;
  readonly ballCarrier!: string;
  readonly rushingYards!: number | null;
  readonly gainLoss!: string;
  readonly passer!: string;
  readonly passOutcome!: string;
  readonly receiver!: string;
  readonly pancakeBlock!: string;
  readonly passingYards!: number | null;
  readonly firstDown!: string;
  readonly scoreTurnover!: string;
  readonly tackleType!: string;
  readonly soloTackle!: string;
  readonly assistTackles!: readonly string[];
  readonly defensiveYards!: number | null;
  readonly assistYardShare!: number | null;
  readonly tackleForLoss!: string;
  readonly defensivePassOutcome!: string;
  readonly passDefensed!: string;
  readonly passIntercepted!: string;
  readonly forcedFumble!: string;
  readonly fumbleRecovery!: string;
  readonly blockedKick!: string;
  readonly blockRecovery!: string;
  readonly returnYards!: number | null;
  readonly returnTouchdown!: string;
  readonly safety!: string;
  readonly firstDownAllowed!: string;
  readonly scoreAllowed!: string;
  readonly returner!: string;
  readonly kickReturnYards!: number | null;
  readonly returnScoreTurnover!: string;
  readonly kickerPunter!: string;
  readonly puntBlocked!: string;
  readonly kickPuntYards!: number | null;
  readonly touchback!: string;
  readonly yardsDeepInEndzone!: number | null;
  readonly downedInside20!: string;
  readonly kicker!: string;
  readonly fieldGoalYardage!: number | null;
  readonly fieldGoalResult!: string;
  readonly notes!: string;

  constructor(input: Partial<GameLogPlay> = {}) {
    Object.assign(this, input);
    this.assistTackles = input.assistTackles ?? [];
  }
}

export interface GameMetadata {
  date: string | number | null;
  opponent: string;
}
