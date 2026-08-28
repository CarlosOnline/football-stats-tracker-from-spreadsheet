# Football Tracker Summary Population

## Purpose

Define how the `Game Log_Master` worksheet populates:

- `Conf Sum_Team Form`
- `Conf Sum_Individual`
- `Conf Sum_Tackles`

The workbook is a formula-driven template. The conference forms are report views, not independent data-entry tables.

## Source Contract: Game Log_Master A:BF

One row represents one play. Row 4 contains the field labels and play data begins on row 5.

| Columns | Fields                                      | Use                                                                     |
| ------- | ------------------------------------------- | ----------------------------------------------------------------------- |
| A       | Unused/blank                                | Reserved layout column; no observed calculation dependency.             |
| B       | Play #                                      | Play identifier and ordering.                                           |
| C       | Qtr                                         | Quarter criterion used by team scoring summaries.                       |
| D       | Down                                        | Down context.                                                           |
| E       | Side of Field                               | Starting field side.                                                    |
| F       | Yardline (Start of Play)                    | Starting yardline.                                                      |
| G       | Calculated Yardage (Step 1)                 | Intermediate yardage calculation.                                       |
| H       | Calculated Yardage                          | Final calculated yardage used by play calculations.                     |
| I       | Minutes                                     | Clock minutes.                                                          |
| J       | Seconds                                     | Clock seconds.                                                          |
| K       | Clock Conversion                            | Time conversion/helper value.                                           |
| L       | Elapsed Time                                | Elapsed-time helper value.                                              |
| M       | Possession                                  | Possession/team context.                                                |
| N       | LW Unit                                     | Lake Washington unit/context.                                           |
| O       | Play Type                                   | Play classification.                                                    |
| P       | Ball Carrier (Jersey)                       | Rushing player key.                                                     |
| Q       | Yards Gained / Yards Lost                   | Rushing yardage. Positive values are gains; negative values are losses. |
| R       | Gain / Loss                                 | Rushing result/category.                                                |
| S       | Passer (Jersey)                             | Passing player key.                                                     |
| T       | Pass Outcome                                | Completion/incompletion/interception outcome.                           |
| U       | Intended Receiver (Jersey)                  | Receiving target key.                                                   |
| V       | Pancake Block (Jerseys)                     | Blocking-player input.                                                  |
| W       | Yards Gained / Yards Lost                   | Passing/receiving yardage input.                                        |
| X       | First Down Achieved                         | First-down result.                                                      |
| Y       | Score / Turnover                            | Offensive result marker.                                                |
| Z       | Tackle Type                                 | Tackle classification.                                                  |
| AA      | Solo Tackle (Jersey)                        | Solo tackler key.                                                       |
| AB:AD   | Assist Tackle 1, 2, 3 (Jersey)              | Assistant tackler keys.                                                 |
| AE      | Yards Gained / Yards Lost                   | Tackle-play yardage input.                                              |
| AF      | Yards Share (Assist)                        | Assist-yardage share.                                                   |
| AG      | Tackle For Loss                             | TFL marker.                                                             |
| AH      | Pass Outcome                                | Defensive pass-result input.                                            |
| AI      | Pass Defensed (Jersey)                      | Pass-defender key.                                                      |
| AJ      | Pass Intercepted (Jersey)                   | Interceptor key.                                                        |
| AK      | Forced Fumble (Jersey)                      | Forced-fumble player key.                                               |
| AL      | Fumble Recovery (Jersey)                    | Recovery player key.                                                    |
| AM      | Blocked Punt / FG / PAT (Jersey)            | Blocking player key.                                                    |
| AN      | Block Recovery (Jersey)                     | Recovery player key for blocked kicks.                                  |
| AO      | Int / Fum / Blk Return Yards                | Return-yard value for defensive/special-teams returns.                  |
| AP      | Return for TD (Jersey)                      | Return touchdown player key.                                            |
| AQ      | Safety (Jersey)                             | Safety player key.                                                      |
| AR      | First Down Allowed                          | Defensive first-down result.                                            |
| AS      | Score Allowed                               | Defensive score result.                                                 |
| AT      | Returner (Jersey)                           | Kick/punt returner key.                                                 |
| AU      | Return Yards                                | Return yardage.                                                         |
| AV      | Score / Turnover                            | Return result marker.                                                   |
| AW      | Kicker / Punter (Jersey)                    | Kick/punt player key.                                                   |
| AX      | Punt Blocked?                               | Punt-block marker.                                                      |
| AY      | Kick-off / Punt Yards                       | Kick/punt distance.                                                     |
| AZ      | Touchback?                                  | Touchback marker.                                                       |
| BA      | Yards Deep in Endzone (on Punt or Kick-Off) | Special-teams field-position value.                                     |
| BB      | Downed Inside 20                            | Punt result marker.                                                     |
| BC      | Kicker (Jersey)                             | Field-goal/PAT kicker key.                                              |
| BD      | Yardage                                     | Field-goal distance.                                                    |
| BE      | Result                                      | Field-goal/PAT result.                                                  |
| BF      | Play Notes                                  | Free-form annotation; no observed summary calculation dependency.       |

### Required helper columns outside A:BF

The workbook also contains derived scoring columns after BF. They are needed by the existing team-form formulas and must be retained or recomputed:

- `BG:BH`: LW and opponent score markers.
- `BI:BJ`: LW and opponent interception-return touchdown markers.
- `BK:BL`: LW and opponent fumble-recovery touchdown markers.
- `BM:BN`: LW and opponent safety markers.
- `BO:BS`: run/pass and turnover helper markers, including LW interception and fumble recovery.

The `Conf Sum_Team Form` quarter formulas use the pattern `SUMIF('Game Log_Master'!$C$5:$BG$204, quarter, 'Game Log_Master'!$BG$5:$BG$204)`, so the source range intentionally spans the play columns through the first scoring helper column. A replacement implementation must either retain these helpers or provide equivalent derived fields.

## Aggregation Layer

### Game Player Sum_Master

`Game Player Sum_Master` aggregates play rows by player jersey and exposes the fields consumed by both player forms. Its row-2 labels define the report contract:

- Rushing: attempts, yards gained/lost, net yards, average, long, touchdowns, two-point conversions, fumbles, and lost fumbles.
- Passing: completions, attempts, interceptions, completion percentage, yards, yards per completion/attempt, long, touchdowns, two-point conversions, sacks, sack yardage, fumbles, and lost fumbles.
- Receiving: targets, receptions, target percentage, yards, long, touchdowns, two-point conversions, fumbles, and lost fumbles.
- Defense: solo tackles, assists, total tackles, sacks, sack yards, tackles for loss and TFL yards, passes defensed, interceptions and return yards/long/touchdowns, forced fumbles, fumble recoveries and return yards/long/touchdowns, and safeties.
- Special teams: PAT, field goal, punt, kick-off, and return measures.

The player forms use `VLOOKUP` against this table. The lookup key is the jersey/player value in column A of each form; the lookup table begins at `Game Player Sum_Master!E3`.

### Game Team Sum_Master

`Game Team Sum_Master` provides team-level totals and opponent comparisons, including first downs, rushing, passing, and other team categories. `Conf Sum_Team Form` references this layer for team totals and display values where the form is not calculated directly from `Game Log_Master`.

## Output Population Rules

### Conf Sum_Team Form

1. Header metadata is linked directly to `Game Log_Master`:
   - output `E4` links to source `C2` (opponent field in the template).
   - output `O4` links to source `C1` (date field in the template).
2. Quarter score cells are calculated from source quarter values. The observed formula pattern is:
   - quarter 1: `SUMIF(Game Log_Master!C5:BG204, "1st", Game Log_Master!BG5:BG204)`
   - quarter 2: same pattern with `"2nd"`
   - quarter 3: same pattern with `"3rd"`
   - quarter 4: same pattern with `"4th"`
   - overtime: same pattern with `"OT"` where an overtime column/value is present.
3. The final score is the sum of the quarter cells, including overtime when populated.
4. Team statistical rows are populated directly from the play log with `SUMIF`/`SUMIFS`-style formulas and local form calculations. `Game Team Sum_Master` is a reference/analysis layer in the workbook, but the observed `Conf Sum_Team Form` formulas do not depend on it. The calculations must preserve the separation between Lake Washington and opponent totals.
5. The team form must not treat blank source play cells as zero-valued events unless the existing aggregation formula does so. Display formulas should preserve the template's blank/zero presentation.

### Conf Sum_Individual

1. `J1` links to `Game Log_Master!C2` and `U1` links to `Game Log_Master!C1` for opponent/date header values.
2. Each player row is driven by the player selected in column A.
3. The player name/grade fields use the roster/player-summary lookup. The observed name formula is equivalent to:
   `IFERROR(VLOOKUP(A5, 'Game Player Sum_Master'!$E$3:$F$102, 2, FALSE), "")`.
4. Statistical cells use `VLOOKUP` over `Game Player Sum_Master`, with zero values converted to blank strings for display. The observed pattern is equivalent to:
   `IF(IFERROR(VLOOKUP(A5, lookup_range, lookup_index, FALSE), "")=0, "", IFERROR(VLOOKUP(A5, lookup_range, lookup_index, FALSE), ""))`.
5. The report columns map to the corresponding `Game Player Sum_Master` labels, especially PAT/field goals, rushing, passing, and receiving. Lookup indexes must be based on the intermediate table's labels, not hard-coded assumptions about the form's visual positions.
6. Empty player selections produce an empty row rather than an error.

### Conf Sum_Tackles

1. `H1` links to `Game Log_Master!C2` and `S1` links to `Game Log_Master!C1` for opponent/date header values.
2. Each player row is driven by the player selected in column A.
3. The player name/grade fields use the same `Game Player Sum_Master` lookup contract as the individual form.
4. Tackle, sack, TFL, pass-defense, interception, forced-fumble, recovery, and safety cells use lookup indexes into the corresponding defense columns of `Game Player Sum_Master`.
5. Zero-valued statistics are displayed as blank strings using the same `IFERROR` plus zero-to-blank pattern as `Conf Sum_Individual`.
6. Empty player selections produce an empty row rather than an error.

## Invariants and Acceptance Criteria

- Changing a play's player jersey in `Game Log_Master` moves that event between the corresponding player totals after recalculation.
- Changing a quarter from `1st` to `2nd` moves the score marker between quarter totals without changing the final score.
- A completed pass increments the passer's completions/attempts and the receiver's targets/receptions; an incomplete pass increments attempts and targets only.
- Solo and assist tackler jersey values credit the correct player; multiple assists do not credit the solo column.
- Rushing, passing, receiving, defensive, and special-teams totals reconcile to the player and team intermediate summary sheets.
- Blank player rows in both player reports remain blank and do not show lookup errors.
- The team report's Lake Washington/opponent columns remain distinct.
- Derived score and turnover helper fields beyond BF are preserved, recomputed, or replaced with equivalent logic.

## Implementation Note

The workbook currently limits many formula ranges to rows 5:204 and player lookup ranges to rows 3:102. A production implementation should make these bounds configurable or extend them safely; changing the bounds must not alter the aggregation semantics above.
