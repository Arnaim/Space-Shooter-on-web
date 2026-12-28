# VOID SHOOTER — Rebirth

A Phaser 3 arcade space shooter with four game modes, three ships, boss encounters, Void Energy and local pilot progression. Rebirth 2.1 runs on GitHub Pages.

## Play on the web

https://arnaim.github.io/Space-Shooter-on-web/

The game supports mouse, keyboard and touch. On a phone, landscape orientation is recommended; use the fullscreen button when supported. Hold and drag to steer and fire, and tap Void Pulse when charged. Progress is saved per browser, not synchronized across devices. The game needs internet access to load Phaser and the site assets.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open http://localhost:8000. The game uses Phaser 3.90.0 via jsDelivr, so the browser needs internet access for the library.

## Controls

- WASD or arrow keys: move.
- Hold Space: continuous fire.
- Q or the on-screen Void Pulse button: spend 50 Void Energy to clear nearby hostile shots and deal area damage.
- Mouse or touch: press and drag to steer and fire continuously.
- Esc or the on-screen pause button: pause or resume. Losing window focus pauses the game.
- Retry the same sector, choose another sector, or return to the menu after defeat.

## Visual identity

- Original vector emblem and browser favicon.
- Cyan, purple and rose sector palettes, animated starfields and procedural planet illustrations.
- In-flight hull meter, score, timer and hostile count; post-run flight report.
- Engine trails, hit sparks, explosion particles and generated sound cues. The main menu audio toggle also mutes gameplay sounds.

## Combat

- Wraith: 2 hull, 1 shield, fast Pulse cannon; Vanguard: 3 hull, 1 shield, Tri-shot; Bastion: 4 hull, 2 shield, high-damage Rail cannon.
- Shields absorb hits first and recharge one point every 8.5 seconds without damage. Hits grant a short invulnerability period.
- Scout ships weave and fire downwards; fighters pursue horizontally and aim; frigates fire a three-projectile spread.
- Destroy enemies and asteroids to gain Void Energy (maximum 100). At 70 or more, firing cooldown is 25% shorter. Spend 50 on Void Pulse (190-pixel radius, clears hostile projectiles, deals 2 damage to nearby enemies). Pulse kills can earn energy back.
- Scout, fighter and frigate enemies require one, two and three hits respectively.
- Asteroids can be destroyed with three hits.
- Sector difficulty changes enemy speed and spawn rate.

## Campaign (Milestone 4)

- Three replayable story sectors: First Signal (Nebula Alpha), Into the Anomaly (Void Core), and Last Light (Nautolan Prime).
- Each mission has three timed formation waves, a Void Sentinel miniboss after wave two, and a final flagship after wave three.
- Final bosses have different projectile patterns and three health-dependent phases. Boss health and current objective appear on the HUD.
- Sector hazards: debris showers, gravity currents and telegraphed ion strikes.
- Defeat the flagship to win the mission, earn victory rewards (+100 CR and +75 XP in addition to normal rewards) and record the sector as cleared. All sectors remain accessible.
- Original boss sprites are generated locally; existing art and music remain intact.

## Pilot progression (Milestone 5)

- Local browser saves store credits, XP, pilot level, purchased upgrades, weapon licenses, achievements and lifetime statistics. No account required. If browser storage is unavailable, progression is session-only.
- Completed runs award credits (score / 10 rounded down + kills) and XP (score / 5 rounded down + 2 per kill). Levels increase every 250 XP. Rewards are applied once per ended run.
- Buy five ranks each of Ion thrusters, Shield capacitor, Weapon cycler and Void reservoir. Upgrade prices increase per rank. All ships remain available.
- Weapon licenses allow any ship to equip a purchased weapon; native weapons are free. Cycle the weapon selector in the hangar to equip it.
- Every 12 hostile kills, choose one of three randomly drawn temporary mutations. Flight pauses until a choice is made. These reset between runs.
- Nine achievements and lifetime records are shown in Pilot Progression. Retry preserves ship and weapon selections.
- Victory and sector clear records persist alongside the existing pilot save.

## Additional game modes (Milestone 6)

- Campaign: three story missions with waves, minibosses and flagships.
- Endless Survival: unlimited formation waves, with speed and spawn rate increasing every 20 active flight seconds, capped for performance.
- Boss Rush: the three flagships consecutively, without regular waves, hazards or asteroid spawns. Recover one shield point and 20 energy between bosses.
- Daily Challenge: one date-seeded sector per UTC day, fixed Vanguard and Tri-shot, no permanent upgrades. Seeded formation positions, enemy spawn/fire variation and mutation drafts; player actions can alter the actual encounter. Retries retain the selected date's seed.
- Each mode has its own runs, wins, high score, kills, time, best wave and boss count. Daily records retain the latest 90 played dates. These are local personal records, not online leaderboards. Legacy lifetime statistics and campaign clears are preserved.
- All modes grant normal progression rewards. Only campaign victories advance campaign sector completion.

## Rebirth 2.1 — combat feedback and atmosphere

- The flight HUD displays projectile damage, effective firing cooldown, movement speed and shield recovery time, plus active mutation stacks.
- Mutation cards preview exact before/after values; choosing one produces a confirmation and particle effect. Damage and speed mutations also change projectile or trail visuals.
- Sector visuals evolve between waves and boss encounters. The existing soundtrack changes by sector, miniboss/final boss, Boss Rush encounter and every third Endless wave. Audio uses existing Ogg loops with MP3 fallback; this may increase initial loading time on slow connections.
- Void Sentinel miniboss health now scales by sector: 30, 40 and 52 HP. Final boss health remains 48, 72 and 105 HP.
- Daily challenge balance changes with the game version, so earlier scores may reflect the previous miniboss balance.

## Manual browser smoke test

1. Launch the game; verify sprites and music load without console errors.
2. Select each sector, move diagonally, hold fire and destroy different enemy types.
3. Try touch dragging, releasing outside the canvas, and pausing/resuming.
4. Take damage in quick succession; verify only one hull point is lost within the grace period.
5. Lose a run, retry the same sector repeatedly, and confirm audio and difficulty reset correctly.
6. Test each ship and its weapon, shield recovery, energy thresholds, Void Pulse and retry loadout retention. Resize the browser and test on a real phone in landscape and portrait orientations.
7. Verify the logo, all three sector themes, hover/tap controls, hull bars, timer and hostile count, and the post-run report.
8. Toggle audio off and on; check that music and synthesized effects respect the setting.

9. Finish a run, check credits/XP and achievement rewards, buy an upgrade, reload the page, and confirm persistence.
10. Purchase a weapon license, equip it on another ship, and verify the weapon and retry selection.
11. Reach 12 hostile kills, select a mutation, and confirm flight resumes; verify temporary upgrades reset on retry.

12. Survive each wave, defeat the miniboss and flagship, check the three boss phases and hazard behavior, and confirm victory rewards and cleared-sector records.

13. Select each mode, confirm correct routing and retry, test endless scaling, defeat all three rush bosses, replay the same daily seed, and confirm separate mode records survive reload.

14. Check the stats and before/after values after each mutation, sector backgrounds and music switches, and miniboss health in each campaign sector.

## Credits

- **Sprites & VFX:** [FoozleCC](https://foozlecc.itch.io/)
- **Music:** [AlkaKrab](https://alkakrab.itch.io/)

No third-party asset packs were added in Milestones 1–5. The Rebirth emblem, procedural UI art, ship and projectile sprites, particles and synthesized cues are authored for this project.
