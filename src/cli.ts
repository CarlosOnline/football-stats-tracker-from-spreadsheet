import {
  compareExtractedReports,
  extractFootballWorkbook,
  saveExtractedWorkbook,
} from './io/extract-workbook';

const path = process.argv[2];
if (!path) throw new Error('Usage: npm run parse:example -- <workbook.xlsx>');
const outputIndex = process.argv.indexOf('--output');
if (outputIndex >= 0) {
  const outputDirectory = process.argv[outputIndex + 1];
  if (!outputDirectory) throw new Error('Usage: --output <directory>');
  void saveExtractedWorkbook(path, outputDirectory).then(
    ({ directory, manifest }) => {
      console.log(JSON.stringify({ directory, ...manifest }, null, 2));
    },
  );
} else {
  const comparison = compareExtractedReports(extractFootballWorkbook(path));
  console.log(
    JSON.stringify(
      {
        metadata: comparison.extracted.game.metadata,
        extractedSheets: Object.keys(comparison.extracted.sheets),
        generatedGameLogPlays: comparison.extracted.game.plays.length,
        generatedPlayers: comparison.individual.players.length,
        computedFinalScore: comparison.computed.finalScore,
        differences: comparison.differences,
      },
      null,
      2,
    ),
  );
}
