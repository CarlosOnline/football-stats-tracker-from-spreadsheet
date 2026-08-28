# Football Tracker

## Blank Spreadsheets that need to be filled out

- Individual form - Football Individual Form.xls
- Tackles form - Football Tackles Form.xls
- Team form - Football Team Form.xls

## Introduction and some instructions

- Introduction and some instructions Football stat letter - KingCo 2026.docx

# Goal

- Read and understand the logic in the "e:\Projects\FootballTrackerNew\Template\LW Stat Form - Exploration.xlsx" Google spreadsheets microsoft Excel file.

- Understand how the "Conf Sum_Team Form", "Conf Sum_Individual", "Conf Sum_Tackles" sheets are populated.
- Generate OpenSpec that describes how the columns A to BF are used from "Game Log_Master" sheet is used to populate the above sheets.

## TypeScript implementation

The `src` directory contains typed `GameLogPlay`, `ConfSumTeamForm`, `ConfSumIndividual`, and `ConfSumTackles` models. `readGameWorkbook` reads the `Game Log_Master` sheet, while `computeTeamForm`, `computeIndividualForm`, and `computeTacklesForm` reproduce the workbook's aggregation layer with configurable play rows.

```powershell
npm install
npm test
npm run build
npm run parse:example
```

`npm run parse:example` extracts the four requested sheets, generates `GameLogPlay` objects from `Game Log_Master` rows 5 onward, computes all three report models, and prints cell-level differences against cached workbook values. Formula cells are compared using their cached values; Excel recalculation may change those values when the workbook is opened.
