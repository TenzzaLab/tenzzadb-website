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

设计参考 [GenDB-V](https://genlang-v.github.io/GenDB-V/)。项目说明与测量值来自 [TenzzaDB README 的 379c128 版本](https://github.com/TenzzaLab/TenzzaDB/blob/379c128/README.md)。更新数据时请同步检查首页与性能页的两种语言、硬件、负载和计时条件。
