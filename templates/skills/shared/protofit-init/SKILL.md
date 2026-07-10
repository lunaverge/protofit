---
name: protofit-init
description: 初始化 ProtoFit 目标项目。用于用户调用 /protofit-init，或希望为前端原型迁移建立 .protofit 规范中心。
---

# ProtoFit Init

在当前目标项目中初始化 ProtoFit。

1. 确认当前工作目录是否是用户要迁移到的目标项目。
2. 如果 `.protofit/protofit.yaml` 不存在，执行：

```bash
protofit init
```

3. 执行：

```bash
protofit doctor
```

4. 向用户说明 init 只创建最小项目容器：

```text
.protofit/protofit.yaml
.protofit/specs/
.protofit/reports/
```

5. 告诉用户下一步是 `/protofit-scan`。

## 最终回复

最终回复必须以醒目的 ProtoFit 横幅开头：

```text
━━━━━━━━ ProtoFit / INIT ━━━━━━━━
状态：初始化完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

然后简要说明创建/更新了哪些文件、跳过了哪些文件、当前选择的客户端，以及下一步。
