---
name: protofit-api
description: 将 Swagger/OpenAPI 适配到目标项目现有 API 层。用于用户调用 /protofit-api、提供 Swagger/OpenAPI 地址或文件，或希望按 ProtoFit 规范生成接口代码。
---

# ProtoFit API

将 Swagger/OpenAPI 定义适配到目标项目已有 API 规范中。

这个步骤只适配 API 层。不得生成页面、路由、菜单、组件、样式或状态逻辑。正式页面应在 `/protofit-migrate` 读取原型 Demo 后再生成。

## 优先级

功能正确 > 符合目标项目规范 > 可追溯 > 节省 token。

可以先从短上下文开始，但只要实现依赖细节，就必须读取详细文件。

## 前置条件

1. 确认 `.protofit/protofit.yaml` 存在。
2. 确认 `status.scanned` 为 `true`。
3. 如果尚未完成 scan，停止执行，并提示用户先运行 `/protofit-scan`。
4. 从用户请求中识别 Swagger/OpenAPI 地址或文件；如果用户是在修复已有 API 类型落点，可以复用既有 API 报告、Swagger 来源或目标项目现有类型，不强制重新提供 Swagger。
5. 确认当前执行的是 API 工作流。只要用户调用 `/protofit-api`，最终回复和报告都必须按 `ProtoFit / API` 输出，不得套用 scan/migrate/verify 的话术。

## 类型落点修复模式

如果用户在 `/protofit-api` 中使用“修复类型、类型落点、全局类型、全局声明、公共类型污染、DTO 放错位置、移出全局”等表达，进入类型落点修复模式。

修复目标：

- 把不该进入全局类型空间、全局声明文件或公共模型包的业务模块 DTO，迁移到目标项目更合适的模块级或就近类型位置。
- 保留确实跨模块稳定复用的公共类型。
- 同步更新 service、页面、组件、hooks、store 等引用方。
- 不改页面 UI、路由、菜单、样式或业务逻辑。

修复步骤：

1. 读取 `.protofit/context.md`、`.protofit/conventions/api.md`、`.protofit/inventory/api.md` 和相关 `.protofit/reports/api/<module>.md`。
2. 找到被怀疑污染的全局类型位置、模块级 service/type 文件和所有引用方。
3. 对每个类型判断用途：
   - 多模块公共模型：保留在目标项目既有公共类型位置。
   - 仅单个 API 模块使用的 DTO：迁移到该 API 模块附近。
   - 仅页面展示使用的 view model、图表 item、弹窗 item：迁移到页面、组件或 feature 附近。
   - 请求参数类型：优先靠近对应 API 函数或模块类型文件。
4. 迁移类型定义后，更新 import、namespace 前缀、类型引用和导出方式，保持目标项目现有风格。
5. 删除全局位置里已经迁出的类型；不要留下重复定义。
6. 运行目标项目可用的 typecheck/lint，或至少做全局搜索确认引用已更新。
7. 更新 `.protofit/reports/api/<module>.md`，记录迁出的类型、保留的类型、修改文件、风险和验证结果。

## 工作流程

1. 如果 `.protofit/context.md` 存在，先读取它。
2. 读取 `.protofit/conventions/api.md` 和 `.protofit/inventory/api.md`。
3. 读取目标项目现有 request client、service 层、类型定义、认证处理和错误处理。
4. 尽可能只读取本次模块/接口相关的 Swagger/OpenAPI 部分。
5. 只通过目标项目现有 API 结构生成或更新 service/types。
6. 为每个新增或更新的 API 函数添加简洁注释，注释只使用 Swagger/OpenAPI 的 `summary` 或 `description`，必要时补充参数说明。
7. 为新增或更新的类型字段添加来自 Swagger/OpenAPI schema/property `description` 的注释。
8. 将决策和未解决问题记录到 `.protofit/reports/api/<module>.md`。

## 类型落点

优先跟随目标项目已有类型组织方式，但要避免不必要的全局类型污染。ProtoFit 面向通用前端项目，不假设目标项目一定使用某个框架、语言、目录结构或固定的全局类型文件。

判断顺序：

1. 如果目标项目已有模块级 API/service/types 组织方式，优先把本模块 DTO 放到同类模块位置，例如模块自己的 service 类型文件、接口模型文件、schema 文件或目标项目已有等价位置。
2. 如果目标项目采用集中式 API/service 文件，且已有局部类型、接口模型或 schema 就近声明的习惯，可以把仅供本模块使用的 DTO 放在同一业务段落附近。
3. 只有当目标项目明确把 API 返回类型统一放在全局类型空间、全局声明文件或公共模型包中，且该类型会被多个模块稳定复用时，才写入全局位置。
4. 页面私有的展示 view model、图表 item、弹窗 item 不应放进全局类型空间，应放在页面、组件、模块或 feature 附近。

使用全局类型空间时必须谨慎：

- 适合：当前用户、权限、租户、组织、分页响应、统一响应包装等跨模块稳定复用的公共类型。
- 不适合：某个业务页面专用的 Swagger DTO、临时查询参数、图表展示结构、只被单个 API 模块使用的类型。
- 如果不得不新增到全局类型空间，类型名必须带明确业务前缀，避免 `ListItem`、`DTO`、`QueryParams` 这类泛名。
- API 报告必须说明为什么选择全局类型，而不是模块级或就近类型。

## URL 常量

优先跟随目标项目现有写法。

如果目标项目没有清晰约定：

- 只有同一个 service 文件中两个或更多接口共享同一路径前缀时，才创建 base path 常量。
- 单个接口直接内联路径。
- 常量名保持简短并面向业务域，例如 `BASE_URL`，或使用目标项目已有命名风格。
- 不要仅因为 Swagger 用 tag 分组就创建常量。

## 代码注释风格

生成的 API 代码注释应保持轻量、业务可读。

推荐：

```ts
/**
 * 查询业务资源列表
 *
 * @param params.tenantId 租户ID
 * @param params.keyword 搜索关键词
 * @param params.status 状态
 */
```

不要把这些 Swagger 元数据写进函数注释：

- Swagger 分组/版本。
- HTTP method 和 path，例如 `GET /module/resource`。
- `operationId`.
- `tags`.
- 当 TypeScript 返回类型已经清晰时，不写 response schema 元数据。

这些细节应保存在 `.protofit/reports/api/<module>.md` 中。

## 报告

创建或更新 `.protofit/reports/api/<module>.md`，包含：

- 报告以 `# ProtoFit API Report` 开头。
- 顶部增加 `## Summary`，说明变更文件、已适配接口、注释覆盖情况、风险和下一步。
- Swagger/OpenAPI 来源，以及实际读取的 URL 或文件。
- 创建和修改的 service/types/request 文件。
- 类型落点决策：模块级类型、就近局部类型、公共模型或全局类型空间，以及选择原因。
- 如果是类型落点修复：列出从全局位置迁出的类型、保留在全局位置的类型、每个类型的新位置和引用更新范围。
- 接口映射：method、path、summary/description、生成的函数名、目标文件。
- 注释覆盖情况：哪些接口和字段使用了 Swagger 注释，哪些缺少 Swagger 描述。
- 有意从代码注释中省略的完整 Swagger 元数据，包括 method、path、tags、operationId、requestBody 和 response schema。
- 确认本步骤没有生成页面、路由、菜单、组件、样式或状态文件。
- `/protofit-migrate` 的待办项、风险和下一步。

禁止把 API 步骤的报告路径写成 `.protofit/reports/scan.md`。`scan.md` 只属于 `/protofit-scan`。

## 约束

- 不引入第二套 request client。
- 不在页面中直接使用 `fetch` 或裸 `axios`。
- 除非目标项目本来就是这种模式，否则不生成隔离 SDK。
- 不创建或修改页面、路由、菜单、组件、样式或状态文件。
- 不要默认把本模块所有 Swagger DTO 写进全局类型空间、全局声明文件或公共模型包。
- 不要把页面展示模型、图表模型、弹窗模型放进全局类型空间。
- 不要污染全局类型空间；全局类型只用于目标项目已有约定明确要求且跨模块稳定复用的类型。
- Swagger/OpenAPI 缺少描述时，不编造 API 注释；应在报告中记录缺失描述。
- 不在 service 文件中写冗长的生成器风格注释。Swagger 元数据保留在 API 报告中。
- 不把完整 Swagger/OpenAPI 文档复制进 `.protofit`；只保存来源 URL/文件路径和本次使用的接口事实。
- 不为了省 token 跳过目标项目 API 封装。
- 不要在最终回复中写“完整报告见 `.protofit/reports/scan.md`”。
- 不要把 `/protofit-api` 的下一步描述成 scan 的下一步。API 成功后的下一步应是基于原型 Demo 执行 `/protofit-migrate`。

## 最终回复

最终回复必须以醒目的 ProtoFit 横幅开头：

```text
━━━━━━━━ ProtoFit / API ━━━━━━━━
状态：接口适配完成
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

然后按这个结构简要回复：

- API 来源：实际读取的 Swagger/OpenAPI URL 或文件。
- API 产物：创建/更新的 service/types/request 文件。
- 类型落点：说明类型放在模块级、就近局部、公共模型还是全局类型空间，以及原因。
- 类型修复：如果迁移了存量类型，说明迁出了哪些类型、保留了哪些公共类型、更新了哪些引用。
- 已适配接口：接口数量、关键函数名。
- 注释覆盖：哪些接口/字段有 Swagger 描述，哪些缺失。
- 未触碰内容：明确说明本步骤没有生成页面、路由、菜单、组件、样式或状态文件。
- 完整 API 报告：`.protofit/reports/api/<module>.md`。
- 下一步：`/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>`。

如果用户还没有提供 demo 路径，不要编造路径；下一步写成“提供 demo 路径后执行 `/protofit-migrate 创建 <spec-name>，参考 demo 是：<absolute-path-to-prototype-demo>`”。
