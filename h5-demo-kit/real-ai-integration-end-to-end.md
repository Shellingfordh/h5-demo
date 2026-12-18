# 真实 AI 接入完整链路说明

**用途**：说明「在原型 / H5 Demo 里直接接厂商 API」与「可上线的真实 AI 能力」的差别；给产品、研发、测试与项目干系人对照用。

**结论先行**：能调通厂商接口 ≠ 已完成 AI 接入。无防护、无服务端代理、无鉴权额度的 Demo 裸接，必然导致 Token 暴露与账单风险。

**硬性规则（不变）**：生产厂商 Key **不得**出现在客户端 / 仓库明文 / 前端包；客户端不得自选任意供应商 Base URL；公开 Demo 禁止裸接生产 Key。

**架构弹性（修正绝对表述）**：真实生产 AI 调用必须经**可信服务端边界**访问供应商。该边界可由业务后端和/或独立 AI Gateway 承担——是否拆独立 Gateway，取决于多供应商路由、协议适配、密钥池、限流、成本治理与运维复杂度。数据库 / 账本 / 会话落库按业务持久化需要配置，不是「任何 AI 场景都必须 Gateway + DB」的唯一形态；内部受控 PoC 也可由单一受保护后端直连供应商，但仍须密钥保护、访问控制、限流、超时与成本控制。

---

## 1. 为什么「Demo 直接接 API」不算接完

| 常见 Demo 写法 | 生产必须 |
|---|---|
| H5 / 前端直接 `fetch` 厂商地址 | 客户端**永远碰不到**厂商 Key |
| Key 写在前端、仓库明文或打进包 | Key 只在服务端 / Gateway / KMS / 密钥池 |
| 客户端随意拼 system prompt + 用户原文 | 业务后端**权威组装**上下文，客户端只传任务与输入 |
| 不鉴权、不落库、不扣费、不限流 | 会话、额度、审计、幂等、限流、审核全要 |
| 「能出一句回复」即验收通过 | 须过安全、计费、合规与任务编排验收 |

**一句话**：会调 API 是执行力；在 Demo 阶段不把生产密钥和真实调用链暴露出去，是工程判断。

---

## 2. 正确分层

```text
客户端（小程序 / H5）
  → 业务后端 Mobile（登录、额度、任务模板、查库、拼 Prompt、落库）
    → AI Gateway（Skill 路由、Key 池、限流、厂商协议、调用日志）
      → 供应商模型（LLM / Vision / ASR / TTS …）
```

| 层 | 应负责 | 不应负责 |
|---|---|---|
| 客户端 | UI、录音/上传、展示结果、重试意图 | 厂商 Key、最终权限/计费、伪造学习者上下文 |
| 业务后端 | JWT/设备、任务模板、档案与资产检索、权威 Prompt、会话落库、额度 | 把供应商 Key 下发给客户端；信任客户端任意 model/base_url |
| AI Gateway | App 认证、Skill/Channel、Key 池、限流/预算、流式、技术成本日志 | 替代业务后端做社交 / 学习者业务规则 |
| 供应商 | 推理 / 识别 / 合成 | 直接成为产品业务数据库 |

---

## 3. 一次完整调用时序（口语练习示例）

```text
用户说话或发文字
  → 客户端携带会话 JWT，上传音频或发送文本
  → 业务后端校验：登录 / 设备未撤销 / 额度足够 / 任务入口合法
  → 查库：学习者档案 + 语言资产 + Memory（按 learner 隔离）
  → 服务端组装 messages / context（不信任客户端 hint）
  → 内网调用 AI Gateway（带 app 凭证，不带用户密码）
  → Gateway 选 Skill、从 Key 池取密钥、限流、调用厂商
  → 流式或一次性返回
  → 业务后端解析结果、写会话消息、扣费、写审计
  → 可选：生成候选学习事件，确认后再写入语言资产
  → 客户端只渲染清洗后的结果（不回传 Key）
```

ASR / TTS / 拍照 Vision 应为**独立入口**，不能假设「一个 Chat 接口随便塞音频 + 图片」即生产能力。

---

## 4. 传参约定

### 4.1 客户端 → 业务后端（允许）

```json
{
  "task_preset_id": "skill-speaking-fluency",
  "entry_point": "study.training.speaking",
  "session_id": "sess_xxx",
  "client_message_id": "uuid-幂等键",
  "input": { "type": "text", "text": "I'd like a latte" },
  "asset_ids": ["asset_vocab_12"],
  "request_id": "req_xxx"
}
```

**禁止字段（客户端不得携带）**：

- 厂商 `api_key` / 给供应商的 `Authorization`
- 完整 system prompt 正文
- 任意 `model`、`base_url`、未白名单的采样参数
- 伪造的 `learner_id` / 权限或相关度分数

### 4.2 业务后端 → Gateway（内网）

```json
{
  "app_id": "kouyutong-prod",
  "skill": "LLM",
  "channel": "dashscope-qwen",
  "messages": [
    { "role": "system", "content": "（服务端按已发布 Prompt 版本拼好）" },
    { "role": "user", "content": "..." }
  ],
  "max_output_tokens": 800,
  "temperature": 0.4,
  "stream": true,
  "trace_id": "req_xxx",
  "billing_account": "user_wallet_ref"
}
```

Gateway 再映射为 DashScope / OpenAI 兼容等厂商协议；**Key 仅存在于 Gateway 密钥池**。

### 4.3 多模态入口（分接口）

| 能力 | 典型入口 | 说明 |
|---|---|---|
| 多轮对话 / 纠错 | Chat Completions | 文本与结构化输出 |
| 拍照讲解 | Vision Skill（经业务编排） | **先**上传落盘 + **平台内容安全**通过，再用已审 `media_id`/签名 URL 调 Vision；禁止客户端完整原图 Base64 绕过。V1 小程序 `imageBase64`→Lesson + Gateway `ImageSafetyGate`（中台自建）≠ 阿里云/微信内容安全，属风险债 |
| 语音识别 | HTTP / WebSocket ASR | 与 Chat 分离 |
| 语音合成 | TTS | Chat 出文本后再合成 |

---

## 5. 代码形态对照

### 5.1 错误：Demo 裸奔

```js
// ❌ 前端或无鉴权服务直打厂商 —— Token 暴露、账单可被刷爆
fetch('https://dashscope.aliyuncs.com/...', {
  headers: { Authorization: 'Bearer sk-写在前端或仓库里的key' },
  body: JSON.stringify({ model: 'qwen-plus', messages })
});
```

### 5.2 正确：客户端只打自家业务 API

```js
// ✅ 客户端
await api.post('/api/ai/chat', {
  task_preset_id: 'skill-speaking-fluency',
  entry_point: 'study.training.speaking',
  client_message_id: crypto.randomUUID(),
  input: { type: 'text', text: userText }
});
```

### 5.3 正确：业务后端编排（逻辑示意）

```js
// ✅ 鉴权 → 查库 → 权威拼装 → Gateway → 落库扣费
async function handleAiChat(user, body) {
  assertSession(user);
  await assertQuota(user.id, 'llm');
  const preset = await loadPublishedPreset(body.task_preset_id);
  const profile = await loadLearnerProfile(user.learner_id);
  const assets = await retrieveAssets(user.learner_id, preset.memory_policy, body.asset_ids);
  const messages = assemblePrompt(preset, profile, assets, body.input);
  const result = await gateway.chatCompletions({
    skill: 'LLM', messages, trace_id: body.request_id
  });
  await saveMessages(user, body.session_id, body.client_message_id, body.input, result);
  await debitQuota(user.id, result.usage);
  return sanitizeForClient(result);
}
```

---

## 6. 数据库与持久化（为何「接 AI」几乎必然要库）

| 存储 / 表（概念名） | 职责 |
|---|---|
| `user` / `session` / `device` | 登录、踢下线、JWT 撤销；被踢后 ASR/WS 也须拒绝 |
| `learner_profile` | 年龄段、水平、目标语、版本号 |
| `language_asset_*` | 词汇 / 短语 / 句子 / 语法 / 错误 / 场景等资产 |
| `memory_item` | 云记忆；社交原文默认不自动进 Memory |
| `ai_session` / `ai_message` | 多轮历史；`client_message_id` 幂等 |
| `task_preset` / `prompt_version` | 任务模板与 Prompt 发布版本 |
| `wallet` / `quota_ledger` | 额度扣减与对账 |
| `ai_invocation_log` | 调用、成本、延迟、失败原因（审计） |
| `content_moderation_log` | 敏感词 / 昵称 / 头像等审核留痕 |
| 向量索引（可选） | Embedding 检索 / RAG |

**对干系人说明**：要求 Demo「接真实 AI + 个人资产回写 + 多端同步」，等价于提前启动业务后端 + Gateway + 账本与资产库的正式研发，而不是「多写一行 fetch」。还要正式开发干什么？正因为 Demo 故意不做这些，才有空间快速验证交互。

---

## 7. 上线前最低防护清单

1. Key 永不进客户端；Gateway Key 池 + 轮换 + 泄露作废  
2. JWT / 设备会话全链路校验（含 ASR WebSocket）  
3. 限流 + 日配额 + 钱包扣费（防刷爆账单）  
4. 幂等键（超时重试不重复扣费、不重复写消息）  
5. 内容审核 fail-closed  
6. Prompt / 模型参数白名单；禁止客户端指定任意 Base URL（防 SSRF）  
7. 调用与成本审计日志  
8. 演示 / 联调环境独立配额与密钥，禁止把生产 Key 挂公网 Demo  

若业务方要求「现在就要看真实模型效果」，正确姿势是：**内网或受控演示环境** + Key 仅在服务端 + 独立配额与限流 + 不把该环境当作对外原型验收包。

---

## 8. 真 API 四件套详解：代理 · 鉴权 · 额度门禁 · 审计

> 领导常说「Demo 接一下真 API，我要真实体验」。下面四项不是「工程师洁癖」，而是**账单、合规、账号安全**的硬边界。缺任何一项，公网 Demo 接真模型都会变成可被刷的开放水龙头。

### 8.1 代理（Proxy / 可信服务端边界）

**是什么**  
客户端**永远不直连** DashScope / OpenAI 等厂商域名；一律先打自家业务 API 或 AI Gateway，由服务端持 Key 再转发到供应商。

**为什么必须有**

| 风险 | 没有代理时 | 有代理时 |
|---|---|---|
| Key 泄露 | Key 写进 JS / 包体 / 仓库，任何人打开 DevTools 或反编译即可盗用 | Key 只在服务端 / KMS / 密钥池，客户端拿不到 |
| 账单被刷 | 盗用者可无限调用，费用记在你公司账户上 | 可按用户 / IP / App 限流、熔断、日预算 |
| SSRF / 任意 URL | 客户端可塞任意 `base_url`，打内网或恶意站 | 仅白名单渠道；禁止客户端指定厂商地址 |
| 协议碎片 | 各端各自适配厂商协议与流式 | Gateway 统一协议适配、重试、超时 |
| 内容先审 | 客户端可把未审图片 / 文本直接塞给厂商 → 域名/Key 被处置 | 服务端可先平台内容安全，再决定是否调 Vision/LLM |

**最小形态（不必一上来拆独立 Gateway）**

```text
小程序/H5 → 业务后端（持 Key 或调内网 Gateway）→ 厂商
```

内部受控 PoC 可以是「一台受保护后端直连供应商」，但仍须：Key 不进前端、有访问控制、有限流与超时。  
**公网可打开的 Demo 禁止**「前端 `fetch(厂商地址) + Bearer sk-...`」。

**和「领导要听真声音」怎么对齐**  
开一场**内网 / VPN / 本机代理**专场：浏览器仍打你们的后端，后端用**演示专用 Key + 独立配额**调真模型。体验是真的，Key 与生产账单仍隔离。

---

### 8.2 鉴权（Authentication & Authorization）

**是什么**  
每次 AI 相关请求（Chat / Lesson / ASR / TTS / WS）都必须证明：**谁在调用、这台设备是否仍有效、是否有权碰这笔资源**。

**分两层（别混）**

| 层 | 解决什么 | 典型手段 |
|---|---|---|
| **认证**（你是谁） | 防止匿名刷接口 | 登录后的 JWT / Session；设备绑定 `device_session_id` |
| **授权**（你能做什么） | 防止越权读别人会话/资产、越权调管理能力 | 资源归属校验（`user_id` / `learner_id`）；群聊 `role`；管理端 RBAC |

**为什么 AI 链路特别敏感**

1. **每一调用都花钱** —— 未登录或伪造 Token 一旦放行，等于开放付费 API。  
2. **流式 / WebSocket 也要鉴权** —— 只拦普通 HTTP、不拦 SSE/ASR WS，等于门开一半。  
3. **被踢设备必须全链路失效** —— 第 4 台登录挤掉旧设备后，旧 JWT 即使未过期，业务 API、Gateway、上传、社交写都必须拒绝（如 `SESSION_REPLACED`）。  
4. **不信任客户端自报身份** —— `learner_id`、`owner_id`、权限标记必须以服务端会话为准重建，禁止「我传个别人的 learner 就读别人的 Memory」。

**真 API 最低鉴权清单**

- 受保护路由校验：Token 有效 + 账号未封禁 + `device_session_id` 仍 ACTIVE  
- AI Gateway 不接受「只有厂商 Key、没有 App/用户上下文」的公网直打  
- 管理端与 C 端 Token **分域**，不能共用一把万能钥匙  

**Demo 可以简化什么**  
交互 Demo 可用模拟登录；**一旦接真 Key**，至少要有：可撤销的登录态、演示账号白名单、禁止匿名调真模型。

---

### 8.3 额度门禁（Quota Gate）

**是什么**  
在真正向厂商发起计费调用**之前或之后按规则**，用账本约束「还能不能用 AI」。常见形态：负余额停用、单次预检、日限额、用户/租户预算、演示专用软顶。

**为什么必须有（和鉴权不同）**

| | 鉴权 | 额度门禁 |
|---|---|---|
| 问的问题 | 你是不是合法用户？ | 这个用户（或这个 Demo 环境）还准不准继续烧钱？ |
| 防什么 | 匿名、盗号、越权 | **已登录用户刷爆**、脚本循环、误触连环重试 |
| 没有时 | 外人也能调 | 自己人 / 测试号也能把月预算打穿 |

**生产常见规矩（口语通类产品）**

1. **直扣制**：按真实用量扣学习额度 / 钱包；允许短暂为负（真实成本事后才知道），**负余额后停用全部 AI**（讲解 / 对话 / 训练 / 朗读 / 同传等）。  
2. **唯一门禁函数**：全站 AI 入口汇聚到同一套 `requireQuota` / 等价校验，避免某个喇叭按钮漏拦。  
3. **幂等**：超时重试带 `client_message_id`，成功过的调用不重复扣费。  
4. **环境隔离**：生产 Key + 生产账本 ≠ 演示 Key + 演示软顶；公网 Demo 若必须真调，用**演示专用配额**并设硬顶（日/周上限）。

**完整演示版（H5）可以怎么做**  
本地 / `?demo=1` / 注入 `KYT_DEMO_MODE` 时**放行交互**并自动补足演示额度，避免「积分为 0 喇叭读不了」——这是**演示体验策略**，**不是**生产可以关掉门禁的理由。生产仍须负余额/预算硬拦。

**对干系人一句话**  
「接真 API」若没有额度门禁，等于给每个能打开页面的人一张不限额度的云账单信用卡。

---

### 8.4 审计（Audit / Invocation Logging）

**是什么**  
把「谁、在什么时候、用哪个 Skill/模型、花了多少、成功还是失败、关联哪次会话」写成**不可随意篡改的事实记录**，供对账、客服、合规、排障使用。

**审计记什么（最低字段）**

| 类别 | 示例字段 |
|---|---|
| 身份 | `user_id`、`device_session_id`（脱敏）、租户 |
| 调用 | `trace_id` / `request_id`、`skill`、渠道、模型、是否流式 |
| 业务 | `session_id`、`task_preset_id`、入口（拍照/对话/TTS…） |
| 成本 | Token / 字符用量、折算额度、扣费前后余额 |
| 结果 | 成功 / 超时 / 审核拒绝 / 厂商错误码、延迟 ms |
| 安全 | 内容安全单号（若有）、操作者（管理端） |

**明确不要记进日志的**  
完整厂商 Key、用户密码、完整原图 Base64、可还原的完整儿童敏感档案、无必要的完整私聊正文明文（按合规最小必要）。

**为什么「听一句真 TTS」也要审计**

1. **对账**：财务问「这周 ASR/TTS 为何暴涨」——没有调用日志无法回答。  
2. **客服**：用户说「扣了没出声」——用 `trace_id` 查是合成失败还是播放被拦。  
3. **合规**：监管或内容安全追溯「哪次把图送进了视觉模型」。  
4. **防扯皮**：区分 Demo 软额度展示与真实供应商账单。

**审计 ≠ 运营大屏**  
先保证**每笔真调用有一条结构化记录且可按用户/日聚合**；大屏、导出、告警可以后加。没有落库的「只打厂商」= 事后无法审计。

---

### 8.5 四件套如何叠在一次真调用上

```text
用户点喇叭 / 发对话
  →【鉴权】JWT + 设备会话仍有效？否则 401 / SESSION_REPLACED
  →【额度门禁】余额/预算是否允许本次 AI？否则引导充值，不调厂商
  →【代理】业务后端或 Gateway 持 Key，白名单渠道调供应商
  →【审计】写入 invocation：trace、模型、用量、成败、扣费
  → 客户端只收到清洗后的文本/音频 URL，永远收不到 Key
```

缺代理 → Key 与账单暴露。  
缺鉴权 → 匿名白嫖。  
缺额度 → 登录用户也能刷穿预算。  
缺审计 → 出了事无法对账、无法客服、无法合规说明。

**因此**：公网 Demo 的正确产品定位是「验交互」；真模型体验用**受控专场（内网 + 演示 Key + 独立配额 + 有审计）**，而不是把四件套拆掉塞进对外原型包。

---

## 9. 给非研发干系人的一句话

> 完整真实 AI = 鉴权 → 业务查库组装上下文 → 内网 Gateway 持 Key 调模型 → 结果落库扣费审计 → 客户端只吃清洗后的结果。  
> 数据库与防护不是「多余工作」，而是会话、资产、计费、合规的载体；没有它们就没有真实 App，只有裸奔的 API 调用。  
> **代理防盗 Key，鉴权防匿名，额度防刷爆，审计防扯皮**——四件缺一，就不该在公网 Demo 上接生产级真 API。

---

## 修订

| 日期 | 说明 |
|---|---|
| 2026-12-11 | 写入 `Shellingfordh/h5-demo`：真实 AI 端到端链路、传参、库表、防护与 Demo 边界 |
| 2026-12-15 | 拍照 Vision：平台内容安全先审；Base64 直送标为风险债 |
| 2026-12-18 | 增补 §8：真 API 四件套（代理 / 鉴权 / 额度门禁 / 审计）详细说明与干系人对齐口径 |
