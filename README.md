# dsh-workspace-enchance

跨工作区聚合未读、执行中和 24 小时内聊过的会话。侧栏新增“最近”入口，不用再逐个展开工作区。

## 行为

- 显示未读完成、执行中、等待审批/回答/计划确认，以及最近 24 小时更新过的会话。
- 按“需要处理 / 24 小时内”分组；排除空白、子代理、侧会话和已归档会话。
- 侧栏入口带待处理数量；点击会话直接打开，状态与 24 小时边界自动更新。
- 不修改会话数据，不持久化额外状态。

## 安装

从 GitHub 安装：

```powershell
dsh plugin --profile web add github:Qiuscraft/dsh-workspace-enchance
```

本地开发目录可直接链接安装，或在 DSH 插件页选择本目录：

```powershell
dsh plugin --profile web add link:D:/workspace/dsh-workspace-enchance
```

安装后在插件页确认 `dsh-workspace-enchance` 已启用并刷新页面。

## 兼容

DSH `0.4.0-rc.2`，Web Client。界面跟随宿主主题与语言。
