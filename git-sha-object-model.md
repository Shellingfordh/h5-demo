# Git 对象与 SHA-1 原理速记

> 记录 Git 里 SHA 是什么、怎么算、区分什么、怎么用。
> 示例中的哈希值均为实测结果，可直接复现。

---

## 1. SHA-1 是什么

SHA-1 是一种哈希函数：输入任意字节，输出固定 160 位（40 位十六进制字符串）。

性质：

| 性质 | 说明 |
|---|---|
| 确定性 | 相同输入永远得到相同输出 |
| 雪崩效应 | 改 1 个字节，输出完全变样 |
| 不可逆 | 只能由内容算哈希，不能由哈希反推内容 |
| 抗碰撞 | 理论上不同内容可能撞同一哈希，但 2017 年 SHA-1 已被攻破（SHAttered） |

Git 使用的是**带碰撞检测的 SHA-1（sha1dc）**，检测到碰撞会拒绝；Git 也在向 SHA-256 迁移。

---

## 2. Git 对象的哈希公式

Git 里所有对象都以统一格式计算哈希：

```
对象哈希 = SHA1( "<类型> <字节数>\0" + 对象内容 )
```

对象类型只有四种：`blob`、`tree`、`commit`、`tag`。

| 对象 | 内容 | 区分什么 | 不区分什么 |
|---|---|---|---|
| **blob** | 文件原始字节 | 文件内容 | 文件名、路径、权限、修改时间 |
| **tree** | 每条 `mode 文件名\0<子对象SHA>` | 目录结构（名字、权限、子目录） | 文件内容本身（只存引用） |
| **commit** | tree SHA + 父 commit SHA + 作者/提交者 + 时间 + 提交信息 | 版本历史与谱系 | 工作区未提交内容 |
| **tag** | 被指向对象 SHA + 标签名 + 说明 | 发布标记 | — |

关键点：**类型也参与哈希**，所以同样内容的 blob 与 commit 不会撞 SHA。

---

## 3. 实测示例

### 3.1 文件内容 → blob SHA

```bash
printf 'hello\n' > a.txt
git hash-object a.txt
# ce013625030ba8dba906f756967f9e9ca394464a

# 手算验证（"hello\n" 是 6 字节）：
printf 'blob 6\0hello\n' | shasum -a 1
# ce013625030ba8dba906f756967f9e9ca394464a
```

### 3.2 同内容不同文件名 → blob SHA 相同（去重）

```bash
printf 'hello\n' > a.txt
printf 'hello\n' > b.txt
git add a.txt b.txt
git rev-parse HEAD:a.txt   # ce013625...
git rev-parse HEAD:b.txt   # ce013625...  同一个 SHA
```

Git 只存一份对象，两个路径都指向它。

### 3.3 改名：blob 不变，tree 和 commit 变

```bash
git mv a.txt c.txt
git commit -m "rename"

git rev-parse HEAD:c.txt      # ce013625...   blob 不变（内容没变）
git rev-parse HEAD^{tree}     # b5b0cccc... → bd9b7157...   tree 变了（名字变了）
git rev-parse HEAD            # b1c1b1e2... → 0812022e...   commit 变了
```

### 3.4 改一个字节

```bash
printf 'hello!\n' > d.txt
git hash-object d.txt
# 4effa19f4f75f846c3229b9dbdbad14eff362f32   ← 完全不同的哈希
```

---

## 4. 什么会变、什么不会变（blob SHA）

| 操作 | blob SHA 是否变化 |
|---|---|
| 修改任意一个字节（哪怕加一个空格） | **变** |
| 文件改名 / 移动目录 | 不变 |
| 修改时间、权限、属主 | 不变 |
| 同一份内容在 GitHub 和 GitLab | **完全一样** |

---

## 5. Git 拿 SHA 干什么

1. **内容寻址存储**：对象存于 `.git/objects/<前2位>/<后38位>`
2. **去重**：相同内容只存一份（a.txt、b.txt 共享一个 blob）
3. **完整性校验**：clone / fetch 时逐对象核对哈希
4. **快速比较差异**：比 SHA 即可，不用逐字节读
5. **串联历史（Merkle 树）**：commit 通过 tree SHA 和 parent SHA 指向其他对象；改动任何历史内容，后续所有 commit SHA 都会变

---

## 6. 跨仓库内容校验

因为 blob SHA 只由内容决定，可以用 API 直接对比两个仓库同名文件的 SHA，无需下载：

```bash
# GitHub：取某次提交的完整文件树
gh api "repos/<owner>/<repo>/git/trees/<sha>?recursive=1"

# GitLab：按路径递归列文件（返回的 id 即 blob SHA）
curl --header "PRIVATE-TOKEN: <token>" \
  "https://<gitlab-host>/api/v4/projects/<id>/repository/tree?ref=master&path=<dir>&recursive=true&per_page=100"
```

同路径、同 blob SHA → 内容逐字节一致；只要有一个字节不同，SHA 必然不同。

> 小提示：`git ls-tree -r --name-only` 会对非 ASCII 路径转义，想拿到原始中文路径需要 `git -c core.quotepath=false`。

---

## 7. 三种常见 SHA 的区别

| 名称 | 由什么算出 | 何时变化 |
|---|---|---|
| blob SHA | 文件内容 | 内容改动才变 |
| tree SHA | 目录条目（名字、mode、子对象 SHA） | 改名、增删文件、子内容变化都会变 |
| commit SHA | tree + 父提交 + 作者/时间 + 提交信息 | 以上任意一项变化，或重新提交（时间不同）都会变 |

所以：**同样内容重新 commit 一次，commit SHA 不同，但 blob SHA 不变。**

---

## 8. 一句话总结

SHA-1 在 Git 里是**内容的身份证**：区分的是"内容是什么"，不是"它叫什么名字"。
内容相同 SHA 就相同；改名不影响 blob SHA，但会让上层 tree 和 commit 的 SHA 变化。
