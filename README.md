[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![rank](https://make.fun/badge/best-gardening-game-20261201-2200/cosmiklispos-design/sunpetal-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200) [![reward](https://make.fun/badge/best-gardening-game-20261201-2200/cosmiklispos-design/sunpetal-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunpetal Acres

A complete gardening game for the [make.fun bounty](https://make.fun/bounty/best-gardening-game-20261201-2200): tend 12 beds across four seasons in 28 days. Plant four original crops — Sunpetal, Moonberry, Star Melon and Ember Pepper — water them from a daily tank, and harvest at the right moment: a crop ripe in its own season pays double. Unwatered crops stall, ripe crops left too long wilt, and the year ends with a final harvest tally. Original art, sounds and names — everything drawn and synthesised in code, no assets, no network.

## How to play

- **Click a seed in the shop** (or press 1–4) to buy and select it, then **click a bed** to plant
- **Watering can** (W or the toolbelt) — click a bed to water it; the tank refills each morning
- **Harvest** (E) — click a ripe crop to collect its coins
- **Shovel** (R) — clear a wilted crop
- **Space / End Day button** — grow watered crops one stage and start a new day
- **P** — pause · **M** — mute

Crops pay off on different schedules: Sunpetals are quick and cheap, Ember Peppers are slow and precious. Water and soil carry between days only through what you watered — plan around the season calendar at the top: each crop's in-season bonus is marked with a ★ in the shop.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with no network request.
