# 电影影视论坛网站

一个基于 Vue 3 + TypeScript + Supabase 构建的电影影视论坛平台，用户可以浏览电影信息、发布讨论帖子和影评。

## 项目简介

这是一个电影影视论坛网站，提供以下核心功能：
- 🎬 电影信息浏览和详情查看
- 💬 论坛讨论和影评发布
- 👤 用户个人资料管理
- 🔍 电影相关帖子搜索和浏览

## 技术栈

- **前端框架**: Vue 3 (Composition API + setup语法糖)
- **类型系统**: TypeScript
- **路由管理**: Vue Router 4
- **状态管理**: Pinia
- **后端服务**: Supabase (数据库 + 认证)
- **构建工具**: Vite
- **部署平台**: Netlify

## 项目结构

```
filmweb/
├── src/
│   ├── components/        # 组件目录
│   │   └── layout/       # 布局组件（Header, Footer）
│   ├── views/            # 页面视图
│   │   ├── HomeView.vue      # 首页
│   │   ├── MoviesView.vue    # 电影列表页
│   │   ├── MovieDetailView.vue # 电影详情页
│   │   ├── ForumView.vue     # 论坛页面
│   │   ├── ProfileView.vue   # 个人资料页
│   │   ├── LoginView.vue     # 登录页面
│   │   └── RegisterView.vue  # 注册页面
│   ├── router/           # 路由配置
│   ├── stores/           # Pinia状态管理
│   │   ├── authStore.ts     # 用户认证状态
│   │   ├── movieStore.ts    # 电影相关状态
│   │   └── postStore.ts     # 帖子相关状态
│   ├── services/         # 服务层
│   │   └── supabase.ts      # Supabase客户端和数据库操作
│   ├── App.vue          # 根组件
│   └── main.ts          # 入口文件
├── package.json
└── README.md
```

## 数据库设计

### 1. users 表（用户表）
存储用户的基本信息，扩展 Supabase Auth 的用户数据。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键，关联 Supabase Auth 的 user.id |
| email | text | 用户邮箱（必填） |
| username | text | 用户名（必填） |
| avatar_url | text | 头像URL（可选） |
| bio | text | 个人简介（可选） |
| created_at | timestamptz | 创建时间 |
| updated_at | timestamptz | 更新时间 |

### 2. movies 表（电影表）
存储电影的基本信息。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| title | text | 电影标题（必填） |
| description | text | 电影描述（可选） |
| release_year | integer | 上映年份（可选） |
| director | text | 导演（可选） |
| genre | text | 类型/流派（可选） |
| poster_url | text | 海报图片URL（可选） |
| duration | integer | 时长（分钟，可选） |
| rating | numeric | 评分（可选） |
| created_at | timestamptz | 创建时间 |
| updated_at | timestamptz | 更新时间 |

### 3. posts 表（帖子表）
存储论坛帖子和影评。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| title | text | 帖子标题（必填） |
| content | text | 帖子内容（必填） |
| user_id | uuid | 用户ID，外键关联 users.id |
| movie_id | uuid | 关联的电影ID，外键关联 movies.id（可选） |
| post_type | text | 帖子类型：discussion（讨论）/ review（影评）/ question（提问） |
| like_count | integer | 点赞数（默认0） |
| view_count | integer | 浏览数（默认0） |
| is_pinned | boolean | 是否置顶（默认false） |
| created_at | timestamptz | 创建时间 |
| updated_at | timestamptz | 更新时间 |

### 4. comments 表（评论表）
存储对帖子的评论，支持嵌套回复。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| content | text | 评论内容（必填） |
| user_id | uuid | 用户ID，外键关联 users.id |
| post_id | uuid | 帖子ID，外键关联 posts.id |
| parent_id | uuid | 父评论ID，外键关联 comments.id（可选，用于嵌套回复） |
| like_count | integer | 点赞数（默认0） |
| created_at | timestamptz | 创建时间 |
| updated_at | timestamptz | 更新时间 |

### 5. post_likes 表（帖子点赞表）
记录用户对帖子的点赞，防止重复点赞。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 用户ID，外键关联 users.id |
| post_id | uuid | 帖子ID，外键关联 posts.id |
| created_at | timestamptz | 创建时间 |

**唯一约束**：`(user_id, post_id)` - 确保每个用户对每个帖子只能点赞一次

### 6. comment_likes 表（评论点赞表）
记录用户对评论的点赞。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 用户ID，外键关联 users.id |
| comment_id | uuid | 评论ID，外键关联 comments.id |
| created_at | timestamptz | 创建时间 |

**唯一约束**：`(user_id, comment_id)` - 确保每个用户对每个评论只能点赞一次

### 7. movie_favorites 表（电影收藏表）
记录用户收藏的电影。

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 用户ID，外键关联 users.id |
| movie_id | uuid | 电影ID，外键关联 movies.id |
| created_at | timestamptz | 创建时间 |

**唯一约束**：`(user_id, movie_id)` - 确保每个用户对每个电影只能收藏一次

## 数据库表创建

在开始使用项目之前，需要先在 Supabase 中创建数据库表。

### 快速创建表（推荐）

1. 登录你的 Supabase 项目：https://app.supabase.com
2. 进入项目后，点击左侧菜单的 **SQL Editor**
3. 点击 **New Query** 创建新查询
4. 打开项目根目录下的 `supabase_schema.sql` 文件
5. 复制整个 SQL 脚本内容并粘贴到 SQL Editor 中
6. 点击 **Run** 或按 `Ctrl+Enter` 执行

执行成功后，你将看到以下表：
- `users` - 用户表
- `movies` - 电影表
- `posts` - 帖子表
- `comments` - 评论表
- `post_likes` - 帖子点赞表
- `comment_likes` - 评论点赞表
- `movie_favorites` - 电影收藏表

**注意**：所有表已通过 Supabase MCP 自动创建，包含完整的 RLS（行级安全）策略和索引优化。

## 环境变量配置

在项目根目录创建 `.env` 文件，配置以下环境变量：

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 如何获取 Supabase 配置信息

1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择你的项目（如果没有项目，先创建一个）
3. 进入左侧菜单的 **Settings** > **API**
4. 在 **Project URL** 部分，复制 URL（例如：`https://xxxxx.supabase.co`）
5. 在 **Project API keys** 部分，复制 **anon** `public` key（这是公开的客户端密钥，可以安全地在前端使用）

### 如何禁用邮箱验证（跳过邮箱验证步骤）

如果你希望用户注册后可以直接登录，无需验证邮箱，请按以下步骤操作：

1. 登录 [Supabase Dashboard](https://app.supabase.com)
2. 选择你的项目
3. 进入左侧菜单的 **Authentication** > **Providers**
4. 找到 **Email** 提供商（默认已启用）
5. 在 **Email** 设置中，找到 **"Confirm email"** 选项
6. **取消勾选** "Confirm email"（禁用邮箱确认）
7. 点击 **Save** 保存设置

**重要提示**：
- 禁用邮箱验证后，用户注册后可以立即登录，无需点击邮箱中的验证链接
- 这适合开发和测试环境，生产环境建议启用邮箱验证以提高安全性
- 修改设置后，新注册的用户将不受邮箱验证限制
- 对于已注册但未验证的用户，你可能需要在 Supabase Dashboard 中手动验证他们的邮箱，或者让他们重新注册

**📖 详细步骤指南**：如果遇到问题，请查看 [快速禁用邮箱验证.md](./快速禁用邮箱验证.md) 文件，里面有更详细的步骤说明和常见问题解答。

### 重要提示

- `.env` 文件包含敏感信息，**不要**提交到 Git 仓库
- 如果遇到 "Invalid API key" 错误，请检查：
  - `.env` 文件是否在项目根目录
  - 环境变量名称是否正确（必须以 `VITE_` 开头）
  - 是否重启了开发服务器（修改 `.env` 后需要重启）
  - API key 是否完整复制（没有多余空格或换行）

## 安装和运行

### 安装依赖
```bash
npm install
```

### 开发模式运行
```bash
npm run dev
```

### 构建生产版本
```bash
npm run build
```

### 预览生产构建
```bash
npm run preview
```

## 功能说明

### 1. 电影管理
- **获取电影列表**: `databaseService.getMovies()` - 获取所有电影，按创建时间倒序排列
- **获取电影详情**: `databaseService.getMovieById(id)` - 根据ID获取单个电影详情
- **创建电影**: `databaseService.createMovie(movie)` - 添加新电影到数据库

### 2. 帖子管理
- **获取所有帖子**: `databaseService.getPosts()` - 获取所有帖子，包含用户和电影关联信息
- **获取电影相关帖子**: `databaseService.getPostsByMovie(movieId)` - 获取指定电影的所有帖子
- **创建帖子**: `databaseService.createPost(post)` - 发布新帖子
- **更新帖子**: `databaseService.updatePost(id, updates)` - 更新帖子内容
- **删除帖子**: `databaseService.deletePost(id)` - 删除帖子

### 2.1 发布帖子功能
用户可以在论坛页面点击"发布新帖"按钮，进入发布帖子页面。发布帖子需要：
- **登录状态**: 只有登录用户才能发布帖子
- **必填字段**:
  - 帖子标题（最多200字符）
  - 帖子内容
  - 帖子类型（讨论/影评/提问）
- **可选字段**:
  - 关联电影（可以从电影列表中选择）
- **发布流程**:
  1. 用户填写帖子信息
  2. 点击"发布帖子"按钮
  3. 系统验证表单并保存到数据库
  4. 发布成功后自动跳转到论坛页面，并显示成功提示
  5. 新发布的帖子会出现在帖子列表顶部

### 2.2 帖子点赞
- **切换点赞状态**: `databaseService.togglePostLike(userId, postId)` - 点赞/取消点赞帖子
- **检查是否已点赞**: `databaseService.checkPostLike(userId, postId)` - 检查用户是否已点赞
- **获取点赞数**: `databaseService.getPostLikesCount(postId)` - 获取帖子点赞总数

### 3. 评论管理
- **获取帖子评论**: `databaseService.getCommentsByPost(postId)` - 获取指定帖子的所有评论
- **获取评论详情**: `databaseService.getCommentById(id)` - 根据ID获取评论信息
- **创建评论**: `databaseService.createComment(comment)` - 发布新评论（支持嵌套回复）
- **更新评论**: `databaseService.updateComment(id, updates)` - 更新评论内容
- **删除评论**: `databaseService.deleteComment(id)` - 删除评论

### 3.1 评论点赞
- **切换点赞状态**: `databaseService.toggleCommentLike(userId, commentId)` - 点赞/取消点赞评论
- **检查是否已点赞**: `databaseService.checkCommentLike(userId, commentId)` - 检查用户是否已点赞

### 4. 电影收藏
- **切换收藏状态**: `databaseService.toggleMovieFavorite(userId, movieId)` - 收藏/取消收藏电影
- **检查是否已收藏**: `databaseService.checkMovieFavorite(userId, movieId)` - 检查用户是否已收藏
- **获取用户收藏**: `databaseService.getUserFavorites(userId)` - 获取用户收藏的所有电影
- **获取收藏数**: `databaseService.getMovieFavoritesCount(movieId)` - 获取电影收藏总数

### 5. 用户管理
- **获取用户列表**: `databaseService.getUsers()` - 获取所有用户
- **获取用户详情**: `databaseService.getUserById(id)` - 根据ID获取用户信息
- **创建用户**: `databaseService.createUser(user)` - 创建新用户（通常在注册时使用）

### 6. 用户认证
- **用户登录**: `authStore.login(email, password)` - 用户登录
- **用户注册**: `authStore.register(email, password, username?)` - 用户注册
- **用户登出**: `authStore.logout()` - 用户登出
- **初始化认证状态**: `authStore.init()` - 检查当前登录状态
- **认证状态**: `authStore.isAuthenticated` - 是否已登录
- **当前用户**: `authStore.user` - 当前登录用户信息

## 路由说明

- `/` - 首页
- `/movies` - 电影列表页
- `/movie/:id` - 电影详情页
- `/forum` - 论坛页面
- `/forum/create` - 发布帖子页面（需要登录）
- `/profile` - 个人资料页（需要登录）
- `/login` - 登录页面
- `/register` - 注册页面

## 开发计划

- [x] 项目初始化和基础配置
- [x] Supabase 数据库表设计
- [x] 用户认证功能（登录/注册）
- [ ] 电影信息展示
- [x] 论坛帖子功能（发布帖子）
- [x] 评论功能（支持嵌套回复）
- [x] 点赞功能（帖子点赞、评论点赞）
- [x] 收藏功能（电影收藏）
- [ ] 搜索功能
- [ ] 响应式设计优化

## 故障排除

### 问题：首页一直显示"加载中..."

如果进入首页后一直显示"加载中..."，请按以下步骤排查：

#### 1. 检查环境变量配置

打开浏览器控制台（F12），查看是否有以下错误信息：

- ❌ **缺少环境变量**：如果看到 `缺少必需的环境变量: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY`
  - 解决：检查项目根目录是否有 `.env` 文件
  - 确保 `.env` 文件包含正确的配置（参考上面的"环境变量配置"部分）
  - **重要**：修改 `.env` 后必须重启开发服务器（停止后重新运行 `npm run dev`）

#### 2. 检查数据库连接

打开浏览器控制台，查看日志信息：

- ✅ **正常情况**：应该看到 `✅ Supabase 环境变量已加载` 和 `✅ 数据库连接正常`
- ❌ **连接失败**：如果看到 `❌ 数据库连接测试失败` 或 `❌ 数据库查询错误`
  
  **可能原因和解决方案**：
  
  - **API Key 无效**：
    - 检查 `.env` 文件中的 `VITE_SUPABASE_ANON_KEY` 是否正确
    - 确保没有多余的空格或引号
    - 重新从 Supabase Dashboard 复制 API Key
  
  - **movies 表不存在**：
    - 登录 Supabase Dashboard
    - 进入 SQL Editor
    - 执行创建表的 SQL 脚本（参考"数据库表创建"部分）
  
  - **网络连接问题**：
    - 检查网络连接
    - 检查 Supabase 服务状态：https://status.supabase.com
    - 检查防火墙或代理设置

#### 3. 检查数据库表和数据

- **表不存在**：确保已创建 `movies` 表（参考"数据库表创建"部分）
- **表为空**：如果表存在但没有数据，首页会显示"暂无热门电影"
  - 可以通过 Supabase Dashboard 的 Table Editor 手动添加测试数据
  - 或者通过应用的"添加电影"功能添加数据

#### 4. 查询超时问题

如果看到 `查询超时：数据库查询超过15秒未响应` 错误：

**可能原因**：
1. **网络连接慢或不稳定**
   - 检查网络连接速度
   - 尝试刷新页面
   - 检查是否有代理或VPN影响连接

2. **Supabase 服务异常**
   - 检查 Supabase 服务状态：https://status.supabase.com
   - 登录 Supabase Dashboard 检查项目状态
   - 尝试在 Supabase Dashboard 的 SQL Editor 中直接执行查询测试

3. **RLS 策略问题**（虽然已检查，但可能仍有问题）
   - 登录 Supabase Dashboard
   - 进入 **Authentication** > **Policies**
   - 找到 `movies` 表
   - 确保有名为 "Anyone can view movies" 的策略，允许 `SELECT` 操作
   - 策略条件应该是 `true`（无条件允许）

4. **浏览器或防火墙阻止请求**
   - 检查浏览器控制台的 Network 标签页，查看是否有被阻止的请求
   - 检查防火墙设置
   - 尝试使用不同的浏览器或网络

#### 5. 查看详细错误信息

打开浏览器控制台（F12），查看 Console 标签页：

- 查找以 `❌` 开头的错误信息
- 查找以 `🔍` 开头的调试信息（包括查询耗时）
- 查找以 `💡` 开头的建议信息
- 根据错误信息中的提示进行修复

#### 6. 常见错误代码

- **PGRST116**：表不存在，需要创建数据库表
- **PGRST301**：RLS 策略阻止了查询，需要检查并修改策略
- **JWT 相关错误**：API Key 配置错误
- **Network 错误**：网络连接问题或 Supabase 服务不可用
- **TIMEOUT_ERROR**：查询超时，参考上面的"查询超时问题"部分

### 问题：登录后状态不正确

如果登录后显示未登录状态，请参考之前的修复说明，确保：
1. 认证状态正确初始化
2. 路由守卫正确配置
3. 状态监听正常工作

## 部署说明

### 部署到 Vercel（推荐）

Vercel 是部署 Vue 3 项目的理想平台，支持自动构建、CDN 加速和全球部署。

#### 方法一：通过 Vercel 网站部署（推荐新手）

1. **准备代码仓库**
   - 确保代码已推送到 GitHub、GitLab 或 Bitbucket
   - 如果没有，可以创建一个新的仓库并推送代码：
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git remote add origin <你的仓库地址>
     git push -u origin main
     ```

2. **登录 Vercel**
   - 访问 [Vercel 官网](https://vercel.com)
   - 使用 GitHub/GitLab/Bitbucket 账号登录

3. **导入项目**
   - 点击 **"Add New..."** > **"Project"**
   - 选择你的代码仓库
   - 点击 **"Import"**

4. **配置项目设置**
   Vercel 会自动检测到这是一个 Vite 项目，配置如下：
   - **Framework Preset**: `Vite`（自动检测）
   - **Root Directory**: `./`（默认）
   - **Build Command**: `npm run build`（默认）
   - **Output Directory**: `dist`（默认）
   - **Install Command**: `npm install`（默认）

5. **配置环境变量**（重要！）
   - 在 **"Environment Variables"** 部分，点击 **"+ Add More"**
   - 添加以下环境变量：
     ```
     VITE_SUPABASE_URL=你的Supabase项目URL
     VITE_SUPABASE_ANON_KEY=你的Supabase匿名密钥
     ```
   - 或者点击 **"Import .env"** 按钮，如果你有 `.env` 文件可以直接导入
   - **注意**：环境变量值不要包含引号

6. **部署**
   - 点击 **"Deploy"** 按钮
   - 等待构建完成（通常需要 1-3 分钟）
   - 部署成功后，Vercel 会提供一个 URL（例如：`https://your-project.vercel.app`）

7. **访问网站**
   - 部署完成后，点击提供的 URL 即可访问你的网站
   - 每次推送代码到仓库，Vercel 会自动重新部署

#### 方法二：通过 Vercel CLI 部署（适合开发者）

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **登录 Vercel**
   ```bash
   vercel login
   ```

3. **部署项目**
   ```bash
   vercel
   ```
   - 首次部署会询问一些问题，按提示回答即可
   - 选择项目根目录：`./`
   - 是否覆盖设置：`N`（使用默认配置）

4. **配置环境变量**
   ```bash
   vercel env add VITE_SUPABASE_URL
   vercel env add VITE_SUPABASE_ANON_KEY
   ```
   - 按提示输入对应的值

5. **生产环境部署**
   ```bash
   vercel --prod
   ```

#### 部署后检查清单

✅ **环境变量已配置**
- 在 Vercel Dashboard > Settings > Environment Variables 中确认
- 确保生产环境（Production）已添加所有变量

✅ **构建成功**
- 在 Vercel Dashboard > Deployments 中查看构建日志
- 确认没有构建错误

✅ **网站可访问**
- 打开部署后的 URL
- 检查控制台是否有错误
- 测试登录、注册等核心功能

✅ **数据库连接正常**
- 打开网站后，检查浏览器控制台
- 应该看到 `✅ Supabase 环境变量已加载` 的日志
- 如果看到错误，检查环境变量是否正确配置

#### 常见问题

**问题1：构建失败**
- 检查 `package.json` 中的构建脚本是否正确
- 查看构建日志中的具体错误信息
- 确保所有依赖都已正确安装

**问题2：环境变量未生效**
- 确保环境变量名称以 `VITE_` 开头
- 重新部署项目（修改环境变量后需要重新部署）
- 检查环境变量是否添加到正确的环境（Production/Preview/Development）

**问题3：页面404错误**
- 检查 `vercel.json` 中的 `rewrites` 配置是否正确
- 确保所有路由都指向 `index.html`（SPA 路由需要）

**问题4：数据库连接失败**
- 检查环境变量是否正确配置
- 确认 Supabase URL 和 Key 是否正确
- 检查 Supabase 项目的 RLS 策略是否允许匿名访问

### 部署到 Netlify

项目也可以部署到 Netlify：
1. 构建项目：`npm run build`
2. 将 `dist` 目录部署到 Netlify
3. 配置环境变量（在 Netlify Dashboard > Site settings > Environment variables）

## 许可证

MIT License

