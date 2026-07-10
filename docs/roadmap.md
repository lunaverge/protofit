# 当前能力与路线图

本文档说明 ProtoFit 当前发布包包含的能力，以及后续可以扩展的方向。

## 当前能力

### `.protofit/` 规范中心

`protofit init` 在目标项目内创建最小规范容器：

- `protofit.yaml`
- `specs/`
- `reports/`

`context.md`、`project.md`、`conventions/`、`inventory/` 不在 init 阶段生成。它们由 `/protofit-scan` 读取目标项目实际代码后生成，内容必须来自目标项目证据。

### 全局输入框命令

`protofit init` 可以为 Cursor、Claude Code 或 Codex 安装用户全局 Skills，提供这些输入框命令：

- `/protofit-init`
- `/protofit-scan`
- `/protofit-api`
- `/protofit-migrate`
- `/protofit-verify`

这些 Skills 安装在用户全局目录，不写入目标项目的客户端规则文件。目标项目只保留 `.protofit/`。

### 迁移 Spec

一次页面或流程迁移可以用 spec 记录上下文和决策：

- `source.md`：原型来源、页面结构、字段、交互。
- `target.md`：目标页面、路由、接口、组件、状态、样式约束。
- `mapping.md`：原型元素到正式实现的映射。
- `tasks.md`：迁移任务清单。
- `decisions.md`：迁移取舍。

### API 适配

`/protofit-api` 负责把 Swagger/OpenAPI 适配到目标项目已有 API 层。它只处理 API/service/types/request 相关内容，不生成页面、路由、菜单、组件、样式或状态逻辑。

如果历史生成结果把业务模块 DTO 放进了全局类型空间，可以用 `/protofit-api` 的类型落点修复模式迁回模块级或就近类型文件。

### 迁移与验证

`/protofit-migrate` 读取原型 Demo 和 `.protofit/` 项目上下文，把原型页面或流程迁移成目标项目正式实现。

`/protofit-verify` 检查迁移结果是否符合目标项目规范，并在验证通过后按需同步 `.protofit/` 项目现状。它也支持规则升级回归审计，用于检查既有迁移结果是否符合最新规则。

## 正确性优先级

ProtoFit 的固定优先级是：

```text
功能正确 > 符合目标项目规范 > 可追溯 > 节省 token
```

`context.md` 和报告 Summary 用于减少重复读取成本，但不能替代目标项目源码、详细规范、相似页面和 API 封装。

## 设计边界

ProtoFit 不做通用 AST 跨框架转换器，也不做“Vue 一键转 React”。原型 Demo 只作为视觉、字段、交互和流程参考，正式实现必须按目标项目规范重建。

终端 CLI 只负责初始化、安装 Skills、创建 spec 和轻量检查。项目理解、页面迁移、错误修复和验证由 AI 编码客户端完成。

## 后续方向

- 增强 `/protofit-scan` 的项目事实提取质量。
- 增强 Swagger/OpenAPI 的接口筛选和注释覆盖报告。
- 增强迁移后的视觉和交互回归审计。
- 增强多平台目标项目的规范模板，例如 H5、小程序、React Native 和 Electron。
