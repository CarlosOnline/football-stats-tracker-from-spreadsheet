import { GameLogPlay } from '../models/game-log-play';
import {
  ConfSumIndividual,
  ConfSumTackles,
  ConfSumTeamForm,
  PlayerStatistics,
  TeamSideStatistics,
} from '../models/reports';

const value = (input: number | null | undefined): number => input ?? 0;
const text = (input: string | null | undefined): string => input?.trim() ?? '';
const isPlayer = (input: string | null | undefined, jersey: string): boolean =>
  text(input) === jersey && jersey !== '';
const count = (items: readonly string[], expected: string): number =>
  items.filter((item) => text(item) === expected).length;
const maximum = (items: number[]): number | null =>
  items.length ? Math.max(...items) : null;

function scoreValue(play: GameLogPlay): number {
  if (play.scoreTurnover === 'Touchdown' || text(play.returnTouchdown) !== '')
    return 6;
  if (
    play.playType === 'Point-After Attempt' &&
    play.fieldGoalResult === 'Made'
  )
    return 1;
  if (
    play.playType === '2-Pt Attempt' &&
    play.scoreTurnover === '2-Point Conversion'
  )
    return 2;
  if (play.playType === 'Field Goal Attempt' && play.fieldGoalResult === 'Made')
    return 3;
  return text(play.safety) !== '' ? 2 : 0;
}

function emptyPlayer(identity: {
  jersey: string;
  name?: string;
  grade?: string;
}): PlayerStatistics {
  return {
    jersey: identity.jersey,
    name: identity.name ?? '',
    grade: identity.grade,
    rushingAttempts: 0,
    rushingYardsGained: 0,
    rushingYardsLost: 0,
    rushingNetYards: 0,
    rushingAverage: null,
    rushingLong: null,
    rushingTouchdowns: 0,
    rushingTwoPointConversions: 0,
    fumbles: 0,
    fumblesLost: 0,
    passCompletions: 0,
    passAttempts: 0,
    passInterceptions: 0,
    passingYards: 0,
    completionPercentage: null,
    passingLong: null,
    passingTouchdowns: 0,
    receivingTargets: 0,
    receptions: 0,
    receivingYards: 0,
    receivingLong: null,
    receivingTouchdowns: 0,
    soloTackles: 0,
    tackleAssists: 0,
    totalTackles: 0,
    sacks: 0,
    sackYards: 0,
    tacklesForLoss: 0,
    tflYards: 0,
    passesDefensed: 0,
    defensiveInterceptions: 0,
    interceptionReturnYards: 0,
    forcedFumbles: 0,
    fumbleRecoveries: 0,
    safeties: 0,
    patAttempts: 0,
    patMade: 0,
    fieldGoalAttempts: 0,
    fieldGoalsMade: 0,
    punts: 0,
    kickoffs: 0,
    returnAttempts: 0,
    returnYards: 0,
  };
}

export function computePlayerStatistics(
  plays: readonly GameLogPlay[],
  identities: readonly { jersey: string; name?: string; grade?: string }[],
): PlayerStatistics[] {
  return identities.map((identity) => {
    const result = emptyPlayer(identity);
    const runs = plays.filter(
      (play) =>
        play.unit === 'Offense' &&
        play.playType === 'Run' &&
        isPlayer(play.ballCarrier, identity.jersey),
    );
    const passes = plays.filter(
      (play) =>
        play.unit === 'Offense' &&
        play.playType === 'Pass' &&
        isPlayer(play.passer, identity.jersey),
    );
    const targets = plays.filter(
      (play) =>
        play.unit === 'Offense' &&
        play.playType === 'Pass' &&
        isPlayer(play.receiver, identity.jersey),
    );
    const defense = plays.filter((play) => play.unit === 'Defense');
    const tackles = defense.filter(
      (play) =>
        isPlayer(play.soloTackle, identity.jersey) ||
        play.assistTackles.some((tackle) => isPlayer(tackle, identity.jersey)),
    );

    result.rushingAttempts = runs.length;
    result.rushingYardsGained = runs
      .filter((play) => play.gainLoss === 'Gain')
      .reduce((sum, play) => sum + Math.max(0, value(play.rushingYards)), 0);
    result.rushingYardsLost = runs
      .filter((play) => play.gainLoss === 'Loss')
      .reduce((sum, play) => sum + value(play.rushingYards), 0);
    result.rushingNetYards = runs.reduce(
      (sum, play) => sum + value(play.rushingYards),
      0,
    );
    result.rushingAverage = runs.length
      ? result.rushingNetYards / runs.length
      : null;
    result.rushingLong = maximum(runs.map((play) => value(play.rushingYards)));
    result.rushingTouchdowns = count(
      runs.map((play) => play.scoreTurnover),
      'Touchdown',
    );
    result.rushingTwoPointConversions = runs.filter(
      (play) =>
        play.playType === '2-Pt Attempt' &&
        play.scoreTurnover === '2-Point Conversion',
    ).length;
    result.fumblesLost = count(
      runs.map((play) => play.scoreTurnover),
      'Fumble - Lost',
    );
    result.fumbles =
      result.fumblesLost +
      count(
        runs.map((play) => play.scoreTurnover),
        'Fumble - Retained',
      );

    result.passAttempts = passes.length;
    result.passCompletions = passes.filter(
      (play) => play.passOutcome === 'Complete',
    ).length;
    result.passInterceptions = count(
      passes.map((play) => play.passOutcome),
      'Interception',
    );
    result.passingYards = passes.reduce(
      (sum, play) => sum + value(play.passingYards),
      0,
    );
    result.completionPercentage = result.passAttempts
      ? result.passCompletions / result.passAttempts
      : null;
    result.passingLong = maximum(
      passes.map((play) => value(play.passingYards)),
    );
    result.passingTouchdowns = count(
      passes.map((play) => play.scoreTurnover),
      'Touchdown',
    );
    result.receivingTargets = targets.length;
    result.receptions = targets.filter(
      (play) => play.passOutcome === 'Complete',
    ).length;
    result.receivingYards = targets.reduce(
      (sum, play) => sum + value(play.passingYards),
      0,
    );
    result.receivingLong = maximum(
      targets.map((play) => value(play.passingYards)),
    );
    result.receivingTouchdowns = count(
      targets.map((play) => play.scoreTurnover),
      'Touchdown',
    );

    result.soloTackles = tackles.filter((play) =>
      isPlayer(play.soloTackle, identity.jersey),
    ).length;
    result.tackleAssists = tackles.reduce(
      (sum, play) =>
        sum +
        play.assistTackles.filter((tackle) => isPlayer(tackle, identity.jersey))
          .length,
      0,
    );
    result.totalTackles = result.soloTackles + 0.5 * result.tackleAssists;
    result.sacks = tackles
      .filter((play) => play.tackleType === 'Sack')
      .reduce(
        (sum, play) =>
          sum +
          (isPlayer(play.soloTackle, identity.jersey) ? 1 : 0) +
          (play.assistTackles.some((tackle) =>
            isPlayer(tackle, identity.jersey),
          )
            ? 0.5
            : 0),
        0,
      );
    result.sackYards = tackles
      .filter((play) => play.tackleType === 'Sack')
      .reduce(
        (sum, play) =>
          sum +
          (isPlayer(play.soloTackle, identity.jersey)
            ? Math.abs(value(play.defensiveYards))
            : play.assistTackles.some((tackle) =>
                  isPlayer(tackle, identity.jersey),
                )
              ? Math.abs(value(play.assistYardShare))
              : 0),
        0,
      );
    result.tacklesForLoss = tackles
      .filter((play) => play.tackleForLoss === 'TFL')
      .reduce(
        (sum, play) =>
          sum +
          (isPlayer(play.soloTackle, identity.jersey) ? 1 : 0) +
          (play.assistTackles.some((tackle) =>
            isPlayer(tackle, identity.jersey),
          )
            ? 0.5
            : 0),
        0,
      );
    result.tflYards = tackles
      .filter((play) => play.tackleForLoss === 'TFL')
      .reduce(
        (sum, play) =>
          sum +
          (isPlayer(play.soloTackle, identity.jersey)
            ? Math.abs(value(play.defensiveYards))
            : play.assistTackles.some((tackle) =>
                  isPlayer(tackle, identity.jersey),
                )
              ? Math.abs(value(play.assistYardShare))
              : 0),
        0,
      );
    result.passesDefensed = defense.filter((play) =>
      isPlayer(play.passDefensed, identity.jersey),
    ).length;
    result.defensiveInterceptions = defense.filter((play) =>
      isPlayer(play.passIntercepted, identity.jersey),
    ).length;
    result.interceptionReturnYards = defense
      .filter((play) => isPlayer(play.passIntercepted, identity.jersey))
      .reduce((sum, play) => sum + value(play.returnYards), 0);
    result.forcedFumbles = defense.filter((play) =>
      isPlayer(play.forcedFumble, identity.jersey),
    ).length;
    result.fumbleRecoveries = defense.filter((play) =>
      isPlayer(play.fumbleRecovery, identity.jersey),
    ).length;
    result.safeties = defense.filter((play) =>
      isPlayer(play.safety, identity.jersey),
    ).length;
    const kicking = plays.filter((play) =>
      isPlayer(play.kicker, identity.jersey),
    );
    result.patAttempts = kicking.filter(
      (play) => play.playType === 'Point-After Attempt',
    ).length;
    result.patMade = kicking.filter(
      (play) =>
        play.playType === 'Point-After Attempt' &&
        play.fieldGoalResult === 'Made',
    ).length;
    result.fieldGoalAttempts = kicking.filter(
      (play) => play.playType === 'Field Goal Attempt',
    ).length;
    result.fieldGoalsMade = kicking.filter(
      (play) =>
        play.playType === 'Field Goal Attempt' &&
        play.fieldGoalResult === 'Made',
    ).length;
    result.punts = plays.filter(
      (play) =>
        isPlayer(play.kickerPunter, identity.jersey) &&
        play.playType === 'Punt',
    ).length;
    result.kickoffs = plays.filter(
      (play) =>
        isPlayer(play.kickerPunter, identity.jersey) &&
        play.playType === 'Kick-Off',
    ).length;
    const returns = plays.filter((play) =>
      isPlayer(play.returner, identity.jersey),
    );
    result.returnAttempts = returns.length;
    result.returnYards = returns.reduce(
      (sum, play) => sum + value(play.kickReturnYards),
      0,
    );
    return result;
  });
}

export function computeIndividualForm(
  plays: readonly GameLogPlay[],
  opponent: string,
  date: string | number | null,
  identities: readonly { jersey: string; name?: string; grade?: string }[],
): ConfSumIndividual {
  return new ConfSumIndividual(
    opponent,
    date,
    computePlayerStatistics(plays, identities),
  );
}

export function computeTacklesForm(
  plays: readonly GameLogPlay[],
  opponent: string,
  date: string | number | null,
  identities: readonly { jersey: string; name?: string; grade?: string }[],
): ConfSumTackles {
  return new ConfSumTackles(
    opponent,
    date,
    computePlayerStatistics(plays, identities),
  );
}

function teamSide(
  plays: readonly GameLogPlay[],
  possession: string,
  unit: string,
): TeamSideStatistics {
  const runs = plays.filter(
    (play) =>
      play.possession === possession &&
      play.unit === unit &&
      play.playType === 'Run',
  );
  const passes = plays.filter(
    (play) =>
      play.possession === possession &&
      play.unit === unit &&
      play.playType === 'Pass',
  );
  const yards = (play: GameLogPlay): number =>
    value(unit === 'Defense' ? play.defensiveYards : play.rushingYards);
  return {
    firstDowns: plays.filter(
      (play) =>
        play.possession === possession &&
        (unit === 'Defense' ? play.firstDownAllowed : play.firstDown) ===
          'First Down',
    ).length,
    rushingAttempts: runs.length,
    rushingYardsGained: runs
      .filter((play) => play.gainLoss === 'Gain')
      .reduce((sum, play) => sum + Math.max(0, yards(play)), 0),
    rushingYardsLost: runs
      .filter((play) => play.gainLoss === 'Loss')
      .reduce((sum, play) => sum + yards(play), 0),
    rushingNetYards: runs.reduce((sum, play) => sum + yards(play), 0),
    passAttempts: passes.length,
    passingYards: passes.reduce(
      (sum, play) => sum + value(play.passingYards),
      0,
    ),
    penalties: plays.filter(
      (play) =>
        play.playType ===
        `Penalty - ${possession === 'LW' ? 'LW' : 'Opponent'}`,
    ).length,
  };
}

export function computeTeamForm(
  plays: readonly GameLogPlay[],
  opponent: string,
  date: string | number | null,
): ConfSumTeamForm {
  const quarters: Record<string, number> = {};
  for (const quarter of ['1st', '2nd', '3rd', '4th', 'OT']) {
    quarters[quarter] = plays
      .filter((play) => play.quarter === quarter && play.possession === 'LW')
      .reduce((sum, play) => sum + scoreValue(play), 0);
  }
  return new ConfSumTeamForm(
    opponent,
    date,
    quarters,
    teamSide(plays, 'LW', 'Offense'),
    teamSide(plays, 'Opponent', 'Defense'),
  );
}
