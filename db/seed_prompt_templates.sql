-- Seed prompt templates extracted from awesome-gpt-image-2.
-- Main application prefers resources/data/templates.json; this file is a readable backup.

INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (1, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-ui', 'MIT', 'UI与界面', '界面截图生成模板', '精选自 awesome-gpt-image-2 templates.md 的「UI与界面」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"产品类型","type":"text","required":true},{"name":"field2","label":"平台，如 iOS/Android/Web","type":"select","required":true,"options":["平台，如 iOS","Android","Web"]},{"name":"field3","label":"功能点A","type":"text","required":true},{"name":"field4","label":"功能点B","type":"text","required":true},{"name":"field5","label":"功能点C","type":"text","required":true},{"name":"field6","label":"极简/科技/拟物","type":"select","required":true,"options":["极简","科技","拟物"]},{"name":"field7","label":"颜色","type":"text","required":true},{"name":"field8","label":"顶部导航/双栏/卡片流","type":"select","required":true,"options":["顶部导航","双栏","卡片流"]},{"name":"field9","label":"9:16/16:9","type":"select","required":true,"options":["9:16","16:9"]}]', '为{{field1}}生成一张{{field2}}界面图。
核心功能：{{field3}}、{{field4}}、{{field5}}。
视觉风格：{{field6}}，主色{{field7}}，强调色{{field7}}。
布局：{{field8}}，信息层级清晰，留白充足。
输出：高保真UI截图，文字清晰可读，比例{{field9}}。', '- 不要给模糊指令：明确“平台 + 比例 + 布局”，否则模型会像个实习生一样乱排版。
- 强制文字锁定：要求“文字绝对可读，必须显示指定的中文”，避免出现乱码按钮和毫无意义的火星文。', 10, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (2, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-infographic', 'MIT', '图表与信息可视化', '信息图可视化模板', '精选自 awesome-gpt-image-2 templates.md 的「图表与信息可视化」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"主题","type":"text","required":true},{"name":"field2","label":"人群","type":"text","required":true},{"name":"field3","label":"3-5","type":"text","required":true},{"name":"field4","label":"流程图/对比图/关系图/时间线","type":"select","required":true,"options":["流程图","对比图","关系图","时间线"]},{"name":"field5","label":"专业报告/科普插画","type":"select","required":true,"options":["专业报告","科普插画"]},{"name":"field6","label":"颜色","type":"text","required":true},{"name":"field7","label":"浅色/深色","type":"select","required":true,"options":["浅色","深色"]}]', '生成{{field1}}信息图，目标读者为{{field2}}。
结构：标题区 + {{field3}}个模块（每模块含图标、短标题、1-2句说明）。
图表类型：{{field4}}。
风格：{{field5}}，主色{{field6}}，背景{{field7}}。
输出：信息层级清晰、可读性高的中文信息图。', '- 控制模块数量：强制定制“模块数量”和“图表类型”，能极大降低画面混乱和信息溢出。
- 文案克制：图表场景优先使用短句文案，千万不要把大段正文塞进画面里，模型不是排版工人。', 20, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (3, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-poster', 'MIT', '海报与排版', '基础海报版式模板', '精选自 awesome-gpt-image-2 templates.md 的「海报与排版」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"活动/产品/电影","type":"select","required":true,"options":["活动","产品","电影"]},{"name":"field2","label":"主题词","type":"text","required":true},{"name":"field3","label":"主体元素","type":"text","required":true},{"name":"field4","label":"标题","type":"text","required":true},{"name":"field5","label":"副标题","type":"text","required":true},{"name":"field6","label":"居中/左对齐/对角构图","type":"select","required":true,"options":["居中","左对齐","对角构图"]},{"name":"field7","label":"复古/未来/极简","type":"select","required":true,"options":["复古","未来","极简"]},{"name":"field8","label":"主色 + 辅色","type":"text","required":true},{"name":"field9","label":"情绪关键词","type":"text","required":true}]', '设计一张{{field1}}海报，主题为{{field2}}。
主视觉：{{field3}}，标题文案：{{field4}}，副标题：{{field5}}。
版式：{{field6}}，风格：{{field7}}。
色彩：{{field8}}，氛围：{{field9}}。
输出：可用于社媒传播的高分辨率海报。', '- 不要偷懒：写清“主视觉到底是什么玩意儿”，不要只丢一句“做一张海报”就指望出神图。
- 文案硬编码：主标题与副标题都要写死，否则模型会给你疯狂加戏，自动瞎编不知所云的文字。
- 运动海报先定结构：运动 Campaign 最容易变成杂乱拼贴，先锁定“单主视觉 / 三联画 / 数据涂鸦”再写主体和文案。
- 道具要当构图骨架：球拍、哑铃、球鞋这类道具最好指定角度、比例和位置，否则模型容易把它们画成普通背景装饰。
- 字体海报先锁标题：概念字体海报必须明确“标题必须拼写完全正确且成为主视觉”，否则很容易变成漂亮但不可读的字效图。
- 图像要和字互动：人物、物体或场景必须嵌入、遮挡、穿过或托起字形，只摆在旁边会像装饰素材。', 30, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (4, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-poster', 'MIT', '海报与排版', '运动商业 Campaign 海报模板', '精选自 awesome-gpt-image-2 templates.md 的「海报与排版」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"运动项目/健身品类","type":"select","required":true,"options":["运动项目","健身品类"]},{"name":"field2","label":"运动员/模特/产品道具","type":"select","required":true,"options":["运动员","模特","产品道具"]},{"name":"field3","label":"坐姿/冲刺/挥拍/力量动作","type":"select","required":true,"options":["坐姿","冲刺","挥拍","力量动作"]},{"name":"field4","label":"球拍/哑铃/球鞋/球衣","type":"select","required":true,"options":["球拍","哑铃","球鞋","球衣"]},{"name":"field5","label":"单张强主视觉/三联画/数据涂鸦海报","type":"select","required":true,"options":["单张强主视觉","三联画","数据涂鸦海报"]},{"name":"field6","label":"主标题","type":"text","required":true},{"name":"field7","label":"短句/数据/精神口号","type":"select","required":true,"options":["短句","数据","精神口号"]},{"name":"field8","label":"主色+辅助色","type":"text","required":true}]', '设计一张{{field1}}商业 Campaign 海报。
主体：{{field2}}，姿态：{{field3}}。
核心道具：{{field4}}，以夸张比例或对角构图成为视觉锚点。
版式：{{field5}}。
大字标题："{{field6}}"，辅助文案："{{field7}}"。
视觉风格：高端运动品牌广告，强光影，反光地面，干净构图，品牌化配色{{field8}}。
约束：主体清晰，文字可读，色调统一，不要杂乱拼贴，不要生成错误运动器材。
输出：1:1 或 4:5，适合社媒传播的运动商业视觉。', '- 不要偷懒：写清“主视觉到底是什么玩意儿”，不要只丢一句“做一张海报”就指望出神图。
- 文案硬编码：主标题与副标题都要写死，否则模型会给你疯狂加戏，自动瞎编不知所云的文字。
- 运动海报先定结构：运动 Campaign 最容易变成杂乱拼贴，先锁定“单主视觉 / 三联画 / 数据涂鸦”再写主体和文案。
- 道具要当构图骨架：球拍、哑铃、球鞋这类道具最好指定角度、比例和位置，否则模型容易把它们画成普通背景装饰。
- 字体海报先锁标题：概念字体海报必须明确“标题必须拼写完全正确且成为主视觉”，否则很容易变成漂亮但不可读的字效图。
- 图像要和字互动：人物、物体或场景必须嵌入、遮挡、穿过或托起字形，只摆在旁边会像装饰素材。', 40, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (5, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-poster', 'MIT', '海报与排版', '概念字体海报模板', '精选自 awesome-gpt-image-2 templates.md 的「海报与排版」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"标题/词语/短句","type":"select","required":true,"options":["标题","词语","短句"]}]', 'Create ONE finished premium conceptual typography poster for the exact title:

"{{field1}}"

Single poster only. No moodboard, grid, presentation board, mockup, captions, prompt text, process sheet, or sample labels.

The title must be the dominant visual structure of the poster: huge, readable, powerful, and spelled exactly. Do not translate, shorten, replace, or misspell it. Do not add other large readable text.

Silently interpret the title''s meaning, mood, cultural aura, symbolic associations, psychological tension, and visual rhythm. Turn that interpretation into one strong visual metaphor.

Typography is the hero. Design custom-looking letterforms whose weight, width, contrast, spacing, rhythm, distortion, negative space, edge quality, and ink texture express the temperament of the title. The type should feel intentionally designed, not like a default font.

If the title refers to a widely known person, make a large editorial portrait or half-body figure a major visual presence, occupying roughly 40%-70% of the composition. The figure should interact with the typography: overlapping the letters, emerging from them, being framed by them, casting shadows on them, breaking through them, or being partially hidden behind them.

For abstract or non-person titles, use a human figure, landscape, object, or atmospheric setting only when it strengthens the meaning. It must interact with the typography and deepen the concept, not decorate it.

Use a restrained 4-6 color system matched to the theme: dominant background color, primary typography color, figure / landscape tone, emotional accent color, muted support color, and subtle paper / ink texture tone.

Composition style: high-end editorial poster, museum-quality graphic design, dramatic scale, strong hierarchy, few elements, intelligent whitespace, bold flat color areas, sharp cropping, silkscreen / lithograph / risograph grain, paper fibers, subtle ink imperfections, refined visual tension.

Avoid generic word art, glossy 3D lettering, random icons, stock-photo realism, cluttered collage, excessive grunge, tourist clichés, official logos, copied slogans, copied campaign aesthetics, unrelated text, and misspelled typography.', '- 不要偷懒：写清“主视觉到底是什么玩意儿”，不要只丢一句“做一张海报”就指望出神图。
- 文案硬编码：主标题与副标题都要写死，否则模型会给你疯狂加戏，自动瞎编不知所云的文字。
- 运动海报先定结构：运动 Campaign 最容易变成杂乱拼贴，先锁定“单主视觉 / 三联画 / 数据涂鸦”再写主体和文案。
- 道具要当构图骨架：球拍、哑铃、球鞋这类道具最好指定角度、比例和位置，否则模型容易把它们画成普通背景装饰。
- 字体海报先锁标题：概念字体海报必须明确“标题必须拼写完全正确且成为主视觉”，否则很容易变成漂亮但不可读的字效图。
- 图像要和字互动：人物、物体或场景必须嵌入、遮挡、穿过或托起字形，只摆在旁边会像装饰素材。', 50, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (6, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-ecommerce', 'MIT', '商品与电商', '电商商品主图模板', '精选自 awesome-gpt-image-2 templates.md 的「商品与电商」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"商品名","type":"text","required":true},{"name":"field2","label":"卖点1","type":"text","required":true},{"name":"field3","label":"卖点2","type":"text","required":true},{"name":"field4","label":"纯色棚拍/生活方式场景","type":"select","required":true,"options":["纯色棚拍","生活方式场景"]},{"name":"field5","label":"特写/半身/全景","type":"select","required":true,"options":["特写","半身","全景"]},{"name":"field6","label":"材质关键词","type":"text","required":true},{"name":"field7","label":"柔光/侧光/轮廓光","type":"select","required":true,"options":["柔光","侧光","轮廓光"]},{"name":"field8","label":"价格角标/卖点icon/促销文案","type":"select","required":true,"options":["价格角标","卖点icon","促销文案"]}]', '生成{{field1}}电商主图，卖点为{{field2}}、{{field3}}。
场景：{{field4}}，镜头：{{field5}}。
材质细节：{{field6}}，灯光：{{field7}}。
附加元素：{{field8}}。
输出：电商平台可直接使用的商品展示图。', '- 材质和光影是灵魂：一定要堆叠材质（如“磨砂质感”）和灯光（如“轮廓光”）的关键词，商品图一旦没有光影，立刻变成地摊货。
- 别把促销贴满全屏：文案只给核心的 1-2 句（如“新品上市”），字多了画面就毁了。
- 先分析再出图：美妆推荐类不要直接让模型摆色号，先要求它分析肤色、气质、唇部基础，再把结论映射到色号推荐。
- 品牌只做点缀：品牌调性应该体现在细线、强调色、字体气质和光影里，不要把 logo 或大色块铺满画面。
- 试色矩阵要锁定同一张脸：明确“同一张脸，仅唇色变化”，否则模型容易把每个色号都画成不同的人。', 60, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (7, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-brand', 'MIT', '品牌与标志', '品牌视觉方案模板', '精选自 awesome-gpt-image-2 templates.md 的「品牌与标志」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"品牌名","type":"text","required":true},{"name":"field2","label":"关键词1","type":"text","required":true},{"name":"field3","label":"关键词2","type":"text","required":true},{"name":"field4","label":"关键词3","type":"text","required":true},{"name":"field5","label":"几何/字标/图形","type":"select","required":true,"options":["几何","字标","图形"]},{"name":"field6","label":"现代/高级/亲和","type":"select","required":true,"options":["现代","高级","亲和"]},{"name":"field7","label":"行业","type":"text","required":true},{"name":"field8","label":"受众","type":"text","required":true}]', '为{{field1}}设计品牌视觉方案。
品牌关键词：{{field2}}、{{field3}}、{{field4}}。
包含：Logo方向{{field5}}、辅助图形、主辅色、应用示意。
风格：{{field6}}，行业：{{field7}}，受众：{{field8}}。
输出：统一风格的品牌识别视觉图。', '- 做减法：先定义品牌关键词，再要求视觉输出，结果更统一。别让它画“一条喷火的龙缠绕在长城的柱子上还带着闪电”，那不叫 Logo，那叫插画。
- 强制背景：必须强调“纯白背景（Pure White Background）”，方便后期抠图。
- 先做品牌战略再画 Logo：如果缺少目标受众、竞争对手和情绪目标，Logo 很容易只是漂亮图形，无法解释为什么适合这个品牌。
- Logo 必须看应用场景：要求同时展示名片、App 图标、网站、广告牌等触点，能快速发现缩小后不可读、横竖比例不适配等问题。
- 品牌手册要写禁用规则：除了给颜色和字体，也要写“不要怎么用”，否则后续延展很容易把统一性弄丢。', 70, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (8, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-architecture', 'MIT', '建筑与空间', '建筑与空间效果图模板', '精选自 awesome-gpt-image-2 templates.md 的「建筑与空间」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"空间类型","type":"text","required":true},{"name":"field2","label":"用途","type":"text","required":true},{"name":"field3","label":"现代简约/工业/新中式","type":"select","required":true,"options":["现代简约","工业","新中式"]},{"name":"field4","label":"木/石/金属/玻璃","type":"select","required":true,"options":["木","石","金属","玻璃"]},{"name":"field5","label":"开敞/分区","type":"select","required":true,"options":["开敞","分区"]},{"name":"field6","label":"主通道说明","type":"text","required":true},{"name":"field7","label":"自然采光/人工照明方案","type":"select","required":true,"options":["自然采光","人工照明方案"]},{"name":"field8","label":"白天/夜景","type":"select","required":true,"options":["白天","夜景"]}]', '生成{{field1}}设计效果图，功能定位为{{field2}}。
风格：{{field3}}，材质：{{field4}}。
空间结构：{{field5}}，动线：{{field6}}。
光线：{{field7}}，时间：{{field8}}。
输出：写实建筑空间渲染图。', '- 控制视角：建筑图最容易翻车的就是透视变形。用“Eye-level perspective（人眼视角）”能压住它。
- 冷暖对比：室外的冷光（蓝/灰）和室内的暖光（黄/橙）搭配，是提升空间高级感的作弊码。', 80, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (9, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-photography', 'MIT', '摄影与写实', '写实摄影模板', '精选自 awesome-gpt-image-2 templates.md 的「摄影与写实」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"人物/物品/街景","type":"select","required":true,"options":["人物","物品","街景"]},{"name":"field2","label":"地点","type":"text","required":true},{"name":"field3","label":"35mm/85mm","type":"select","required":true,"options":["35mm","85mm"]},{"name":"field4","label":"浅景深/深景深","type":"select","required":true,"options":["浅景深","深景深"]},{"name":"field5","label":"纪实/电影感","type":"select","required":true,"options":["纪实","电影感"]},{"name":"field6","label":"自然光/夜景霓虹/逆光","type":"select","required":true,"options":["自然光","夜景霓虹","逆光"]},{"name":"field7","label":"情绪词","type":"text","required":true},{"name":"field8","label":"肤质/材质/颗粒感","type":"select","required":true,"options":["肤质","材质","颗粒感"]}]', '拍摄主题：{{field1}}，场景为{{field2}}。
摄影参数风格：{{field3}}，{{field4}}，{{field5}}。
光线：{{field6}}，情绪：{{field7}}。
细节要求：{{field8}}。
输出：高写实摄影风格图像。', '- 加点瑕疵：AI 画的人太完美了，反而像假人。加入“皮肤纹理（skin pores）”、“雀斑”、“轻微胶片颗粒（film grain）”，真实感瞬间拉满。
- 用参数说话：用 `f/1.4` 代替“浅景深”，用 `50mm` 代替“半身照”，大模型吃这套。', 90, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (10, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-illustration', 'MIT', '插画与艺术', '插画艺术创作模板', '精选自 awesome-gpt-image-2 templates.md 的「插画与艺术」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"题材","type":"text","required":true},{"name":"field2","label":"角色/主体","type":"select","required":true,"options":["角色","主体"]},{"name":"field3","label":"日漫/水彩/扁平/厚涂","type":"select","required":true,"options":["日漫","水彩","扁平","厚涂"]},{"name":"field4","label":"细腻/粗犷","type":"select","required":true,"options":["细腻","粗犷"]},{"name":"field5","label":"配色方案","type":"text","required":true},{"name":"field6","label":"简洁/复杂场景","type":"select","required":true,"options":["简洁","复杂场景"]},{"name":"field7","label":"近景/中景/远景","type":"select","required":true,"options":["近景","中景","远景"]},{"name":"field8","label":"细节","type":"text","required":true}]', '创作{{field1}}插画，主角为{{field2}}。
画风：{{field3}}，线条：{{field4}}。
配色：{{field5}}，背景：{{field6}}。
构图：{{field7}}，重点表现{{field8}}。
输出：可用于封面或社媒发布的高质量插画。', '- 锁定笔触：插画如果不限制笔触（如“厚涂”、“水彩晕染”），它通常会给你一种毫无灵魂的 AI 默认塑料风。
- 慎用大师名：提大师名字很爽，但容易被模型原样照搬其代表作的构图。建议提取大师的特征（如“梵高的旋转星空笔触”），而不是直接写大师名。', 100, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (11, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-character', 'MIT', '人物与角色', '人物角色设定模板', '精选自 awesome-gpt-image-2 templates.md 的「人物与角色」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"角色身份","type":"text","required":true},{"name":"field2","label":"年龄/发型/服饰/配件","type":"select","required":true,"options":["年龄","发型","服饰","配件"]},{"name":"field3","label":"关键词","type":"text","required":true},{"name":"field4","label":"站姿/动态动作","type":"select","required":true,"options":["站姿","动态动作"]},{"name":"field5","label":"情绪","type":"text","required":true},{"name":"field6","label":"时代/阵营/职业","type":"select","required":true,"options":["时代","阵营","职业"]},{"name":"field7","label":"元素","type":"text","required":true}]', '设计{{field1}}角色设定图。
外观：{{field2}}，性格：{{field3}}。
姿态：{{field4}}，表情：{{field5}}。
世界观：{{field6}}，标志性元素：{{field7}}。
输出：角色主视图 + 风格统一的人设图。', '- 拆解五官：不要只写“很美的女孩”，大模型不知道你的审美标准。拆解成“桃花眼、高鼻梁、野生眉”。
- 服装材质：写清衣服的材质（如“丝绸”、“机能防风面料”），能让角色立刻变得立体。
- 动作表要锁网格：动作分解图必须明确面板数量、编号、每格结构，否则模型会把步骤挤成一张杂乱说明图。
- 角色一致性前置：动作序列越长越容易换脸换衣服，要把“同一角色、同一服装、同比例”写在动作列表之前。', 110, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (12, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-scene', 'MIT', '场景与叙事', '场景叙事图模板', '精选自 awesome-gpt-image-2 templates.md 的「场景与叙事」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"故事主题","type":"text","required":true},{"name":"field2","label":"时间+地点","type":"text","required":true},{"name":"field3","label":"事件描述","type":"text","required":true},{"name":"field4","label":"角色","type":"text","required":true},{"name":"field5","label":"冲突","type":"text","required":true},{"name":"field6","label":"广角建立镜头/中景叙事/特写","type":"select","required":true,"options":["广角建立镜头","中景叙事","特写"]},{"name":"field7","label":"紧张/温暖/悬疑","type":"select","required":true,"options":["紧张","温暖","悬疑"]},{"name":"field8","label":"冷/暖/高反差","type":"select","required":true,"options":["冷","暖","高反差"]}]', '生成{{field1}}场景图，发生在{{field2}}。
主事件：{{field3}}，主角：{{field4}}，冲突点：{{field5}}。
镜头语言：{{field6}}。
氛围：{{field7}}，色调：{{field8}}。
输出：具备叙事张力的场景概念图。', '- 要有“动词”：叙事图最怕画成风景明信片。一定要写“事件”（如“正在崩塌”、“刚点燃火把”），让画面动起来。
- 镜头语言：使用“Low angle shot（低角度仰拍）”或“Dutch angle（倾斜镜头）”来增加戏剧冲突。', 120, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (13, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-history', 'MIT', '历史与古风题材', '历史古风题材模板', '精选自 awesome-gpt-image-2 templates.md 的「历史与古风题材」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"朝代/古风设定","type":"select","required":true,"options":["朝代","古风设定"]},{"name":"field2","label":"主题","type":"text","required":true},{"name":"field3","label":"身份/服饰/器物","type":"select","required":true,"options":["身份","服饰","器物"]},{"name":"field4","label":"宫廷/市井/山水","type":"select","required":true,"options":["宫廷","市井","山水"]},{"name":"field5","label":"工笔/写意/影视写实","type":"select","required":true,"options":["工笔","写意","影视写实"]},{"name":"field6","label":"色调","type":"text","required":true},{"name":"field7","label":"纹样/礼制/建筑要素","type":"select","required":true,"options":["纹样","礼制","建筑要素"]}]', '生成{{field1}}题材画面，主题为{{field2}}。
人物：{{field3}}，场景：{{field4}}。
美术风格：{{field5}}，色调：{{field6}}。
文化细节：{{field7}}。
输出：历史氛围准确的古风题材图。', '- 拒绝大杂烩：明确朝代（唐/宋/明），否则大模型会给你画出一个穿着和服、拿着清朝折扇在唐朝宫殿里的人。
- 强制排雷：一定要加上“禁用现代元素（No modern elements）”，防止古风美女手里突然多出一杯星巴克。', 130, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (14, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-document', 'MIT', '文档与出版物', '文档出版版式模板', '精选自 awesome-gpt-image-2 templates.md 的「文档与出版物」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"文档类型，如菜单/杂志内页/报纸版式","type":"select","required":true,"options":["文档类型，如菜单","杂志内页","报纸版式"]},{"name":"field2","label":"栏数/页边距/标题层级","type":"select","required":true,"options":["栏数","页边距","标题层级"]},{"name":"field3","label":"封面区/正文区/图表区/脚注","type":"select","required":true,"options":["封面区","正文区","图表区","脚注"]},{"name":"field4","label":"衬线/无衬线","type":"select","required":true,"options":["衬线","无衬线"]},{"name":"field5","label":"配色方案","type":"text","required":true}]', '制作{{field1}}。
版面结构：{{field2}}。
内容模块：{{field3}}。
字体风格：{{field4}}，配色：{{field5}}。
输出：可读性强、版式规范的出版物视觉稿。', '- 结构优先：明确“栏数（columns）”和“留白（margins）”比堆砌风格词更重要。
- 放弃全文：不要指望大模型能排出一整页毫无错字的正文，让它用“模拟文本（Simulated text blocks）”填充正文，只写死大标题。', 140, 1);
INSERT INTO prompt_template (id, source_name, source_url, license_text, category, name, description, form_fields, prompt_tpl, pitfalls, sort_order, enabled) VALUES (15, 'awesome-gpt-image-2', 'https://github.com/canghe/awesome-gpt-image-2/blob/main/docs/templates.md#tpl-other', 'MIT', '其他应用场景', '通用图像任务模板', '精选自 awesome-gpt-image-2 templates.md 的「其他应用场景」模板，已整理为 MVP0 表单字段。', '[{"name":"field1","label":"你要生成的内容类型","type":"text","required":true},{"name":"field2","label":"主体","type":"text","required":true},{"name":"field3","label":"场景","type":"text","required":true},{"name":"field4","label":"风格","type":"text","required":true},{"name":"field5","label":"配色","type":"text","required":true},{"name":"field6","label":"高清/4K","type":"select","required":true,"options":["高清","4K"]},{"name":"field7","label":"比例","type":"text","required":true},{"name":"field8","label":"构图方式","type":"text","required":true},{"name":"field9","label":"用途","type":"text","required":true},{"name":"field10","label":"核心信息","type":"text","required":true}]', '任务目标：{{field1}}。
输入约束：主体{{field2}}，场景{{field3}}，风格{{field4}}，色彩{{field5}}。
质量约束：清晰度{{field6}}，比例{{field7}}，构图{{field8}}。
输出约束：用于{{field9}}，需突出{{field10}}。
请输出一版主方案 + 一版备选方案。', '- 先说干嘛的：一上来先写“任务目标和用途”，让模型建立全局上下文，再写视觉细节。
- A/B 测试：通用场景建议在 prompt 里要求“一次生成主方案 + 备选方案”，方便你直接挑好的。', 150, 1);
