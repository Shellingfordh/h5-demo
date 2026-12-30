# 用 desktopHome 关掉会拉虚拟机的功能

第三方部署里，真正决定 Chat、文件分析和 Cowork 的键是 `desktopHome`。它写在已应用的本地配置里，不在 `claude_desktop_config.json`。

这台机器当时已应用的配置文件是：

`~/Library/Application Support/Claude-3p/configLibrary/7dbb18b9-a519-4c76-979b-7bca2ad9a5fa.json`

这个文件里有网关密钥，不要把整份文件拷进仓库。

## 四个取值

拆包时读到的授权如下。

| 取值 | Chat | 高级文件分析 | Cowork | 还要不要本地虚拟机 |
|---|---|---|---|---|
| `standard` | 开 | 开 | 开 | 要 |
| `simple` | 开 | 开 | 关 | 要。文件分析仍会拉虚拟机 |
| `no-vm` | 开 | 关 | 关 | 不要 |
| `off` | 关 | 关 | 关 | 不要。只留 Code |

界面文案是：

- Standard
- Simple: Chat with file analysis
- No VM: Chat without file analysis
- Off: Code only

只关 Cowork 用 `simple` 不够。要清掉虚拟机并且不再下载，需要 `no-vm` 或 `off`。`no-vm` 会同时关掉 Chat 的高级文件分析。

未设置时，默认按标准模式，Cowork 是开的。

## 容易看错的地方

- `claude_desktop_config.json` 当时只有 `deploymentMode`、`sidebarMode`、`preferences` 这类项，没有 `desktopHome`。
- 启动日志里的 `managedKeys: []` 在改之前也是这样，不能单凭它判断 `desktopHome` 没生效。
- 侧栏日志里的 `sidebar_mode: cowork` 在偏好是 Chat 时也会出现，不能单凭它判断 Cowork 还开着。
- 旧键 `coworkTabEnabled`、`chatTabEnabled`、`chatAdvancedFileAnalysisEnabled` 在当时版本里已经被 `desktopHome` 取代。过了弃用期后，应用改读 `desktopHome`。
- 没有找到一个设置能让 Cowork 的 shell 改在本机跑、同时完全不要虚拟机。
