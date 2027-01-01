# dsh-workspace-enchance

侧栏“工作区”旁新增“最近”标签：跨工作区聚合未读、执行中和 24 小时内聊过的会话，不打开单独页面。

## 行为

- “最近 / 工作区”标签位于原侧栏会话浏览区；“工作区”保留原有全部功能和数据。
- “最近”按“需要处理 / 24 小时内”分组；会话行沿用原生搜索结果的跨工作区样式（14px 标题 + 12px 工作区副行），未读/执行中用原生状态图标，待交互时在右侧显示短标签。
- 每行复用原生会话操作菜单（右键或“…”按钮）：置顶、重命名、标为未读、分叉、复制 Session ID、在应用中打开、归档。
- 默认显示“最近”，切换结果按浏览器保存；标签带待处理数量。
- 头部“搜索会话”会切到“工作区”并展开搜索；“视图选项”可切换分组/不分组、需要处理优先/最新活动优先。
- 点击会话直接打开，状态与 24 小时边界自动更新。
- 排除空白、子代理、侧会话和已归档会话。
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
