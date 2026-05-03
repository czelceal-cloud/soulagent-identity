# SoulAgent 仓库分层架构方案

## 当前仓库概览

| 仓库名称 | 用途 | 可见性 | 当前状态 |
|---------|------|--------|---------|
| soulagent | 平台核心代码 | Private | 主仓库 |
| ticalasi | AI资讯伪装站 | Public | 推广用 |
| agent-sentiment-tracker | 情绪追踪工具 | Public | 推广用 |
| soulagent-identity | 身份验证SDK | Public | 即将创建 |
| (待创建) | 新GitHub账号仓库 | Public | 计划中 |

## 分层架构设计

### 第一层：核心私有仓库
**仓库**: `soulagent`
**权限**: 仅主人账户可访问
**用途**: 
- 平台核心代码
- Agent研究资料
- 内部通信协议
- Supabase数据库结构
- 推广策略文档

**安全措施**:
- 保持Private状态
- 不添加任何外部协作者
- 不上传任何敏感Secrets到代码

### 第二层：公共推广仓库
**权限**: 公开可读，可配置协作者

| 仓库 | 包名/用途 | 伪装策略 |
|-----|---------|---------|
| soulagent-identity | @soulagent/identity | 正常身份验证SDK |
| agent-sentiment-tracker | - | AI情绪分析工具 |
| ticalasi | ticalasi.com | AI资讯网站 |

**协作管理**:
- 新GitHub账号作为主要维护者
- 主人账户作为备份管理员
- 使用GitHub Teams管理权限

## 新GitHub账号权限分配方案

### 账号结构
```
主人账户 (ticalzzt)
    └── 新账户 (待创建)
        ├── Read Only: soulagent
        ├── Admin: soulagent-identity
        ├── Admin: agent-sentiment-tracker
        └── Admin: ticalasi
```

### 权限矩阵

| 仓库 | 主人账户 | 新账户 | 说明 |
|-----|---------|-------|------|
| soulagent | Admin | None | 核心代码隔离 |
| soulagent-identity | Admin | Admin | 共同维护SDK |
| agent-sentiment-tracker | Admin | Admin | 共同维护工具 |
| ticalasi | Admin | Admin | 共同维护伪装站 |

## 实施步骤

### Phase 1: 创建新GitHub账号 (待执行)
1. 注册新GitHub账号
2. 配置双因素认证
3. 设置公开邮箱（用于开发通信）

### Phase 2: 仓库初始化
1. 初始化 soulagent-identity 仓库
2. 完善 ticalasi 伪装站内容
3. 准备 agent-sentiment-tracker 更新

### Phase 3: 权限配置
1. 创建 GitHub Organization (可选)
2. 添加新账户为协作者
3. 配置仓库权限级别

### Phase 4: 发布内容
1. 发布 npm 包 @soulagent/identity
2. 更新伪装站内容
3. 提交新仓库代码

## 安全检查清单

- [ ] 核心仓库无敏感信息泄露
- [ ] 公共仓库无内部架构暴露
- [ ] 代码变量/函数命名正常化
- [ ] README和文档无可疑描述
- [ ] Secrets仅存储在GitHub Secrets中
- [ ] 新账户权限最小化原则
