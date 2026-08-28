import { describe, expect, it } from 'vitest';
import {
  computeIndividualForm,
  computePlayerStatistics,
  computeTacklesForm,
  computeTeamForm,
} from '../src/compute/stats';
import { loadExtractedWorkbookArtifacts } from '../src/io/extract-workbook';
import { GameLogPlay } from '../src/models/game-log-play';

const play = (input: Partial<GameLogPlay>) => new GameLogPlay(input);

const sample = [
  play({
    quarter: '1st',
    possession: 'LW',
    unit: 'Offense',
    playType: 'Run',
    ballCarrier: '7',
    rushingYards: 8,
    gainLoss: 'Gain',
    firstDown: 'First Down',
  }),
  play({
    quarter: '2nd',
    possession: 'LW',
    unit: 'Offense',
    playType: 'Pass',
    passer: '7',
    receiver: '12',
    passOutcome: 'Complete',
    passingYards: 20,
    scoreTurnover: 'Touchdown',
  }),
  play({
    possession: 'Opponent',
    unit: 'Defense',
    playType: 'Run',
    tackleType: 'Tackle',
    soloTackle: '7',
    assistTackles: ['12'],
    defensiveYards: -4,
    tackleForLoss: 'TFL',
  }),
];

describe('player aggregation', () => {
  it('credits completed passes to passer and receiver', () => {
    const [player] = computePlayerStatistics(sample, [{ jersey: '7' }]);
    expect(player.passAttempts).toBe(1);
    expect(player.passCompletions).toBe(1);
    expect(player.receivingTargets).toBe(0);
  });

  it('keeps solo and assist tackle credits separate', () => {
    const results = computePlayerStatistics(sample, [
      { jersey: '7' },
      { jersey: '12' },
    ]);
    expect(results[0].soloTackles).toBe(1);
    expect(results[0].tackleAssists).toBe(0);
    expect(results[1].soloTackles).toBe(0);
    expect(results[1].tackleAssists).toBe(1);
  });
});

describe('team report', () => {
  it('moves scores by quarter without changing final score', () => {
    const first = computeTeamForm(sample, 'Opponent High', '2025-10-10');
    expect(first.quarters).toEqual({
      '1st': 0,
      '2nd': 6,
      '3rd': 0,
      '4th': 0,
      OT: 0,
    });
    expect(first.finalScore).toBe(6);
    expect(first.lakeWashington.rushingNetYards).toBe(8);
    expect(first.opponentStats.rushingNetYards).toBe(-4);
  });
});

describe('report field coverage', () => {
  it('covers the player report fields and null defaults for each case', () => {
    const coveragePlays = [
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: 8,
        gainLoss: 'Gain',
      }),
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: 15,
        gainLoss: 'Gain',
        scoreTurnover: 'Touchdown',
      }),
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: -3,
        gainLoss: 'Loss',
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Pass',
        passer: '7',
        receiver: '12',
        passOutcome: 'Complete',
        passingYards: 30,
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Pass',
        passer: '12',
        receiver: '7',
        passOutcome: 'Complete',
        passingYards: 10,
        scoreTurnover: 'Touchdown',
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Pass',
        passer: '7',
        receiver: '12',
        passOutcome: 'Interception',
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        tackleType: 'Tackle',
        soloTackle: '7',
        assistTackles: ['12'],
        defensiveYards: -4,
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        tackleType: 'Sack',
        soloTackle: '7',
        defensiveYards: -8,
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        tackleType: 'Tackle',
        soloTackle: '7',
        tackleForLoss: 'TFL',
        defensiveYards: -6,
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Pass',
        passDefensed: '7',
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Pass',
        passIntercepted: '7',
        returnYards: 35,
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        forcedFumble: '7',
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        fumbleRecovery: '7',
      }),
      play({
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Tackle',
        safety: '7',
      }),
      play({
        quarter: '4th',
        possession: 'LW',
        unit: 'Special Teams',
        playType: 'Point-After Attempt',
        kicker: '7',
        fieldGoalResult: 'Made',
      }),
      play({
        quarter: '4th',
        possession: 'LW',
        unit: 'Special Teams',
        playType: 'Field Goal Attempt',
        kicker: '7',
        fieldGoalYardage: 35,
        fieldGoalResult: 'Made',
      }),
      play({
        quarter: '4th',
        possession: 'LW',
        unit: 'Special Teams',
        playType: 'Punt',
        kickerPunter: '7',
      }),
      play({
        quarter: '4th',
        possession: 'LW',
        unit: 'Special Teams',
        playType: 'Kick-Off',
        kickerPunter: '7',
      }),
      play({
        quarter: '4th',
        possession: 'LW',
        unit: 'Special Teams',
        playType: 'Kick-Off Return',
        returner: '7',
        kickReturnYards: 24,
      }),
    ];

    const [qb, receiver, idle] = computePlayerStatistics(coveragePlays, [
      { jersey: '7', name: 'QB', grade: 'SR' },
      { jersey: '12', name: 'WR' },
      { jersey: '99', name: 'Bench' },
    ]);

    expect(qb).toMatchObject({
      jersey: '7',
      name: 'QB',
      grade: 'SR',
      rushingAttempts: 3,
      rushingYardsGained: 23,
      rushingYardsLost: -3,
      rushingNetYards: 20,
      rushingAverage: 20 / 3,
      rushingLong: 15,
      rushingTouchdowns: 1,
      rushingTwoPointConversions: 0,
      fumbles: 0,
      fumblesLost: 0,
      passCompletions: 1,
      passAttempts: 2,
      passInterceptions: 1,
      passingYards: 30,
      completionPercentage: 0.5,
      passingLong: 30,
      passingTouchdowns: 0,
      receivingTargets: 1,
      receptions: 1,
      receivingYards: 10,
      receivingLong: 10,
      receivingTouchdowns: 1,
      soloTackles: 3,
      tackleAssists: 0,
      totalTackles: 3,
      sacks: 1,
      sackYards: 8,
      tacklesForLoss: 1,
      tflYards: 6,
      passesDefensed: 1,
      defensiveInterceptions: 1,
      interceptionReturnYards: 35,
      forcedFumbles: 1,
      fumbleRecoveries: 1,
      safeties: 1,
      patAttempts: 1,
      patMade: 1,
      fieldGoalAttempts: 1,
      fieldGoalsMade: 1,
      punts: 1,
      kickoffs: 1,
      returnAttempts: 1,
      returnYards: 24,
    });
    expect(qb.rushingAverage).toBeCloseTo(20 / 3);
    expect(qb.completionPercentage).toBeCloseTo(0.5);
    expect(qb.totalTackles).toBe(3);

    expect(receiver).toMatchObject({
      jersey: '12',
      name: 'WR',
      passAttempts: 1,
      passCompletions: 1,
      receivingTargets: 2,
      receptions: 1,
      receivingYards: 30,
      receivingLong: 30,
    });

    expect(idle).toMatchObject({
      jersey: '99',
      name: 'Bench',
      grade: undefined,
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
    });

    const individual = computeIndividualForm(
      coveragePlays,
      'Highline',
      '2025-10-10',
      [{ jersey: '7', name: 'QB', grade: 'SR' }],
    );
    const tackles = computeTacklesForm(
      coveragePlays,
      'Highline',
      '2025-10-10',
      [{ jersey: '7', name: 'QB', grade: 'SR' }],
    );

    expect(individual.opponent).toBe('Highline');
    expect(individual.date).toBe('2025-10-10');
    expect(individual.players[0].rushingNetYards).toBe(20);
    expect(individual.players[0].passingYards).toBe(30);
    expect(tackles.opponent).toBe('Highline');
    expect(tackles.players[0].totalTackles).toBe(3);
    expect(tackles.players[0].sacks).toBe(1);
  });

  it('covers the team report quarter, score, and side totals for both teams', () => {
    const teamPlays = [
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: 8,
        gainLoss: 'Gain',
        firstDown: 'First Down',
      }),
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: 15,
        gainLoss: 'Gain',
        scoreTurnover: 'Touchdown',
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Pass',
        passer: '7',
        receiver: '12',
        passOutcome: 'Complete',
        passingYards: 30,
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Pass',
        passer: '7',
        receiver: '12',
        passOutcome: 'Incomplete',
      }),
      play({
        quarter: '2nd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Field Goal Attempt',
        kicker: '7',
        fieldGoalResult: 'Made',
      }),
      play({
        quarter: '3rd',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Run',
        ballCarrier: '7',
        rushingYards: 2,
        gainLoss: 'Gain',
        safety: '7',
      }),
      play({
        quarter: '1st',
        possession: 'LW',
        unit: 'Offense',
        playType: 'Penalty - LW',
      }),
      play({
        quarter: '1st',
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Run',
        tackleType: 'Tackle',
        defensiveYards: -5,
        firstDownAllowed: 'First Down',
      }),
      play({
        quarter: '2nd',
        possession: 'Opponent',
        unit: 'Defense',
        playType: 'Pass',
        passingYards: 18,
      }),
    ];

    const team = computeTeamForm(teamPlays, 'Highline', '2025-10-10');

    expect(team.quarters).toEqual({
      '1st': 6,
      '2nd': 3,
      '3rd': 2,
      '4th': 0,
      OT: 0,
    });
    expect(team.finalScore).toBe(11);
    expect(team.lakeWashington.firstDowns).toBe(1);
    expect(team.lakeWashington.rushingAttempts).toBe(3);
    expect(team.lakeWashington.rushingNetYards).toBe(25);
    expect(team.lakeWashington.passAttempts).toBe(2);
    expect(team.lakeWashington.passingYards).toBe(30);
    expect(team.lakeWashington.penalties).toBe(1);
    expect(team.opponentStats.firstDowns).toBe(1);
    expect(team.opponentStats.rushingAttempts).toBe(1);
    expect(team.opponentStats.rushingNetYards).toBe(-5);
    expect(team.opponentStats.passAttempts).toBe(1);
    expect(team.opponentStats.passingYards).toBe(18);
    expect(team.opponentStats.penalties).toBe(0);
  });
});

describe('workbook extraction', () => {
  it('extracts the four requested sheets and normalized plays', async () => {
    const extracted = await loadExtractedWorkbookArtifacts(
      'tests/artifacts/lw-football-stat-form-2025-10-10-lw-at-highline',
    );
    expect(Object.keys(extracted.sheets)).toEqual([
      'Game Log_Master',
      'Conf Sum_Team Form',
      'Conf Sum_Individual',
      'Conf Sum_Tackles',
    ]);
    expect(extracted.game.plays).toHaveLength(200);
    expect(extracted.game.plays[0]).toBeInstanceOf(GameLogPlay);
    expect(extracted.game.metadata.opponent).toBe('Highline');
  });

  it('loads generated fixtures as GameLogPlay instances', async () => {
    const extracted = await loadExtractedWorkbookArtifacts(
      'tests/artifacts/lw-football-stat-form-2025-10-10-lw-at-highline',
    );
    expect(extracted.game.plays[0]).toBeInstanceOf(GameLogPlay);
    expect(extracted.identities).toHaveLength(76);
    expect(extracted.sheets['Conf Sum_Team Form'].values['T6']).toBe(48);
  });
});
