# EvoLab
A browser-based artificial life laboratory for watching inherited behavioral and physical traits change in a spatial ecosystem. Run a seeded habitat, inspect individual organisms, and compare replicated experiments.

**[Open the live laboratory](https://alinazariii.github.io/evolab/)**

![EvoLab desktop observatory](docs/desktop.png)

## Run locally
Requires a current Node.js runtime and Python 3 for the development server. The simulator has no runtime package dependencies.

~~~sh
npm start
# Open http://localhost:8000
npm test
npm run build
npm run experiment -- 1000 5
node scripts/bench.js
~~~

The build creates a static distribution in dist/. The experiment command takes a tick count and a seed count, runs each protocol, and writes endpoint data and sample standard deviations to docs/. The published comparison uses 1,000 ticks and five seeds. Browser QA uses Playwright with Chrome installed, a local server on port 8153, and node scripts/browser.cjs (override EVOLAB_URL for other servers).

## Explore
- [User guide and experimental designs](docs/USER_GUIDE.md)
- [Model, energy accounting and retention limits](docs/MODEL.md)
- [Research and design rationale](docs/RESEARCH.md)
- [Replicated results](docs/EXPERIMENTS.md) and [raw measurements](docs/results.csv)
- [Measured engine benchmark and long run](docs/benchmark.txt)
- [Progress and limitations](PROGRESS.md)

The same JavaScript engine powers the worker and the headless runner. Native ES modules and Canvas avoid a runtime toolchain. A Rust/Wasm engine would add a compilation boundary and React would add a rendering dependency; neither is needed for the current model. Scientific interpretation depends on the specified update order, resource budget and finite pedigree window.
