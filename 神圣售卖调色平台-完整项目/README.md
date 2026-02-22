# 🎨 神圣售卖调色平台 / 永久后期AE大佬

> 专业的影视后期资源分享平台，提供高质量AE工程、调色预设、特效素材。支持金币兑换系统，QQ一键登录，完整的后台管理。

## ✨ 功能特性

### 用户端
- 🔐 **QQ登录** - 一键登录，无需注册
- 🪙 **金币系统** - 充值、消费、提现完整闭环
- 📦 **资源大厅** - 分类浏览、搜索、解锁下载
- 📋 **任务大厅** - 签到、邀请、发布任务赚金币
- 👤 **个人中心** - 资料管理、我的资源、交易记录
- 💰 **钱包系统** - 充值审核、提现审核、金币流水

### 管理端
- 📊 **数据看板** - 用户统计、资源统计、交易统计
- 👥 **用户管理** - 封禁、设置管理员、查看详情
- ✔️ **资源审核** - 发布审核、上架下架
- 💳 **充值审核** - 支付凭证审核、金币发放
- 💸 **提现审核** - 提现申请处理、手续费设置
- ⚙️ **系统设置** - 平台参数配置

## 🏗️ 技术架构

### 前端
- **框架**: Vue 3 + TypeScript
- **状态管理**: Pinia
- **UI组件**: Element Plus
- **构建工具**: Vite
- **样式**: SCSS

### 后端
- **运行环境**: Node.js 18+
- **框架**: Express 4
- **数据库**: MongoDB (Mongoose)
- **认证**: JWT + QQ OAuth2.0
- **安全**: Helmet + CORS + Rate Limit

### 免费部署方案
| 服务 | 用途 | 免费额度 |
|------|------|----------|
| **Vercel** | 前端托管 | 无限流量 |
| **Railway** | 后端托管 | $5/月(足够) |
| **MongoDB Atlas** | 数据库 | 512MB存储 |
| **Cloudinary** | 图片存储 | 25GB/月 |

## 🚀 快速开始

### 1. 克隆项目
```bash
git clone https://github.com/yourusername/shengdiao-platform.git
cd shengdiao-platform
```

### 2. 后端部署 (Railway)

#### 2.1 创建MongoDB数据库
1. 访问 [MongoDB Atlas](https://www.mongodb.com/atlas/database)
2. 注册免费账户，创建Cluster
3. 获取连接字符串

#### 2.2 配置QQ登录
1. 访问 [QQ互联](https://connect.qq.com/)
2. 创建应用，获取App ID和App Key
3. 设置回调地址: `https://your-frontend-url.vercel.app/login`

#### 2.3 部署到Railway
1. 访问 [Railway](https://railway.app/)
2. 导入GitHub仓库
3. 添加环境变量 (复制backend/.env.example)
4. 自动部署完成

### 3. 前端部署 (Vercel)

#### 3.1 配置环境变量
编辑 `frontend/.env.production`:
```
VITE_API_BASE_URL=https://your-backend-url.railway.app/api
VITE_QQ_APP_ID=your_qq_app_id
```

#### 3.2 部署到Vercel
1. 访问 [Vercel](https://vercel.com/)
2. 导入GitHub仓库
3. 设置根目录为 `frontend`
4. 自动部署完成

### 4. 本地开发

#### 后端
```bash
cd backend
npm install
cp .env.example .env
# 编辑.env配置数据库和QQ登录
npm run dev
```

#### 前端
```bash
cd frontend
npm install
npm run dev
```

## 📁 项目结构

```
shengdiao-platform/
├── frontend/                 # Vue 3 前端
│   ├── src/
│   │   ├── api/             # API接口
│   │   ├── components/      # 公共组件
│   │   ├── router/          # 路由配置
│   │   ├── stores/          # Pinia状态管理
│   │   ├── styles/          # 全局样式
│   │   ├── utils/           # 工具函数
│   │   ├── views/           # 页面视图
│   │   │   ├── admin/       # 后台管理
│   │   │   └── ...          # 前台页面
│   │   ├── App.vue
│   │   └── main.ts
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                  # Node.js 后端
│   ├── src/
│   │   └── app.js           # 入口文件
│   ├── routes/              # 路由
│   │   ├── auth.js          # 认证
│   │   ├── resources.js     # 资源
│   │   ├── payment.js       # 支付
│   │   └── admin.js         # 管理
│   ├── models/              # 数据模型
│   │   ├── User.js
│   │   ├── Resource.js
│   │   ├── Order.js
│   │   └── CoinTransaction.js
│   ├── middleware/          # 中间件
│   │   └── auth.js          # JWT验证
│   ├── package.json
│   ├── .env.example
│   └── railway.toml
│
└── README.md
```

## ⚙️ 环境变量配置

### 后端 (.env)
```env
# 服务器
PORT=3000
FRONTEND_URL=https://your-frontend.vercel.app

# 数据库 (MongoDB Atlas免费版)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shengdiao

# JWT密钥 (随机生成)
JWT_SECRET=your_random_secret_key_here

# QQ登录 (QQ互联申请)
QQ_APP_ID=your_qq_app_id
QQ_APP_KEY=your_qq_app_secret

# 超级管理员QQ号
SUPER_ADMIN_QQ=123456789

# 平台配置
PLATFORM_FEE=0.5              # 提现手续费(元)
COIN_RATE=100                 # 1元=100金币
DEFAULT_COINS=100             # 新用户赠送金币
```

## 💰 支付系统说明

### 充值流程
1. 用户选择充值金额
2. 系统生成订单，展示收款二维码(您的个人支付宝/微信收款码)
3. 用户扫码支付，上传支付凭证截图
4. 管理员在后台审核凭证
5. 审核通过后，系统自动发放金币

### 提现流程
1. 用户申请提现，填写支付宝/微信账号
2. 系统冻结对应金币，扣除手续费(默认0.5元)
3. 管理员审核，线下转账给用户
4. 上传转账凭证，完成提现

## 🔒 安全说明

- ✅ JWT Token认证，7天有效期
- ✅ 密码加密存储 (bcrypt)
- ✅ API限流保护 (15分钟100请求)
- ✅ Helmet安全头部
- ✅ CORS跨域限制
- ✅ 管理员权限分级 (admin/superadmin)

## 📝 重要提示

### 合规性
- 平台仅作为资源分享中介，所有资源版权归属原作者
- 用户上传资源需确保拥有合法权利
- 建议添加免责声明，明确平台责任范围

### 支付合规
- 个人收款码模式适合小规模运营
- 如需大规模商用，建议申请微信支付/支付宝商家接口
- 未成年人运营需监护人协助处理收款

## 🤝 贡献指南

欢迎提交Issue和PR！

## 📄 开源协议

MIT License

## 💬 联系方式

- 项目 issues: [GitHub Issues]
- 邮箱: your-email@example.com

---

**⚠️ 免责声明**: 本项目仅供学习交流使用，请遵守当地法律法规，尊重知识产权。
