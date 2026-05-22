# 基于 Golang 和 React 的 IP 地址管理平台 (IPAM)

## 🛠 技术栈
- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS + Ant Design + Zustand
- **Backend**: Golang (Gin) + GORM
- **Database**: SQLite (100% Native Go, 无 CGO 依赖) - 数据存储在 `backend_data` Docker Volume 中以作持久化

## 🚀 启动指南 (How to Run)
1. 确保系统已安装 Docker 和 Docker Compose。
2. 在项目根目录执行：
   ```bash
   docker compose up --build -d
   ```
3. 等待容器启动完成。容器会在首次启动时自动初始化表结构并填入（Seed）测试数据！

## 🔗 服务地址 (Services)
- **Frontend**: http://localhost:3010
- **Backend API**: http://localhost:8000/api
- **Database**: 嵌入在后端容器的 `/app/data/ipam.db`。无需额外连接暴露端口。

## 🧪 测试账号
首次启动系统已内置演示数据。您可以使用以下账号进行测试：

1. **管理员账号**（具有所有功能权限：创建分组、设置网络段、分配权限等）：
   - 用户名: `admin`
   - 密码: `123456`

2. **普通账号**（受限账号：已直接授权测试网段或继承了研发组的部分网段权限）：
   - 用户名: `testuser`
   - 密码: `user123`

## 💡 特性 (Features)
1. **纯净容器化化交付**: 无第三方外部数据库依赖，纯粹的独立部署方案。
2. **玻璃拟态设计**: 前端运用了最新 Glassmorphism 与现代化视觉设计，增强了视觉效果和用户体验。
3. **丰富的权限颗粒度控制**: 实现用户以及用户组为单位的分组管理（读/写分配）。
4. **安全加固**: 使用 JWT 进行会话管理，密码进行 BCrypt 强加密哈希。
