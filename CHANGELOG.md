# Changelog

本文件记录 dsh-keepalive 的显著变更。格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本遵循语义化版本。

## [Unreleased]

### 变更

- **配置界面迁至插件页（标准 `plugins.bundle.config`）**：按 DSH 官方约定（「自带配置的插件把配置渲染在本页而不是设置里」），client 半由 `settings.section`（id `keepalive`）改为 `plugins.bundle.config`（key = 包名 `dsh-keepalive`），在「插件 → 已安装插件 → 提供商保活」详情页的描述与行之间渲染；设置窗口不再列出「提供商保活」页签。页面自己画标题与描述，面板去掉重复页头。`dsh.client.inject` 的 `dsh-client-ui-settings` 换成插槽所属的 `dsh-client-ui-plugin-manager`。Host 半、HTTP 面与存储无变化。
- **设置页版式对齐 DSH 内置设置页**：页标题 + 分组卡片（settings-card-stroke/fill、radius-xl）+ 细分隔线的行（16px 内距、左 14/22 标题 + 12/18 描述、右控件）。主开关与「自动停放」「启用提供商」改用宿主 Switch 原语；全局配置拆成基准间隔 / 抖动比例 / 自动停放 / 停放阈值四行；每家提供商改为标题行（状态点、名称、id、Pill、最近结果、倒计时）＋ 保活模型行，立即发送/更多收进右侧控件区。`injectStyles` 在 HMR 后替换旧 style 内容（之前见标签存在就 return，新 CSS 不生效）。全部改用真实 `--dsw-*` token（旧版有一批不存在的 token 名）。
- **宿主 0.2.0-rc.1 兼容声明**：peerDependencies 四项 dsh-* 宿主（dsh-host-webserver / dsh-llm / dsh-settings / dsh-storage-domain）追加 `|| ^0.2.0-rc.1`。静态实证：四个宿主包 0.1.7-rc.2 与 0.2.0-rc.1 的 npm 产物逐字节一致，插件消费的全部服务 API（SettingsForms.update/mutate、loader/volatile-update、llm/storageDomain/webServer）无变化，无代码改动。

- **V1/V2 双宿主兼容（0.1.1-rc.2 ⇄ 0.1.2-alpha.5）**：host 半命名空间解析改 `in` 能力探测（V2 移除了 `settingsNamespace` 工厂）；client 半 `ClientContext` 类型源改 cordis 直取（rc.2 中它本就是 cordis `Context` 别名）；构建脚本 EXTERNALS 清除死条目；peerDependencies 声明联合区间。产物运行时行为零变化（详见 workspace/2026-09-02-dsh插件矩阵统一改造-to-spec.md 节 1-3）。

- 配置界面整体迁入 DSH 原生设置窗口：新增 `settings.plugins.tab` 页签「提供商保活」；移除对话流 composer.dock 摘要条与 shell.overlay 面板。
- 保活模型改为下拉选择（数据源 `GET /plugins/dsh-keepalive/models`），不再手填。
- 历史记录可查看模型回复：keeper 捕获回复文本（头部 4000 字符）随 `HistoryEntry.reply` 持久化下发。
- 保活消息追加「请用不超过10个字回复」指令，`maxTokens` 由 1 提至 32（约 10 个汉字的硬成本预算），模型可给出简短回复。

### 新增

- 操作反馈：所有变更类按钮带 pending 态（禁用 + 「…中」文案），结算后经 DSH 原生 Toast（`ui-primitives`，缺失时内联横幅降级）弹出成功/失败横幅。

- HTTP 面：`GET /plugins/dsh-keepalive/models`（逐提供商模型列表；单路由枚举失败不拖垮整体）。

## [0.1.0-dev.3] - 2026-09-24

### 变更

- **宿主 0.1.7 适配（#6）**：settings 读取/写入经运行时能力探测分流——legacy 宿主（0.1.1-rc.2 / 0.1.2-alpha.5）走 register/SettingsScope，0.1.7+ 走 SettingsForms.update/mutate（条目 id `dsh-keepalive`）；Config 根标记 volatile，写入经 loader 原地生效（条目不重载），变更监听改 `loader/volatile-update` 事件；peerDependencies 追加 `^0.1.7-rc.1 || ^0.1.7`，schemastery 升 ~3.18.4。

### 修复

- 设置保存静默丢弃 autoPause：POST /config 路由白名单补 autoPause 校验分支（enabled 布尔 + threshold ≥1，非法 400），停放阈值与自动停放开关恢复可改（#7）。
- 轮询回显覆盖未保存编辑：ConfigForm 增加 dirty 守卫（任一字段与服务端值不一致时拒绝 5s 回显回填），字段非法时禁用保存按钮（#8）。

## [0.1.0-dev.1] - 2026-08-25

### 新增

- 抖动调度引擎：每提供商独立定时器、60s 下限钳制、重启补发、连续失败自动停放、手动暂停/恢复/立即发送。
- 静默保活发送：`ctx.llm.stream` + `maxTokens: 1` 读完整个流；100 条中文短语洗牌队列 + ISO8601 时间戳 + 8 位 hex。
- 持久化：storageDomain 域 `dsh-keepalive`（历史环 500 条 + 按天统计 90 天 + nextFireAt 补发映射）。
- HTTP 面：`/plugins/dsh-keepalive/{status,history,config,action}`。
- Web 面板：composer.dock 摘要条 + shell.overlay 全页面板（提供商/历史/统计/配置）。
- 设置 namespace `dsh-keepalive`（热生效）+ 首次预填 active 提供商。
- Docker E2E：真实 web profile + 双 mock provider + 7 场景 driver。
