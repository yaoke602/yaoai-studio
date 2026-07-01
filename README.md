# YaoAI Studio

YaoAI Studio 是一个面向 AI 生图工作流的轻量创作台。当前 MVP 聚焦三件事：输入提示词快速生成图片、复用 `awesome-gpt-image-2` 的提示词模板和案例画廊、回看自己的生成记录。

![YaoAI Studio home](docs/images/yaoai-studio-home.png)

## 当前范围

注册地址：https://platform.agnes-ai.com/

- Agnes 文生图接入，支持 OpenAI 兼容风格的远程图片生成接口。
- `awesome-gpt-image-2` 提示词模板和 65 个精选案例。
- 仓库内置案例图片，通过后端代理 `/api/assets/awesome-gpt-image-2/images/{file}` 访问。
- 本地访客级生成记录，无登录、无积分、无支付。
- Seedream、图生图、TOS 云存储、生视频和 Agent 对话驱动留到后续迭代。

## 技术栈

- 后端：Java 17, Spring Boot 3, Maven, JDBC
- 前端：Vue 3, Vite, Pinia, Vitest, lucide-vue-next
- 数据库：MySQL 8，本地开发可用 H2
- 部署基础：Docker Compose

## 一键 Docker 启动

复制环境变量文件，并填写自己的 `AGNES_API_KEY`。

Windows PowerShell：

```powershell
copy .env.example .env
```

Linux / macOS：

```bash
cp .env.example .env
```

启动完整应用：

```bash
docker compose up -d --build
```

打开 <http://localhost:8282>。

常用命令：

```bash
docker compose ps
docker compose logs -f web server mysql
docker compose down
```

需要删除数据库数据并重新开始时执行：

```bash
docker compose down -v
```

> `down -v` 会永久删除本地 MySQL 数据卷。

如果 `8282` 端口被占用，可以在 `.env` 中修改 `APP_PORT`。使用 `docker compose ps` 查看健康状态；后端或 Agnes 配置问题查看 `docker compose logs server`，数据库问题查看 `docker compose logs mysql`。

## 本地开发启动

先复制环境变量文件，并填入自己的 Agnes Key。注册地址：https://platform.agnes-ai.com/

Windows PowerShell：

```powershell
copy .env.example .env
```

Linux / macOS：

```bash
cp .env.example .env
```

`.env` 中至少需要设置：

```properties
AGNES_API_KEY=replace-with-your-agnes-api-key
```

启动 MySQL：

```powershell
docker compose up -d mysql
```

启动后端：

```powershell
cd yaoai-studio-server
mvn spring-boot:run
```

启动前端：

```powershell
cd yaoai-studio-web
npm ci
npm run dev
```

默认地址：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:8088`
- MySQL：`localhost:3307`

这套方式只由 Docker 启动 MySQL，前端和后端仍在宿主机运行，适合日常调试。完整 Docker 模式统一使用 `http://localhost:8282`，且不向宿主机暴露后端端口。

如果只是想快速看页面和接口，不想启动 MySQL，可以用 H2：

```powershell
cd yaoai-studio-server
mvn spring-boot:run "-Dspring-boot.run.profiles=local-h2"
```

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `APP_PORT` | 完整 Docker 模式的 Web 入口端口 | `8282` |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | 后端允许的前端来源，多个值使用逗号分隔 | `http://localhost:*,http://127.0.0.1:*` |
| `AGNES_API_KEY` | Agnes API Key，需要自行申请 | 空 |
| `AGNES_BASE_URL` | Agnes OpenAI 兼容接口地址 | `https://apihub.agnes-ai.com/v1` |
| `AGNES_IMAGE_MODEL` | 图片模型 | `agnes-image-2.1-flash` |
| `AGNES_IMAGE_ENDPOINT` | 图片生成路径 | `/images/generations` |
| `AGNES_RESOLVE_IP` | 可选 DNS 解析 IP | 空 |
| `AWESOME_GPT_IMAGE_2_IMAGES_DIR` | 案例图片目录。按 README 从 `yaoai-studio-server` 启动时应为 `../data/gallery/images` | `../data/gallery/images` |
| `SPRING_DATASOURCE_URL` | 后端数据库连接 | `jdbc:mysql://localhost:3307/yaoai_studio...` |
| `SPRING_DATASOURCE_USERNAME` | 数据库用户名 | `yaoai` |
| `SPRING_DATASOURCE_PASSWORD` | 数据库密码 | `yaoai_pass` |

## 常用命令

后端测试：

```powershell
cd yaoai-studio-server
mvn test
```

前端测试与构建：

```powershell
cd yaoai-studio-web
npm run test:run
npm run build
```

## 目录结构

```text
data/gallery/images/              # 精选案例图片
db/                               # 模板和案例 SQL 备份
docs/images/                      # README 展示图
yaoai-studio-server/              # Spring Boot 后端及 Dockerfile
yaoai-studio-web/                 # Vue 3 前端、Dockerfile 和 Nginx 配置
docker-compose.yml                # MySQL-only 调试与完整三容器编排
```

## 第三方素材

本项目内置的提示词模板、案例元数据和 65 张案例图来自 `awesome-gpt-image-2` 的精选整理，遵循其 MIT License。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 路线图

- 接入 Seedream 作为更高质量模型。
- 恢复参考图上传和 TOS 私有存储。
- 将生图、生视频统一纳入 Agent 对话驱动。
- 增加更完整的部署模板和生产限流策略。

## License

YaoAI Studio 使用 MIT License 开源。
