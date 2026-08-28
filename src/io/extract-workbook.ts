import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, extname, join } from 'node:path';
import * as XLSX from 'xlsx';
import {
  computeIndividualForm,
  computeTacklesForm,
  computeTeamForm,
} from '../compute/stats';
import { GameLogPlay } from '../models/game-log-play';
import { PlayerIdentity } from '../models/reports';
import { GameWorkbook, readGameWorkbook } from './read-workbook';

export type SheetCell = string | number | boolean | Date | null;

export interface ExtractedSheet {
  name: string;
  range: string;
  rows: readonly (readonly SheetCell[])[];
  values: Readonly<Record<string, SheetCell>>;
  formulas: Readonly<Record<string, string>>;
}

export interface ExtractedFootballWorkbook {
  game: GameWorkbook;
  sheets: Readonly<Record<string, ExtractedSheet>>;
  identities: readonly PlayerIdentity[];
}

export interface ArtifactManifest {
  sourceWorkbook: string;
  metadata: GameWorkbook['metadata'];
  sheets: readonly string[];
  playCount: number;
  playerCount: number;
}

const requestedSheets = [
  'Game Log_Master',
  'Conf Sum_Team Form',
  'Conf Sum_Individual',
  'Conf Sum_Tackles',
] as const;

function extractSheet(workbook: XLSX.WorkBook, name: string): ExtractedSheet {
  const sheet = workbook.Sheets[name];
  if (!sheet) throw new Error(`Workbook is missing ${name}`);
  const range = sheet['!ref'] ?? 'A1';
  const rows = XLSX.utils.sheet_to_json<SheetCell[]>(sheet, {
    header: 1,
    raw: true,
    defval: null,
  });
  const values: Record<string, SheetCell> = {};
  const formulas: Record<string, string> = {};
  for (const address of Object.keys(sheet)) {
    if (address.startsWith('!')) continue;
    const cell = sheet[address];
    values[address] = (cell.v ?? null) as SheetCell;
    if (cell.f) formulas[address] = cell.f;
  }
  return { name, range, rows, values, formulas };
}

function extractIdentities(workbook: XLSX.WorkBook): PlayerIdentity[] {
  const sheet = workbook.Sheets['Game Player Sum_Master'];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json<SheetCell[]>(sheet, {
    header: 1,
    raw: true,
    defval: null,
  });
  return rows.slice(2).flatMap((row) => {
    const jersey = row[3];
    const name = row[4];
    if (
      jersey == null ||
      name == null ||
      String(name).trim() === '' ||
      String(name) === 'Team'
    )
      return [];
    return [
      {
        jersey: String(jersey).trim(),
        name: String(name).trim(),
        grade: row[5] == null ? undefined : String(row[5]).trim(),
      },
    ];
  });
}

export function extractFootballWorkbook(
  path: string,
): ExtractedFootballWorkbook {
  const workbook = XLSX.readFile(path, { cellDates: true, cellFormula: true });
  const sheets = Object.fromEntries(
    requestedSheets.map((name) => [name, extractSheet(workbook, name)]),
  );
  return {
    game: readGameWorkbook(path),
    sheets,
    identities: extractIdentities(workbook),
  };
}

function artifactName(sheetName: string): string {
  return sheetName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function saveExtractedWorkbook(
  path: string,
  outputDirectory: string,
): Promise<{ directory: string; manifest: ArtifactManifest }> {
  const extracted = extractFootballWorkbook(path);
  const workbookName = basename(path, extname(path))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const directory = join(outputDirectory, workbookName);
  await mkdir(directory, { recursive: true });
  for (const [sheetName, sheet] of Object.entries(extracted.sheets)) {
    await writeFile(
      join(directory, `${artifactName(sheetName)}.json`),
      JSON.stringify(sheet, null, 2),
      'utf8',
    );
  }
  await writeFile(
    join(directory, 'game-log-plays.json'),
    JSON.stringify(extracted.game.plays, null, 2),
    'utf8',
  );
  await writeFile(
    join(directory, 'player-identities.json'),
    JSON.stringify(extracted.identities, null, 2),
    'utf8',
  );
  const manifest: ArtifactManifest = {
    sourceWorkbook: path,
    metadata: extracted.game.metadata,
    sheets: Object.keys(extracted.sheets),
    playCount: extracted.game.plays.length,
    playerCount: extracted.identities.length,
  };
  await writeFile(
    join(directory, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  );
  return { directory, manifest };
}

export async function extractedWorkbookArtifactExists(
  path: string,
  outputDirectory: string,
): Promise<boolean> {
  const workbookName = basename(path, extname(path))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  try {
    await access(join(outputDirectory, workbookName, 'manifest.json'));
    return true;
  } catch {
    return false;
  }
}

export async function loadExtractedWorkbookArtifacts(
  directory: string,
): Promise<ExtractedFootballWorkbook> {
  const manifest = JSON.parse(
    await readFile(join(directory, 'manifest.json'), 'utf8'),
  ) as ArtifactManifest;
  const sheets = Object.fromEntries(
    await Promise.all(
      manifest.sheets.map(async (name) => {
        const file = join(directory, `${artifactName(name)}.json`);
        return [
          name,
          JSON.parse(await readFile(file, 'utf8')) as ExtractedSheet,
        ];
      }),
    ),
  );
  const plays = JSON.parse(
    await readFile(join(directory, 'game-log-plays.json'), 'utf8'),
  ) as Partial<GameLogPlay>[];
  const identities = JSON.parse(
    await readFile(join(directory, 'player-identities.json'), 'utf8'),
  ) as PlayerIdentity[];
  return {
    sheets,
    identities,
    game: {
      metadata: manifest.metadata,
      plays: plays.map((play) => new GameLogPlay(play)),
    },
  };
}

export interface ReportDifference {
  sheet: 'Conf Sum_Team Form' | 'Conf Sum_Individual' | 'Conf Sum_Tackles';
  cell: string;
  player?: string;
  extracted: SheetCell;
  computed: number | string | null;
}

export interface ReportComparison {
  extracted: ExtractedFootballWorkbook;
  computed: ReturnType<typeof computeTeamForm>;
  individual: ReturnType<typeof computeIndividualForm>;
  tackles: ReturnType<typeof computeTacklesForm>;
  differences: readonly ReportDifference[];
}

const equal = (left: SheetCell, right: number | string | null): boolean => {
  if (left === '' || left == null)
    return right === 0 || right === null || right === '';
  return typeof left === 'number' && typeof right === 'number'
    ? Math.abs(left - right) < 0.000001
    : String(left) === String(right);
};

export function compareExtractedReports(
  extracted: ExtractedFootballWorkbook,
): ReportComparison {
  const { game, sheets, identities } = extracted;
  const computed = computeTeamForm(
    game.plays,
    game.metadata.opponent,
    game.metadata.date,
  );
  const individual = computeIndividualForm(
    game.plays,
    game.metadata.opponent,
    game.metadata.date,
    identities,
  );
  const tackles = computeTacklesForm(
    game.plays,
    game.metadata.opponent,
    game.metadata.date,
    identities,
  );
  const differences: ReportDifference[] = [];
  const team = sheets['Conf Sum_Team Form'];
  const teamChecks: [string, number][] = [
    ['J6', computed.quarters['1st'] ?? 0],
    ['L6', computed.quarters['2nd'] ?? 0],
    ['N6', computed.quarters['3rd'] ?? 0],
    ['P6', computed.quarters['4th'] ?? 0],
    ['R6', computed.quarters.OT ?? 0],
    ['T6', computed.finalScore],
  ];
  for (const [cell, value] of teamChecks) {
    const extractedValue = team.values[cell] ?? null;
    if (!equal(extractedValue, value))
      differences.push({
        sheet: 'Conf Sum_Team Form',
        cell,
        extracted: extractedValue,
        computed: value,
      });
  }

  const individualSheet = sheets['Conf Sum_Individual'];
  const individualColumns: [
    string,
    keyof (typeof individual.players)[number],
  ][] = [
    ['J', 'rushingAttempts'],
    ['K', 'rushingYardsGained'],
    ['M', 'rushingYardsLost'],
    ['N', 'rushingNetYards'],
    ['P', 'rushingTouchdowns'],
    ['Q', 'rushingLong'],
    ['R', 'passCompletions'],
    ['S', 'passAttempts'],
    ['T', 'passInterceptions'],
    ['U', 'passingYards'],
    ['W', 'passingTouchdowns'],
    ['X', 'passingLong'],
  ];
  comparePlayerRows(
    individualSheet,
    individual.players,
    individualColumns,
    'Conf Sum_Individual',
    differences,
  );
  const tacklesSheet = sheets['Conf Sum_Tackles'];
  const tackleColumns: [string, keyof (typeof tackles.players)[number]][] = [
    ['D', 'soloTackles'],
    ['E', 'tackleAssists'],
    ['F', 'totalTackles'],
    ['G', 'sacks'],
    ['H', 'sackYards'],
    ['I', 'tacklesForLoss'],
    ['J', 'tflYards'],
  ];
  comparePlayerRows(
    tacklesSheet,
    tackles.players,
    tackleColumns,
    'Conf Sum_Tackles',
    differences,
  );
  return { extracted, computed, individual, tackles, differences };
}

function comparePlayerRows<T extends { name: string }>(
  sheet: ExtractedSheet,
  players: readonly T[],
  columns: readonly [string, keyof T][],
  report: ReportDifference['sheet'],
  differences: ReportDifference[],
): void {
  for (let row = 5; row <= 102; row++) {
    const name = sheet.values[`A${row}`];
    if (typeof name !== 'string' || !name.trim()) continue;
    const player = players.find((candidate) => candidate.name === name.trim());
    if (!player) continue;
    for (const [column, property] of columns) {
      const extractedValue = sheet.values[`${column}${row}`] ?? null;
      const computed = player[property] as number | string | null;
      if (!equal(extractedValue, computed))
        differences.push({
          sheet: report,
          cell: `${column}${row}`,
          player: player.name,
          extracted: extractedValue,
          computed,
        });
    }
  }
}
