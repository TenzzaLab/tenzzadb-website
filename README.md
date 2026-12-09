# TenzzaDB website

TenzzaDB 宣传站。页面包含中英文查询示例、执行架构和两组 ClickBench 性能对照。网站是静态页面，可直接打开 `index.html`，也可以在本机运行：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 <http://127.0.0.1:8000>。无需安装依赖或构建。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 页面内容、示例代码、双语文案和图表数值 |
| `styles.css` | 桌面和移动端样式 |
| `site.js` | 语言切换、步骤导航和基准测试标签 |
| `gpu-art.js` | 首页 GPU 芯片示意图 |

## 更新数据

当前文案与数字取自 [TenzzaDB README，版本 379c128](https://github.com/TenzzaLab/TenzzaDB/blob/379c128/README.md)。维护者可在原仓库核对测量条件。修改结果时，同时更新首页摘要、对应图表、图轴和两种语言的测试说明。网页展示文档中的示例状态，数据库引擎在其部署环境中执行查询。
