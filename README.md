# TenzzaDB website

TenzzaDB 的中英双语项目网站包含首页、系统设计、显存缓存、SQL 查询示例和性能评测。静态资源全部随仓库提供，直接用浏览器打开 `index.html` 即可预览。也可以在仓库根目录启动本机服务：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8000>。站点使用片段路由，专题链接可以直接分享，如 `/#/performance`。示例展示文档记录的状态字段。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 五个页面的中英文内容、基准数据与代码示例 |
| `styles.css` | 响应式布局、字体及浅色和深色主题 |
| `site.js` | 页面切换、显示偏好和示例交互 |
| `mascot.webp`、`mascot-dark.webp` | 浅色与深色主题下的 TenzzaDB 原创小熊猫主视觉 |
| `inter-latin.woff2`、`FONT-LICENSE.txt` | 随站点提供的 Inter 字体和授权文本 |

设计参考 [GenDB-V](https://genlang-v.github.io/GenDB-V/)。评测数据已按 [TenzzaDB 的 65f1991 版本](https://github.com/TenzzaLab/TenzzaDB/blob/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/README.zh-CN.md) 核对。

性能页的并发对比采用 [ClickBench/random 同机报告](https://github.com/TenzzaLab/TenzzaDB/blob/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/benchmarks/clickbench/results/20261206/random-vs-clickhouse-local-rtx4090.json) 的整组实际耗时。性能页的单卡热查询数据来自 [12 月 6 日的三款 GPU](https://github.com/TenzzaLab/TenzzaDB/tree/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/benchmarks/clickbench/results/20261206) 和 [12 月 13 日的 H100 SXM5 与 MI325X](https://github.com/TenzzaLab/TenzzaDB/tree/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/benchmarks/clickbench/results/20261213)。按[评测方法](https://github.com/TenzzaLab/TenzzaDB/blob/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/docs/benchmarks.md)对每条查询取第 2、3 次运行的较短耗时，汇总 43 条后四舍五入至毫秒。

首页对比[一张 MI300X 的实测结果](https://github.com/TenzzaLab/TenzzaDB/blob/65f19914cce250325845e75c0cc9c2ddcf3b2eeb/benchmarks/clickbench/results/20261206/digitalocean-mi300x-192gb.json)与 [intent-gizmosql 的公开记录](https://github.com/ClickHouse/ClickBench/blob/feabec2f50ce6b5c6ad3f787781592cf0b785903/intent-gizmosql/results/20261012/c8g.metal-48xl.json)。[2026-12-13 的 ClickBench 数据](https://github.com/ClickHouse/ClickBench/blob/feabec2f50ce6b5c6ad3f787781592cf0b785903/data.generated.js)中，排除模拟数据和缺失热运行的记录，逐条取后两次耗时较小值再对 43 条求和，得到 1,278 份完整结果。最低为 0.519 秒，来自默认隐藏的 [Joke 类调优记录](https://github.com/ClickHouse/ClickBench/blob/feabec2f50ce6b5c6ad3f787781592cf0b785903/intent-gizmosql/template.json#L4-L5)。另一项对比沿用项目 README 引用的 [2026-12-05 ClickHouse 记录](https://github.com/ClickHouse/ClickBench/blob/feabec2f50ce6b5c6ad3f787781592cf0b785903/clickhouse/results/20261205/c8g.metal-48xl.json)，总耗时 1.545 秒。以 TenzzaDB 实测的 0.158207 秒为分母，两个加速比分别为 3.28× 和 9.8×。三组测试的硬件配置不同，[官方热榜计分](https://github.com/ClickHouse/ClickBench/blob/feabec2f50ce6b5c6ad3f787781592cf0b785903/index.html#L1297-L1327)采用几何平均值。更新时需重新核对参考项、日期、分类和未舍入总耗时。
