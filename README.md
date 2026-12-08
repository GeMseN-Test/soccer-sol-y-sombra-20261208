# SOL Y SOMBRA — 11v11 Golden-Hour Soccer

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![entry](https://make.fun/badge/best-soccer-game-20261207-1600/GeMseN-Test/soccer-sol-y-sombra-20261208.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/GeMseN-Test/soccer-sol-y-sombra-20261208/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/GeMseN-Test/soccer-sol-y-sombra-20261208/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

Atletico Solis vs Real Vespera at Estadio del Ocaso: a complete 11v11 soccer
game in the browser. Golden sun on one half, indigo stadium shadow on the
other, a reacting crowd, LED boards, floodlights and a broadcast scorebug.

## Play

Open `game/index.html` through any static server, or run `node serve.ts`.

- WASD / arrows: move, Shift: sprint (stamina drains)
- J: pass, K: through-ball that splits the press
- Hold L: charged rising shot, Space: pressing tackle / switch hunter
- Mouse click: pass, or shoot near goal. R: rematch

## Depth

4-3-3 formations that shift with the ball, two-man pressing traps, support
runs, goalkeeper dives, throw-ins, corners, fouls, halves, a 90-minute clock,
full-time trophy and match stats (possession, shots, passes, corners, fouls).
Ball physics carries height: passes travel, shots rise with a separated
shadow and trail, the net ripples and the crowd roars on a goal.

## Structure

`game/src/matchEngine.js` flow, `ballPhysics.js` ball, `aiTactics.js`
formations/pressing, `pitchRenderer.js` pitch/players, `stadiumVfx.js`
crowd/LED/confetti, `hudOverlay.js` scoreboard/radar/stats,
`inputControls.js`, `audioCrowd.js`, `shots.js` showcase scenes.

Bounty: https://make.fun/bounty/best-soccer-game-20261207-1600
