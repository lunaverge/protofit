# AI 客户端接入

ProtoFit 不绑定某一个 AI 编码工具。Cursor、Claude Code、Codex 都只是执行面，规范源始终是 `.protofit/`。

## 命令形态

ProtoFit 不向目标项目写入客户端命令、rules 或 skills。目标项目只保留 `.protofit/` 项目上下文。

常规入口是用户全局 Skills。进入目标项目后运行：

```bash
protofit init
```

这会初始化 `.protofit/`，然后弹出交互选择目标客户端。选择 Cursor 会安装到 `~/.cursor/skills/`；选择 Claude Code 会安装到 `~/.claude/skills/`；选择 Codex 会安装到 `${CODEX_HOME:-~/.codex}/skills/`。安装后输入框可以搜索：

```text
/protofit-init
/protofit-scan
/protofit-api
/protofit-migrate
/protofit-verify
```

## Cursor

Cursor 不需要项目级 `.cursor/rules/protofit.mdc`。`protofit init` 中选择 Cursor，会安装用户全局 Cursor Skills，不污染目标项目。

如果 Cursor 输入框没有立刻出现 `/protofit-*`，重启 Cursor，或运行 `protofit update-skill cursor` 后再重启。

## Claude Code

Claude Code 不需要项目级 `.claude/commands/`。`protofit init` 中选择 Claude Code，会安装用户全局 Claude Code Skills，不污染目标项目。

```bash
protofit install-skill claude
```

安装位置：

```text
~/.claude/skills/
```

如果 Claude Code 输入框没有立刻出现 `/protofit-*`，重启 Claude Code，或运行 `protofit update-skill claude` 后再重启。

## Codex

Codex 不需要项目级 `AGENTS.md` 或 `.agents/skills/`。

如需 Codex 输入框命令，安装全局 Skills：

```bash
protofit install-skill codex
```

安装后可以在 Codex 输入框中搜索：

```text
/protofit-init
/protofit-scan
/protofit-api
/protofit-migrate
/protofit-verify
```

这些 Skills 安装到用户全局 skills 目录，不写入目标项目。

## 通用原则

- 目标项目不保存客户端适配规则。
- 客户端快捷入口可以安装到用户全局层。
- `.protofit/` 是唯一规范中心。
- spec 是单次迁移任务的事实来源。
- reports 是迁移后的证据和复盘。
