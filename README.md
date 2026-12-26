# TenzzaDB Website

Zero-build bilingual (`EN` / `中文`) static website for **TenzzaDB** — *"PyTorch has CUDA. Now DuckDB has Tenzza."* — deployed via GitHub Pages. All assets (Inter webfont, light/dark red-panda mascot illustrations, CSS, and vanilla JS) ship directly in the repository with zero bundler or build step.

## Local Preview

Open `index.html` directly or serve from the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Visit <http://127.0.0.1:8000>. Hash routes link directly to each section: `#/`, `#/design`, `#/storage`, `#/example`, `#/performance`, `#/bench-hot`, `#/bench-m5`, `#/bench-v2`, `#/agents`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Bilingual (`data-en` / `data-zh`) content across all 5 views: Agent-Era hero, interactive Quickstart tabs (`DuckDB SQL`, `Python & Polars`, `AI Agent / MCP`) with honest working-today vs `Wave A (In Progress)` badges, 5 product pillars, 6-step AI Agent workflow timeline, architecture, VRAM & storage, examples, and empirically verified multi-GPU scoreboard |
| `styles.css` | Responsive layout, typography, light/dark theme tokens, and accessible tab/card/table styles |
| `site.js` | Hash routing, EN/中文 switcher, light/dark theme persistence, accessible keyboard-navigable Quickstart tabs, and clipboard copy controls |
| `mascot.webp`, `mascot-dark.webp` | Original TenzzaDB red-panda mascot artwork for light and dark themes |
| `inter-latin.woff2`, `FONT-LICENSE.txt` | Local Inter variable font and license text |

## Empirical Benchmark Provenance

Every numeric benchmark on the site is sourced strictly from verified `TenzzaLab/TenzzaDB` artifacts and live hardware runs (`tuned=no`, independent DuckDB 1.3.0 oracle verification), with planned Wave A/B capabilities explicitly labeled as targets:

- **ClickBench 100M Official (`99,997,497` rows, 43/43 queries, `tuned=no`)**:
  - AMD Instinct MI325X 256 GB (`ROCm 10.0`, genuine `drop_caches=3`): `benchmarks/clickbench/results/20261214/digitalocean-mi325x-256gb.json` (`10.47 s` cold / `0.196 s` hot / `452.76 QPS` / `7.84 GB` on disk).
  - NVIDIA H100 SXM5 80 GB (`CUDA 13.0`, genuine `drop_caches=3`): `benchmarks/clickbench/results/20261215/digitalocean-h100-80gb.json` (`20.39 s` cold / `0.291 s` hot / `323.28 QPS` / `7.84 GB` on disk).
  - NVIDIA RTX 4090 24 GB (`CUDA 13.1`, WSL2 warm OS cache): `benchmarks/clickbench/results/20261206/local-rtx4090-24gb.json` (`8.10 s` cold / `0.197 s` hot / `17.2 GB` persistent peak VRAM / `34.5×` faster hot total vs same-machine 32-core ClickHouse `6.780 s`).
  - AMD Instinct MI300X 192 GB (`ROCm 7.2.4`): `benchmarks/clickbench/results/20261206/digitalocean-mi300x-192gb.json` (`0.158207 s` in-memory hot = `3.28×` vs `intent-gizmosql 0.519 s`, `9.8×` vs 192-vCPU ClickHouse `1.545 s`) and durable `drop_caches=3` (`18.67 s` cold / `0.283 s` hot in `benchmarks/clickbench/README.md`).
  - NVIDIA H20 96 GB: `benchmarks/clickbench/results/20261206/autodl-h20-96gb.json` (`0.219 s` hot).
- **Generalization & v2 Push-Based Pipeline (RTX 4090 100M)**:
  - Official 4-worker concurrent `ClickBench/random/` report: `benchmarks/clickbench/results/20261206/random-vs-clickhouse-local-rtx4090.json` (`31.054 s` vs `49.379 s`, `1.59×` wall / `2.37×` shifted GM, widening `1.75× <= 2.0×`, `23/30` wins, `90/90` ok).
  - Committed v2 push-based pipeline verification: ClickBench 43Q `250.39 ms` (`tenzza_server` TSV 5×-min) / `256.54 ms` (Python 5×-min) at `git:aa38b26` (`257.33 ms` best-sum / `263.05 ms` median-sum, `0` fallbacks, `0` evictions, `0` host scalar rows at `git:f88fb7d`), Poison-Corpus Differential Fuzzer `54/54` PASS on CUDA (`git:eb4e125`, `DS=0` & `DS=1`, `11/11` `ctest`), and `TENZZA_DISABLE_SPECIALIZATIONS=1` verified.
- **Apple Silicon M5 Metal 4 (`macOS arm64`, UMA, `libtenzza_engine.dylib`, commit `2d686d6`)**:
  - `0` warnings under `-Werror`, exact `184` C ABI exports, `11/11` `ctest` PASS, `MTL_SHADER_VALIDATION=1` `3/3` new M5 regression tests PASS (`0` validation faults).
  - ClickBench 43Q @ 10M `4.74×` Total (`2.05×` Pure GM, `43/43` PASS, `CB_Q14 13.56 ms`); TPC-H SF10 `2.06×` Total / `2.42×` Pure GM (`Q21` `85.5–101.6 ms`, `22/22` PASS); Random 30Q @ 10M `30/30` PASS (`1.44×` Total / `2.06×` Pure GM, `R02` `DS=0` & `DS=1`).
