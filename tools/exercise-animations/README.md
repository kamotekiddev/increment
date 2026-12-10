# Exercise animations

Generates one Lottie file per library exercise into `assets/exercise-animations/<slug>.json`.

The body is a solid stickman (no neck, no shoulders) built in 3D and drawn through one fixed 3/4 camera.
Each exercise is a short pose function `scene(p, breath)` where `p` runs from the start position (0) to the
turnaround (1). The baker samples one sweep of `p` plus a breathing hold, keeps only the keys that matter,
and time-remaps that sweep into three markers that every file shares:

| Marker     | Frames (60 fps) | What plays |
|------------|-----------------|------------|
| `rep`      | 0 – 144         | one rep at normal speed |
| `rep_slow` | 144 – 444       | one rep at a 3-1-1 tempo |
| `hold`     | 444 – 564       | the start position, breathing |

Files are baked in the light colours; `src/animations/theme.ts` swaps in the dark colours at runtime.

## Files

- `core.py` – camera, body, IK, equipment primitives
- `setups.py` – shared positions (lying, seated, standing, plank) and the exercise registry
- `bake.py` – samples a scene and writes Lottie (time-remapped precomp, markers)
- `ex_chest.py`, `ex_shoulders.py`, `ex_back.py`, `ex_arms.py`, `ex_legs.py`, `ex_core.py` – the 184 exercises
- `build.py` – bakes a module; `gallery.py` – renders a check sheet of every file
- `audit.py` – contact check: reports any hand or foot that misses its target (bar, handle, floor) by more than 0.5 cm, and any fixture that moves when it should stay put. Run it after changing a pose; only machine pads and levers that are meant to move should be listed.

## Use

```
pip install numpy
python3 build.py ex_chest --no-sheet          # bakes into ./out/
python3 build.py ex_arms --only=barbell-curl  # one exercise, with a contact sheet (needs playwright + lottie-web)
```

Copy `out/*.json` to `assets/exercise-animations/` and regenerate `src/animations/index.ts` if slugs change.
