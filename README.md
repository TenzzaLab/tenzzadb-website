# TenzzaDB website

Source for <https://tenzzalab.github.io/tenzzadb-website/>, deployed with GitHub Pages straight from this repository. It is a single static page with no build step: `index.html`, `styles.css`, and `site.js`, plus a local Inter font and the mascot artwork.

## Preview locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000>. Append `?lang=zh` for the Chinese version.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page content. English text is inline; each translatable element carries its Chinese text in a `data-zh` attribute. |
| `styles.css` | Layout, light and dark themes, responsive breakpoints. |
| `site.js` | Language switch (remembered, or set with `?lang=`), theme switch, copy buttons, and redirects for old `#/...` links. |
| `mascot.webp`, `mascot-dark.webp` | Red panda artwork for the light and dark themes. |
| `og-card.png` | 1200×630 social preview image. |
| `inter-latin.woff2`, `FONT-LICENSE.txt` | Local Inter variable font and its license. |

## Where the numbers come from

Every number on the page must link to, or be traceable to, a result file in [`TenzzaLab/TenzzaDB`](https://github.com/TenzzaLab/TenzzaDB). When a result changes, update the page and the main repository's README together.

| Claim on the page | Source in `TenzzaLab/TenzzaDB` |
| --- | --- |
| ClickBench hot/cold/load, AMD MI325X | `benchmarks/clickbench/results/20261214/digitalocean-mi325x-256gb.json` |
| ClickBench hot/cold/load, NVIDIA H100 | `benchmarks/clickbench/results/20261215/digitalocean-h100-80gb.json` |
| ClickBench hot/cold, NVIDIA RTX 4090 (WSL2, warm page cache) | `benchmarks/clickbench/results/20261206/local-rtx4090-24gb.json` |
| "15×" vs DuckDB and "7.9×" vs ClickHouse | MI325X 0.196 s vs the public ClickBench hot runs of DuckDB (3.011 s) and ClickHouse (1.545 s) on 192 vCPU |
| Same-machine head to head (24× / 23.8× ClickBench hot run, 3.0× geomean, 28/30 unseen queries) | `benchmarks/clickbench/results/20261228/random-vs-clickhouse-local-rtx4090.json` |
| Other systems' ClickBench hot times | Public ClickBench leaderboard, fastest entry per system |

Platform status must match the "Supported platforms" table in the main README. Apple Silicon stays "In development" until a release-verified Metal build ships.
