# Verdant Vale — a tiny gardening game

![Competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![Rank](https://make.fun/badge/veneraxyz/best-gardening-game-20261201-2200-entry-v1/rank.svg)
![Reward](https://make.fun/badge/veneraxyz/best-gardening-game-20261201-2200-entry-v1/reward.svg)

Verdant Vale is an original, hand-drawn Canvas 2D gardening game. You tend a
6×4 grid of soil beds through a 28-day year of four seasons, planting seeds,
watering with the can in hand, and harvesting ripe crops to sell for coins.

## How to play

- **Click a bed** to use the tool in hand: plant the picked seed, water with
  the watering can, or harvest a ripe crop into your basket.
- **Tools:** Plant (key `1`), Watering Can (key `2`), Harvest (key `3`).
- **Seeds:** click Pick in the Seed Pouch (or keys `Q W E R T Y`), buy more
  with the Buy button (or `B` for the picked seed).
- **End Day** (button or key `N`): crops grow overnight, soil dries by one
  drop, and the calendar advances.
- **Sell** the whole harvest basket from the side panel at today's prices.

## Mechanics

- **Soil moisture (0–3 drops)** carries between days. Watering soaks a bed to
  3 drops; each night every bed dries one step. Watered crops grow at full
  speed, dry crops creep at quarter speed — watering ahead is a real plan.
  Dry beds show it: pale cracked soil, a wilting plant and a red DRY tag;
  soaked beds are dark and glossy.
- **Growth stages:** Seed → Sprout → Growing → Mature → Harvestable, each
  drawn distinctly per crop with a progress bar and stage label on the bed.
  Every bed also carries a days-to-ready pill (counted at today's season
  rate and the bed's own water rate, so a dry bed visibly costs days), and
  crops favoured by the current season wear a gold star on the bed and a
  ★ +30% tag in the Seed Pouch, where their boosted sell price is shown.
- **Seasons:** Spring, Summer, Autumn and Winter, 7 days each, shown on the
  on-screen calendar strip with today highlighted. Each season favours two
  crops: they grow 60% faster and sell for 30% more. Winter favours only the
  roots — everything else crawls, so what you plant is a bet on the calendar.

## Crops

| Crop | Grows in | Seed cost | Base sell price | Favoured season |
| --- | --- | --- | --- | --- |
| Ember Radish | 2 days | 4 | 11 | Spring |
| Amber Carrot | 3 days | 6 | 19 | Spring |
| Sunburst Tomato | 4 days | 10 | 34 | Summer |
| Moon Pumpkin | 6 days | 14 | 58 | Autumn |
| Crystal Melon | 7 days | 22 | 96 | Summer |
| Starvine Fruit | 9 days | 30 | 155 | Autumn |

Quick roots pay small and fast; the Starvine Fruit takes over a week but pays
like a treasure chest — if you planted it before its season arrived.

## Running it

Open `game/index.html` in a desktop browser (static files, no network, no
build). For screenshots, `game/index.html?demo=spring|summer|autumn|winter`
starts from a pre-grown garden rendered by the game's own code. The four
demo states are one and the same garden across the year — the same beds
hold the same crops — so the shots read as a story: the carrot watered in
spring is ripe in summer, and the slow pumpkin, melon and Starvine beds
planted in spring pay off in autumn.
`node main.ts` copies the game and screenshots to the output directory and
writes `dossier.json`.
