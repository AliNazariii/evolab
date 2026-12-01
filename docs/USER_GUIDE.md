# Using the observatory
The simulation starts automatically with seed 42. Click Pause, then click a swimmer or use Select a living organism. Track organism centers the camera on it. Drag to pan, use + or − to zoom and Fit to reset the camera. Step advances one tick. Changing speed changes the number of fixed steps per worker update.

Use Configure experiment to choose a protocol, change parameters, import or export settings, or repeat the current seed. Start experiment replaces the active habitat. Save state downloads the complete continuation state. Restore state pauses at the saved tick. Export measurements downloads the retained time series. Compare displays measurements from the bundled headless experiments.

## Experimental design
Each preset in site/lib/presets.js contains its exact overrides, scientific question and directional hypothesis. All treatments use the stable protocol as their control (for the stable protocol compare initial and final observations). Use identical seed sets across treatments. Between-seed variation includes drift, founder variation and different ecological histories.

| Treatment | Independent variable | Dependent variable and interpretation | Limitation |
|---|---|---|---|
| Stable habitat | Time | Track population, mean size and diversity across generations | Founder effects persist |
| Scarce resources | Renewal 0.004 | Compare final abundance with baseline | Renewal and realized consumption differ |
| Rich resources | Renewal 0.032 | Check whether abundance rises | Endpoint need not equal equilibrium |
| Mixed diets | Enable attack and reduced plant assimilation | Compare mean diet and attacks | This bundles two changes |
| Climate shift | Warming at tick 300 | Compare abundance before/after and against baseline | This is one abrupt perturbation |
| Divided habitat | Impassable central strip | Compare trait variation and spatial separation | Barrier also removes food area |
| High mutation | Per-locus probability 0.32 versus 0.055 | Compare trait variance | Mutations are bounded and fixation is possible |
| Bottleneck | Random 90% cull at tick 300 among preexisting agents | Compare family loss and abundance recovery | Newborns enter after the cull |

An outcome consistent with a hypothesis still admits other mechanisms. Inspect replicated distributions before attributing a change to selection.
