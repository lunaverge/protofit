# ProtoFit

ProtoFit 是一个面向 AI 编码客户端的前端原型迁移规范中心，用来把原型 Demo 迁移成符合目标项目规范的正式页面。

它不是“Vue 转 React”工具，也不是原型代码搬运器。ProtoFit 的核心是 `.protofit/`：把目标项目规范、扫描事实、迁移 spec 和验证报告沉淀成 Cursor、Claude Code、Codex 等工具都能读取的项目级上下文。

## 快速开始

全局安装：

```bash
npm install -g protofit
```

进入目标前端项目并初始化：

```bash
cd /path/to/target-project
protofit init
```

按提示选择 Cursor、Claude Code 或 Codex。然后在对应 AI 客户端输入框中执行：

```text
/protofit-scan
/protofit-api Swagger 地址：https://example.com/swagger.json，模块：user
/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>
/protofit-verify <spec-name>
```

如果页面不需要新增接口，可以跳过 `/protofit-api`，扫描后直接迁移。

## 会生成什么

`protofit init` 只创建最小容器：

```text
.protofit/
  protofit.yaml
  specs/
  reports/
```

`/protofit-scan` 会根据目标项目实际代码生成项目上下文：

```text
.protofit/
  context.md
  project.md
  conventions/
  inventory/
  specs/
  reports/
```

`context.md` 是后续命令的短入口；详细规范和事实清单来自目标项目本身。

## 核心原则

- Demo 技术栈不重要，目标项目规范才重要。
- 原型只作为视觉、字段、交互和流程参考。
- 不照搬原型工程结构。
- 不随意新增依赖。
- 不绕过目标项目已有 API/request 封装。
- `.protofit/` 是统一规范中心，AI 客户端只是执行层。

## CLI 命令

```bash
protofit init
protofit init --no-skill
protofit init --client cursor|claude|codex
protofit install-skill cursor|claude|codex
protofit update-skill cursor|claude|codex
protofit create-spec <name>
protofit doctor
```

## AI 客户端命令

```text
/protofit-init
/protofit-scan
/protofit-api
/protofit-migrate
/protofit-verify
```

这些命令安装在用户全局 Skills 目录。ProtoFit 不会向目标项目写入 Cursor rules、Claude commands、Codex instructions 或其它客户端专用命令文件。

## 常见流程

### 适配接口

```text
/protofit-api Swagger 地址：https://example.com/swagger.json，模块：user
```

`/protofit-api` 只调整目标项目已有 API/service/types/request 相关代码，不生成页面、路由、菜单、组件、样式或状态逻辑。

如果历史生成结果把模块 DTO 放进了全局类型空间，可以修复类型落点：

```text
/protofit-api 修复 <module> 的类型落点：把只属于本模块的 DTO 从全局类型空间迁到模块级或就近类型文件，并更新引用
```

### 迁移原型

```text
/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>
```

通常只需要提供 spec 名和 Demo 路径。AI 客户端会根据 Demo 和 `.protofit/` 上下文推断目标位置，无法安全判断时再追问。

### 验证和审计

```text
/protofit-verify <spec-name>
```

规则升级后，可以审计已有迁移结果：

```text
/protofit-verify 规则升级回归审计：按最新 ProtoFit 规则检查当前项目已有迁移结果，找出遗漏和需要修复的地方
```

## 文档

- [架构设计](docs/architecture.md)
- [命令契约](docs/command-contract.md)
- [AI 客户端接入](docs/ai-client-integration.md)
- [当前能力与路线图](docs/roadmap.md)
- [示例 spec](examples/basic-resource-list)
- [贡献指南](CONTRIBUTING.md)
- [安全说明](SECURITY.md)
- [变更记录](CHANGELOG.md)

## 边界

ProtoFit 不替代 AI 编码客户端，也不承诺单条命令完成所有业务代码。它提供的是项目规范中心、全局输入框命令、迁移工作流和验证规则，让 AI 客户端按目标项目真实规范工作。

## License

MIT
