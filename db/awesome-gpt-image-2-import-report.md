# awesome-gpt-image-2 导入报告

- 生成日期：2026-06-17
- 模板抽取：15 条，来自 `docs/templates.md` 的 13 个大类与若干子模板。
- 案例抽取：65 条，从 `gallery-part-1.md` / `gallery-part-2.md` 解析到 358 条有效案例。
- 图片处理：`imageUrl` 统一指向后端本地资源代理 `/api/assets/awesome-gpt-image-2/images/case*.jpg`；当前仓库已内置入选案例实际引用的 65 张图片，位置为 `data/gallery/images`。
- 约束遵循：未接入 Seedream、积分、登录或支付；案例 prompt 按代码块内容原样保留，未做模板替换。

## 分类映射

| 目标分类 | 案例数 | 关联模板 |
| --- | ---: | --- |
| 图表与信息可视化 | 9 | 2. 信息图可视化模板 |
| 海报与排版 | 9 | 3. 基础海报版式模板<br>4. 运动商业 Campaign 海报模板<br>5. 概念字体海报模板 |
| UI与界面 | 8 | 1. 界面截图生成模板 |
| 品牌与标志 | 5 | 7. 品牌视觉方案模板 |
| 商品与电商 | 5 | 6. 电商商品主图模板 |
| 建筑与空间 | 5 | 8. 建筑与空间效果图模板 |
| 插画与艺术 | 5 | 10. 插画艺术创作模板 |
| 摄影与写实 | 5 | 9. 写实摄影模板 |
| 人物与角色 | 4 | 11. 人物角色设定模板 |
| 历史与古风题材 | 4 | 13. 历史古风题材模板 |
| 场景与叙事 | 4 | 12. 场景叙事图模板 |
| 文档与出版物 | 2 | 14. 文档出版版式模板 |

## 缺失与跳过情况

- 跳过案例：293 条。主要原因是 MVP0 首批展示规模控制，优先选取分类清晰、prompt 可复用、题材覆盖面较广的条目。
- 缺失 prompt：0 条。本次解析到的入选案例均含 prompt 代码块。
- 图片 alt 文案偶有 Markdown 不完整或被截断，已按 `case{id}.jpg` 的规律推导本地图片代理 URL。
- 原始来源行（如小红书号、X 链接）未新增到 JSON 字段，以保持与 MVP0 字段要求一致；`sourceUrl` 指向上游仓库原案例锚点。

## 产出文件

- `yaoai-studio-server/src/main/resources/data/templates.json`：15 条模板
- `yaoai-studio-server/src/main/resources/data/cases.json`：65 条案例
- `db/seed_prompt_templates.sql`：模板 SQL 可读备份
- `db/seed_prompt_cases.sql`：案例 SQL 可读备份
- `db/awesome-gpt-image-2-import-report.md`：本报告
