---
name: protofit-scan
description: 扫描当前目标项目，并生成项目相关的 ProtoFit 上下文。用于用户调用 /protofit-scan，或在迁移前端原型前要求扫描目标项目。
---

# ProtoFit Scan

从当前目标项目中生成项目相关的 ProtoFit 上下文。

## 优先级

功能正确 > 符合目标项目规范 > 可追溯 > 节省 token。

节省 token 应该来自读取和写入简洁摘要，而不是跳过关键证据。

## 前置条件

1. 确认 `.protofit/protofit.yaml` 存在。
2. 如果不存在，停止执行，并提示用户先运行 `/protofit-init` 或 `protofit init`。

## 扫描流程

1. 读取 package manifests、构建配置、目录结构、路由、页面、API 层、组件、样式、状态管理、权限、菜单和平台相关代码。
2. 为每个重要结论选择有代表性的目标项目文件作为证据。
3. 创建或更新 `.protofit/context.md`，作为后续 ProtoFit 步骤的短入口。
4. 创建或更新 `.protofit/project.md`，记录目标项目真实技术栈和架构。
5. 创建或更新 `.protofit/inventory/`，只记录事实发现：
   - `routes.md`
   - `api.md`
   - `components.md`
   - `styles.md`
   - `state.md`
6. 创建或更新 `.protofit/conventions/`，规范必须来自目标项目证据：
   - `routing.md`
   - `api.md`
   - `page.md`
   - `component.md`
   - `style.md`
   - `state.md`
   - `platform.md`
7. 写入 `.protofit/reports/scan.md`，包含简短 Summary、证据、不确定点、创建/修改文件、未改动区域、待办项和未覆盖区域。
8. 将 `.protofit/protofit.yaml` 中的 `status.scanned` 设置为 `true`。

## Context 文件

`.protofit/context.md` 必须简洁，建议控制在 100 行以内。后续步骤应优先读取这个文件。

应包含：

- 项目类型、技术栈、包管理器和平台。
- 路由/菜单入口。
- API client/service/type 入口。
- 页面、组件、样式、状态规范的短摘要。
- 权限、认证、国际化说明。
- 3-8 个有代表性的相似页面路径。
- 指向详细 convention 文件的索引。

不要把源码粘贴到 `context.md`。

## 约束

- 不生成通用前端最佳实践。
- 不把 ProtoFit 提示词或模板当作目标项目规范。
- 每个重要规范都应能追溯到目标项目文件、目录、配置或相似页面。
- 生成文件要简洁，但不能省略保证正确性所需的证据。

## 报告

`.protofit/reports/scan.md` 必须让扫描状态一目了然：

- 报告以 `# ProtoFit Scan Report` 开头。
- 顶部增加 `## Summary`，说明变更文件、关键发现、风险和下一步。
- 列出创建和修改的 `.protofit` 文件。
- 列出作为证据读取的目标项目文件。
- 列出已通过证据确认的规范。
- 列出未扫描或无法确定的区域。
- 列出待确认问题和建议下一步。

## 最终回复信息取舍

最终回复面向用户，不是完整扫描报告。保持短、清楚、面向下一步迁移。

应展示：

- 目标项目/子项目判断。
- 技术栈、路由、API、组件、样式、状态等迁移关键结论。
- 创建/更新的 `.protofit` 核心文件。
- 对迁移有直接影响的风险。
- 明确下一步。

不应展示：

- `package.json`、启动脚本、构建环境等低层细节，除非它会直接阻塞后续 `/protofit-api` 或 `/protofit-migrate`。
- 大段 inventory/conventions 文件清单。
- 与当前迁移目标无关的仓库噪声。

这些细节应写入 `.protofit/reports/scan.md`，最终回复只给摘要和下一步。

## 最终回复

最终回复必须以醒目的 ProtoFit 横幅开头：

```text
━━━━━━━━ ProtoFit / SCAN ━━━━━━━━
状态：扫描完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

然后简要说明创建/更新了哪些文件、跳过或未触碰哪些区域、仍有哪些问题，以及下一步。

下一步必须按实际情况给出：

- 如果用户有 Swagger/OpenAPI，或页面需要接真实接口：下一步先执行 `/protofit-api Swagger 地址：<url-or-file>，模块：<module>`。
- 如果 API 已经适配完成，或页面不需要新增接口：下一步执行 `/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>`。
- 不要在 scan 完成后只给 `/protofit-migrate`，除非已明确不需要先做 API。
