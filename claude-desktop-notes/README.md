# Claude Desktop 拆包笔记

这批笔记来自 2026-12-30 对本机 `/Applications/Claude.app` 的既有检查，没有重新拆包。

当时看过的包是：

- `Contents/Resources/app.asar`
- `Contents/Resources/ion-dist.asar`

数据目录是 `~/Library/Application Support/Claude-3p`。这台机器是第三方部署，`deploymentMode` 为 `3p`。

| 文件 | 内容 |
|---|---|
| [01-13g是什么.md](01-13g是什么.md) | `Claude-3p` 里大约 13G 的构成 |
| [02-cowork和虚拟机.md](02-cowork和虚拟机.md) | Cowork、Chat 文件分析和本地虚拟机的关系 |
| [03-desktopHome.md](03-desktopHome.md) | 关掉 Cowork、避免虚拟机再下载的设置 |
| [04-这台机器后来怎样.md](04-这台机器后来怎样.md) | 关掉之后的实际结果 |

笔记里不写网关密钥。
