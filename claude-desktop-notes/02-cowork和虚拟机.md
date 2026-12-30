# Cowork 和本地虚拟机

Cowork 是 Claude Desktop 里做较长任务的那一面，比如研究、分析和改文档。把侧栏切到 Chat，不会关掉 Cowork。

## 虚拟机谁会用到

拆包时看到的判断是：只要 Cowork 开着，或者 Chat 开着并且高级文件分析也开着，应用就认为需要本地虚拟机。

当时本地会话已经是 host-loop：文件读写走这台 Mac 的真实路径。应用自己的说明仍写着，这种模式下 shell 命令还在虚拟机里跑。所以只删 `vm_bundles`、却让 Cowork 或 Chat 文件分析继续开着，下次用到时虚拟机会再下载。

预下载日志前缀是 `[warm]`。下载地址在 `downloads.claude.ai` 的虚拟机镜像，不是 Claude Code 那个大约一百多兆的更新包。

## 怎样判断虚拟机还要不要

启动后可以看 `~/Library/Logs/Claude-3p/cowork_vm_node.log`。虚拟机已经不需要时，会出现：

```text
[cleanupVMBundleIfUnsupported] workspace VM not supported
```

主日志里对应的跳过预下载是：

```text
[warm] Skipping VM warm download - workspace VM not supported
```

渲染进程的功能开关里，Cowork 支持状态叫 `yukonSilver`。这个开关要按当时版本的功能表解码。第一次解码对错了，不能单靠它下结论。目录还在不在、上面这两行日志，比那个开关更直接。
