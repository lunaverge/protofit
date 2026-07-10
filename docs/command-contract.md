# 命令契约

ProtoFit 的终端 CLI 不负责理解项目、读取 Demo 或生成迁移代码。理解和执行都交给 Cursor、Claude Code、Codex 等 AI 编码客户端里的 `/protofit-*` Skills。

终端 CLI 只保留确定性能力：

```bash
protofit init
protofit init --no-skill
protofit init --client cursor
protofit init --client claude
protofit init --client codex
protofit install-skill cursor
protofit install-skill claude
protofit install-skill codex
protofit update-skill cursor
protofit update-skill claude
protofit update-skill codex
protofit create-spec <name>
protofit doctor
```

## Slash 命令

用户主流程在 AI 客户端输入框中完成：

```text
/protofit-scan
/protofit-api Swagger 地址：https://example.com/swagger.json，模块：user
/protofit-api 修复 <module> 的类型落点：把只属于本模块的 DTO 从全局类型空间迁到模块级或就近类型文件，并更新引用
/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>
/protofit-verify <spec-name>
/protofit-verify 规则升级回归审计：按最新 ProtoFit 规则检查当前项目已有迁移结果，找出遗漏和需要修复的地方
```

`/protofit-scan` 完成后不要机械地直接进入 migrate。下一步按实际情况决定：

- 如果用户有 Swagger/OpenAPI，或页面需要接真实接口，先执行 `/protofit-api`。
- 如果 API 已经适配完成，或页面不需要新增接口，再执行 `/protofit-migrate`。

这些回复由 AI 客户端生成，但必须遵守 ProtoFit Skill 的输出格式。每个工作流最终回复开头都必须带醒目的 ProtoFit 横幅：

```text
━━━━━━━━ ProtoFit / SCAN ━━━━━━━━
状态：扫描完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

━━━━━━━━ ProtoFit / API ━━━━━━━━
状态：接口适配完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

━━━━━━━━ ProtoFit / MIGRATE ━━━━━━━━
状态：迁移完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

━━━━━━━━ ProtoFit / VERIFY ━━━━━━━━
状态：验证完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

如果没有这个横幅，说明客户端没有使用到最新 ProtoFit Skill，或本次回复没有按 ProtoFit 工作流执行。

## protofit init

目标：在目标项目生成空的 `.protofit/` 规范中心，并让用户选择目标 AI 客户端。

产物：

- `.protofit/protofit.yaml`
- `.protofit/specs/`
- `.protofit/reports/`

不会生成 `context.md`、`project.md`、`conventions/`、`inventory/`。这些必须由 `/protofit-scan` 读取目标项目实际代码后生成。

如果没有传 `--client`，会进入交互选择：

```text
请选择要安装 /protofit-* 输入框命令的 AI 客户端：
  1. Cursor
  2. Claude Code
  3. Codex
  4. 暂不安装
```

## protofit install-skill cursor|claude|codex

目标：把 ProtoFit Skills 安装到用户全局 skills 目录，以支持输入框中的 `/protofit-*` 搜索补全。

安装位置：

```text
~/.cursor/skills/                # cursor
~/.claude/skills/                # claude
${CODEX_HOME:-~/.codex}/skills/   # codex
```

目标项目仍然只保留 `.protofit/` 项目数据。

## protofit update-skill cursor|claude|codex

目标：覆盖更新已安装的 ProtoFit Skills。用于 ProtoFit 升级、本地模板调整，或需要刷新 Cursor、Claude Code、Codex 输入框命令规则时。

它等价于：

```bash
protofit install-skill cursor --force
```

## protofit create-spec <name>

目标：可选地提前创建一次迁移任务的 spec 容器。

```bash
protofit create-spec <spec-name>
```

也可以不提前创建 spec，直接在 AI 客户端输入：

```text
/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>
```

如果 spec 不存在，`/protofit-migrate` 应自动创建标准 spec 文件。

## protofit doctor

目标：做轻量目录检查，只检查 `.protofit/` 的核心结构和 scan 状态，不替代 `/protofit-verify`。

如果 `.protofit/protofit.yaml` 标记 `scanned: true`，`doctor` 会检查这些 scan 产物是否存在：

- `.protofit/context.md`
- `.protofit/project.md`
- `.protofit/conventions/`
- `.protofit/inventory/`

## 迁移闭环

`/protofit-verify` 不只是检查迁移结果，还负责在验证通过后同步项目现状。

同步原则：

- 新增事实进入 `.protofit/inventory/`。
- 可复用的项目级写法进入 `.protofit/conventions/`。
- 架构、目标子项目、平台边界、关键入口变化进入 `.protofit/project.md`。
- 会影响后续步骤快速判断的信息进入 `.protofit/context.md`。
- 本次迁移的取舍和原因进入 `.protofit/specs/<name>/decisions.md`。

验证失败时，不把失败实现同步为项目现状，只记录到 `.protofit/reports/<spec>/verify.md`。

## Token 策略

工作流优先级固定为：功能正确 > 符合目标项目规范 > 可追溯 > 节省 token。

`/protofit-scan` 应生成 `.protofit/context.md` 作为后续步骤的短入口，并让每个报告在顶部提供 `Summary`。`context.md` 和 `Summary` 只用于快速定位，不替代证据。涉及实现决策时，AI 客户端仍必须读取对应的 `conventions/`、`inventory/`、API 报告、相似页面和目标项目封装。
