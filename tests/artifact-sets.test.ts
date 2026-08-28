import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadExtractedWorkbookArtifacts } from '../src/io/extract-workbook';
import { GameLogPlay } from '../src/models/game-log-play';

const artifactRoot = 'tests/artifacts';
const artifactDirectories = readdirSync(artifactRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

describe('extracted workbook artifact sets', () => {
  for (const artifactDirectory of artifactDirectories) {
    it(`loads ${artifactDirectory}`, async () => {
      const extracted = await loadExtractedWorkbookArtifacts(
        join(artifactRoot, artifactDirectory),
      );
      expect(extracted.game.plays.length).toBeGreaterThan(0);
      expect(extracted.game.plays[0]).toBeInstanceOf(GameLogPlay);
      expect(Object.keys(extracted.sheets)).toEqual([
        'Game Log_Master',
        'Conf Sum_Team Form',
        'Conf Sum_Individual',
        'Conf Sum_Tackles',
      ]);
    });
  }
});
