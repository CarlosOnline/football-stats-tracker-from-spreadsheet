import * as XLSX from 'xlsx';
import { GameLogPlay, GameMetadata } from '../models/game-log-play';

const text = (value: unknown): string =>
  value == null ? '' : String(value).trim();
const numeric = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null;
const cell = (row: unknown[], column: number): unknown => row[column];

export interface GameWorkbook {
  metadata: GameMetadata;
  plays: GameLogPlay[];
}

export function readGameWorkbook(path: string): GameWorkbook {
  const workbook = XLSX.readFile(path, { cellDates: true });
  const sheet = workbook.Sheets['Game Log_Master'];
  if (!sheet) throw new Error('Workbook is missing Game Log_Master');
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    defval: '',
  });
  const rawDate = cell(rows[0] ?? [], 2);
  const metadata = {
    date:
      rawDate instanceof Date
        ? rawDate.toISOString()
        : (rawDate as string | number | null),
    opponent: text(cell(rows[1] ?? [], 2)),
  };
  const plays = rows
    .slice(4)
    .filter((row) => text(cell(row, 1)) !== '')
    .map(
      (row) =>
        new GameLogPlay({
          playNumber: numeric(cell(row, 1)),
          quarter: text(cell(row, 2)),
          down: text(cell(row, 3)),
          sideOfField: text(cell(row, 4)),
          yardlineStart: numeric(cell(row, 5)),
          calculatedYardageStep1: numeric(cell(row, 6)),
          calculatedYardage: numeric(cell(row, 7)),
          minutes: numeric(cell(row, 8)),
          seconds: numeric(cell(row, 9)),
          clockConversion: text(cell(row, 10)),
          elapsedTime: numeric(cell(row, 11)),
          possession: text(cell(row, 12)),
          unit: text(cell(row, 13)),
          playType: text(cell(row, 14)),
          ballCarrier: text(cell(row, 15)),
          rushingYards: numeric(cell(row, 16)),
          gainLoss: text(cell(row, 17)),
          passer: text(cell(row, 18)),
          passOutcome: text(cell(row, 19)),
          receiver: text(cell(row, 20)),
          pancakeBlock: text(cell(row, 21)),
          passingYards: numeric(cell(row, 22)),
          firstDown: text(cell(row, 23)),
          scoreTurnover: text(cell(row, 24)),
          tackleType: text(cell(row, 25)),
          soloTackle: text(cell(row, 26)),
          assistTackles: [
            text(cell(row, 27)),
            text(cell(row, 28)),
            text(cell(row, 29)),
          ].filter(Boolean),
          defensiveYards: numeric(cell(row, 30)),
          assistYardShare: numeric(cell(row, 31)),
          tackleForLoss: text(cell(row, 32)),
          defensivePassOutcome: text(cell(row, 33)),
          passDefensed: text(cell(row, 34)),
          passIntercepted: text(cell(row, 35)),
          forcedFumble: text(cell(row, 36)),
          fumbleRecovery: text(cell(row, 37)),
          blockedKick: text(cell(row, 38)),
          blockRecovery: text(cell(row, 39)),
          returnYards: numeric(cell(row, 40)),
          returnTouchdown: text(cell(row, 41)),
          safety: text(cell(row, 42)),
          firstDownAllowed: text(cell(row, 43)),
          scoreAllowed: text(cell(row, 44)),
          returner: text(cell(row, 45)),
          kickReturnYards: numeric(cell(row, 46)),
          returnScoreTurnover: text(cell(row, 47)),
          kickerPunter: text(cell(row, 48)),
          puntBlocked: text(cell(row, 49)),
          kickPuntYards: numeric(cell(row, 50)),
          touchback: text(cell(row, 51)),
          yardsDeepInEndzone: numeric(cell(row, 52)),
          downedInside20: text(cell(row, 53)),
          kicker: text(cell(row, 54)),
          fieldGoalYardage: numeric(cell(row, 55)),
          fieldGoalResult: text(cell(row, 56)),
          notes: text(cell(row, 57)),
        }),
    );
  return { metadata, plays };
}
