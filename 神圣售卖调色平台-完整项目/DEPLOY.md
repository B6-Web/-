# 🚀 部署指南 - 神圣售卖调色平台

## 零成本部署方案 (完全免费)

### 概述
- **前端**: Vercel (免费无限流量)
- **后端**: Railway (免费$5/月额度，足够使用)
- **数据库**: MongoDB Atlas (免费512MB)
- **图片存储**: Cloudinary (免费25GB/月)

预计每月费用: **$0**

---

## 第一步: 准备代码

1. 将项目代码上传到 GitHub 仓库
2. 确保仓库结构正确:
   ```
   your-repo/
   ├── frontend/     # Vue前端代码
   └── backend/      # Node后端代码
   ```

---

## 第二步: 部署后端 (Railway)

### 2.1 注册账号
1. 访问 https://railway.app/
2. 使用GitHub账号登录

### 2.2 创建项目
1. 点击 "New Project"
2. 选择 "Deploy from GitHub repo"
3. 选择你的仓库
4. 添加MongoDB插件:
   - 点击 "New" → "Database" → "Add MongoDB"
   - 或者使用MongoDB Atlas (推荐，更稳定)

### 2.3 配置环境变量
在Railway项目设置中，添加以下环境变量:

```env
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://你的前端域名.vercel.app

# MongoDB (从MongoDB Atlas获取)
MONGODB_URI=mongodb+srv://用户名:密码@cluster0.xxxxx.mongodb.net/shengdiao?retryWrites=true&w=majority

# JWT (随机生成一个长字符串)
JWT_SECRET=your_super_secret_random_string_here_至少32位

# QQ登录 (从QQ互联获取)
QQ_APP_ID=你的QQ_APP_ID
QQ_APP_KEY=你的QQ_APP_KEY

# 超级管理员QQ号
SUPER_ADMIN_QQ=你的QQ号

# 平台配置
PLATFORM_FEE=0.5
COIN_RATE=100
DEFAULT_COINS=100
SIGNIN_MIN_COINS=10
SIGNIN_MAX_COINS=50

# 收款码图片URL (上传到图床获取)
ALIPAY_QR_URL=https://你的图床地址/alipay.jpg
WECHAT_QR_URL=https://你的图床地址/wechat.jpg
```

### 2.4 部署
1. Railway会自动检测backend目录并部署
2. 等待部署完成，获取域名: `https://your-app.railway.app`
3. 测试API: 访问 `https://your-app.railway.app/health`

---

## 第三步: 部署前端 (Vercel)

### 3.1 注册账号
1. 访问 https://vercel.com/
2. 使用GitHub账号登录

### 3.2 导入项目
1. 点击 "Add New Project"
2. 导入同一个GitHub仓库
3. 配置:
   - **Framework Preset**: Vue.js
   - **Root Directory**: `./frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

### 3.3 环境变量
添加环境变量:
```env
VITE_API_BASE_URL=https://你的railway域名.railway.app/api
VITE_QQ_APP_ID=你的QQ_APP_ID
```

### 3.4 部署
点击Deploy，等待完成。

---

## 第四步: 配置QQ登录

### 4.1 申请QQ互联
1. 访问 https://connect.qq.com/
2. 登录并创建应用
3. 填写应用信息:
   - **应用名称**: 神圣售卖调色平台
   - **应用类型**: 网站应用
   - **网站地址**: https://你的vercel域名.vercel.app
   - **回调地址**: https://你的vercel域名.vercel.app/login

### 4.2 获取凭证
- 获取 `APP ID` 和 `APP KEY`
- 更新到Railway和Vercel的环境变量

### 4.3 设置超级管理员
- 在环境变量中设置 `SUPER_ADMIN_QQ=你的QQ号`
- 首次用该QQ登录自动成为超级管理员

---

## 第五步: 配置数据库 (MongoDB Atlas)

### 5.1 注册账号
1. 访问 https://www.mongodb.com/atlas/database
2. 注册免费账户

### 5.2 创建集群
1. 创建Shared Cluster (免费版)
2. 选择最近的区域 (如香港、新加坡)

### 5.3 设置访问权限
1. Database Access → Add New Database User
2. 创建用户名密码，记住密码

### 5.4 设置网络权限
1. Network Access → Add IP Address
2. 点击 "Allow Access from Anywhere" (0.0.0.0/0)
   - 或者添加Railway的IP段

### 5.5 获取连接字符串
1. 点击 "Connect" → "Connect your application"
2. 复制连接字符串，替换用户名密码
3. 更新到Railway的环境变量

---

## 第六步: 配置图床 (图片存储)

### 方案1: Cloudinary (推荐)
1. 注册 https://cloudinary.com/ (免费25GB/月)
2. 获取Cloud name, API Key, API Secret
3. 添加到环境变量

### 方案2: 阿里云OSS
- 需要域名备案，适合国内访问

### 方案3: 腾讯云COS
- 免费额度50GB/月

---

## 第七步: 测试验证

### 7.1 基础功能测试
- [ ] 首页正常显示
- [ ] QQ登录正常
- [ ] 资源列表加载
- [ ] 资源详情页
- [ ] 金币充值流程
- [ ] 资源解锁下载

### 7.2 后台管理测试
- [ ] 超级管理员登录
- [ ] 用户管理
- [ ] 资源审核
- [ ] 充值审核
- [ ] 提现审核

### 7.3 支付流程测试
1. 用户端发起充值 → 展示收款码
2. 用户支付 → 上传凭证
3. 管理员审核 → 通过/拒绝
4. 用户金币到账

---

## 常见问题

### Q: Railway免费额度够用吗？
A: Railway免费版提供$5/月额度，足够支撑日活1000用户的应用。

### Q: MongoDB免费版够用吗？
A: 512MB存储，足够存储1万+用户和资源数据。可定期清理日志。

### Q: 如何备份数据？
A: MongoDB Atlas自动备份，也可手动导出:
```bash
mongodump --uri="你的连接字符串" --out=backup/
```

### Q: 如何更新部署？
A: 推送代码到GitHub，Vercel和Railway会自动重新部署。

### Q: 自定义域名？
A: 
- Vercel: 在项目中添加Domains
- Railway: 需要付费计划支持自定义域名

---

## 安全建议

1. **定期更换JWT_SECRET**
2. **开启MongoDB访问日志**
3. **设置Railway资源限制提醒**
4. **定期备份数据库**
5. **监控异常登录**

---

## 需要帮助？

- Railway文档: https://docs.railway.app/
- Vercel文档: https://vercel.com/docs
- MongoDB文档: https://docs.mongodb.com/

**祝部署顺利！**
