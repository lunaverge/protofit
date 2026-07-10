# 架构设计

ProtoFit 的核心不是本地脚本能力，而是一个稳定、可迁移、可被多种 AI 编码工具共同读取的规范层。

## 分层

```text
原型参考（Prototype Reference）
  原型 Demo、截图、静态页面、Vite Demo、设计稿导出物

AI 编码客户端（AI Coding Client）
  Cursor / Claude Code / Codex / 其他具备读写项目能力的大模型客户端

客户端命令适配层（Client Command Adapter）
  用户全局 Cursor / Claude Code / Codex Skills: /protofit-*

ProtoFit 规范中心（ProtoFit Spec Center）
  .protofit/protofit.yaml
  .protofit/context.md      scan 后生成的短入口
  .protofit/project.md      scan 后生成
  .protofit/conventions/    scan 后生成
  .protofit/inventory/      scan 后生成
  .protofit/specs/
  .protofit/reports/

目标项目（Target Project）
  正式业务项目：Web 管理后台、H5、React Native、Umi、Vite、Vue、小程序、Electron 等
```

## 关键边界

### ProtoFit 负责

- 定义目标项目规范应该如何被记录。
- 定义 AI 迁移原型时必须读取哪些上下文。
- 定义一次迁移任务应该如何拆分成 spec、mapping、tasks、decisions。
- 定义迁移完成后应该如何验证。
- 通过全局 Skills 提供输入框搜索补全。
- 通过 `context.md` 和报告 Summary 减少重复读取成本。
- 定义“原型是参考，不是绝对标准”的边界：保留业务意图，允许按目标项目规范和前端最佳实践优化明显有问题的原型交互。

### AI 编码客户端负责

- 理解目标项目代码。
- 理解原型页面意图。
- 选择项目内已有组件、API、路由、状态方案。
- 实际修改代码。
- 运行构建、测试、类型检查。
- 根据错误反馈继续修复。

### CLI 负责

- 复制模板。
- 检查 `.protofit/` 目录结构是否完整。
- 做非常轻量的确定性检查。

CLI 不承担“理解项目”和“迁移页面”的主要智能；这些工作由 AI 编码客户端在目标项目上下文中完成。

## Token 边界

ProtoFit 可以帮 AI 客户端少走弯路，但不能把省 token 放在正确性前面。

固定优先级是：功能正确 > 符合目标项目规范 > 可追溯 > 节省 token。

`context.md` 和报告 Summary 只负责快速定位：告诉 AI 应该看哪些规范、哪些相似页面、哪些接口报告。它们不是实现依据本身。涉及页面、路由、接口、组件、样式、状态等真实改动时，仍要读取对应详细文件和目标项目代码。

## CLI 边界

ProtoFit 的 CLI 保持轻量，避免把前端原型迁移简化成文件名扫描、代码转写或规则替换。真实迁移通常需要：

- 读项目中相似页面，学习实现风格。
- 判断哪些原型内容是业务重点，哪些只是 demo 写法。
- 按目标项目方式重建页面。
- 在客户端里结合报错、预览、截图不断修正。

这些工作由大模型和 AI 编码客户端完成，ProtoFit 负责提供规范中心、工作流和验证边界。
