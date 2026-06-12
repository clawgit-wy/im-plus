# IM-Plus

新一代智能即时通讯平台 —— 基于 Tauri 2.0 + Vue 3 + TypeScript 构建的跨平台桌面客户端。

## 技术栈

- **桌面框架**: Tauri 2.0（Rust 后端，更小体积、更低内存）
- **前端框架**: Vue 3.5 + TypeScript + Vite 8
- **UI 组件**: Naive UI 2.x（飞书风格主题定制）
- **CSS 引擎**: UnoCSS（按需原子化 CSS）
- **状态管理**: Pinia 3
- **路由**: Vue Router 4
- **HTTP**: Axios + 原生 fetch (SSE 流式)

## 功能模块

| 模块         | 说明                                                     |
| ------------ | -------------------------------------------------------- |
| 登录         | 用户名密码登录，获取用户信息                             |
| 对话         | 私聊/群聊/机器人会话，支持类似飞书的消息体验             |
| 日程         | 日历视图、事件管理、提醒                                 |
| 机器人       | 接入 Dify 智能体，支持 SSE 流式响应                      |
| Agent        | 通过 Rust 后端扫描本地 Claude Code / OpenClaw / Hermes   |
| IT 工具箱    | 截图、二维码、JSON 格式化等常用 IT 工具                  |
| 设置         | 账号、外观、通知、Agent 配置、数据存储                   |

## 项目结构

```
im-plus/
├── src/                    # 前端源码
│   ├── layouts/            # 布局组件（MainLayout 飞书风格左侧导航）
│   ├── views/              # 业务页面（login/chat/schedule/robot/agent/tools/settings）
│   ├── stores/             # Pinia 状态管理
│   ├── services/           # 服务层
│   │   ├── mock/           # Mock 接口（对话、日程、登录）
│   │   └── dify.ts         # Dify 智能体 API 服务
│   ├── types/              # 类型定义
│   └── router/             # 路由配置
└── src-tauri/              # Tauri 桌面壳
    ├── src/
    │   ├── lib.rs          # Tauri 入口
    │   ├── main.rs         # 二进制入口
    │   └── commands/
    │       └── agent.rs    # 本地 Agent 扫描命令
    ├── capabilities/       # 权限配置
    ├── icons/              # 应用图标
    ├── Cargo.toml          # Rust 依赖
    └── tauri.conf.json     # Tauri 配置
```

## 启动开发

### 纯前端模式（浏览器）

```powershell
pnpm install
pnpm dev
# 访问 http://localhost:5173
```

### Tauri 桌面模式（推荐）

```powershell
pnpm install
pnpm tauri:dev
```

> 首次启动会下载 Rust 依赖并编译，耗时较长（5~15 分钟）。后续启动会很快。

### 打包桌面应用

```powershell
pnpm tauri:build
# 产物位于 src-tauri/target/release/bundle/
```

## 测试账号

任意用户名 + 密码即可登录（Mock 验证）。

## Dify 智能体接入

1. 在 [Dify 控制台](https://cloud.dify.ai) 创建一个聊天应用
2. 获取 API Key
3. 启动 IM-Plus 后，进入 **设置 → Agent 配置**，填入 API Key
4. 切换到 **机器人** 模块，开启与 Dify 智能体的对话

## 本地 Agent 扫描

进入 **Agent** 模块后点击「扫描本地」，会通过 Rust 后端检查系统 PATH 中的：
- `claude`（Claude Code）
- `openclaw`（OpenClaw）
- `hermes`（Hermes）

并自动识别已安装版本。
