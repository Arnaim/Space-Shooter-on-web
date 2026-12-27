# Void Shooter

A Phaser 3 arcade space shooter. The Rebirth development branch is being upgraded in milestones; Milestone 1 focuses on reliable controls, combat and scene lifecycle.

## Run locally

From the repository root, run `python3 -m http.server 8000` and open http://localhost:8000. The game uses Phaser 3.90.0 via jsDelivr, so the browser needs internet access for the library.

## Controls

- WASD or arrow keys: move.
- Hold Space: continuous fire.
- Mouse or touch: press and drag to steer and fire continuously.
- Esc or the on-screen pause button: pause or resume. Losing window focus pauses the game.
- Retry the same sector, choose another sector, or return to the menu after defeat.

## Combat

- Three hull points with a brief invulnerability period after damage.
- Scout, fighter and frigate enemies require one, two and three hits respectively.
- Asteroids can be destroyed with three hits.
- Sector difficulty changes enemy speed and spawn rate.

## Manual browser smoke test

1. Launch the game; verify sprites and music load without console errors.
2. Select each sector, move diagonally, hold fire and destroy different enemy types.
3. Try touch dragging, releasing outside the canvas, and pausing/resuming.
4. Take damage in quick succession; verify only one hull point is lost within the grace period.
5. Lose a run, retry the same sector repeatedly, and confirm audio and difficulty reset correctly.
6. Resize the browser and test on a real phone in landscape and portrait orientations.

## Credits

- **Sprites & VFX:** [FoozleCC](https://foozlecc.itch.io/)
- **Music:** [AlkaKrab](https://alkakrab.itch.io/)

No third-party asset packs were added in Milestone 1.
