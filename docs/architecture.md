# 架构与模块

StudyRemit 以单个 Python 服务提供浏览器页面和同源 JSON 接口。浏览器计算模拟方案、绘制图表并加密需要加密的资料。服务端建立会话、保存工作区和附件、管理共享与提醒，并维护公开行情缓存。SQLite 数据文件默认为 `data/study.sqlite`。

## 前端

- `frontend/src/main.js` 挂载 Vue 3 应用。`App.vue` 根据账户状态选择登录、引导或工作区，并控制新建、编辑弹窗。
- `WorkspaceNav.vue` 管理桌面侧栏、账户悬停、键盘及移动抽屉。`Overview.vue` 优先呈现已跟踪的方案。
- `Comparison.vue` 和 `routes.mjs` 从可用报价中独立计算差额、排序和选择状态。确认时重新计价，变动后需重新核对。`PortalTiming.vue` 处理 CMU 同金额报价的入账时间核验。
- `frontend/js/workspace/client.js` 向 Vue 发布视图数据，并集中转发建单、选方案、改密和保存等操作。`frontend/js/account/session.js` 负责会话、修订号及工作区保存。
- `frontend/js/planning/` 保留分为单位的计价、渠道录入和官网报价逻辑。`frontend/js/workspace/` 继续承载日历、结算、预算、资料和报表等页面。传统页面写入 `#legacy-pages`，Vue 通过独立挂载点管理核心页面，不共享渲染区域。
- `frontend/js/i18n/` 为既有页面提供翻译词典。Vue 组件直接渲染中英文，旧版翻译器跳过这些节点。字体与品牌图标在 `frontend/assets/`。登录插图使用 [Natural Earth 陆地数据](https://www.naturalearthdata.com/downloads/110m-physical-vectors/)生成的点阵。
- `vite.config.mjs` 编译组件与样式，复制原有静态文件到 `frontend/dist/`。本地 Python 和 Netlify 都使用此目录。运行时前端通过同源 `/api/` 调用 Python。

## 学校目录与计价

院校和缴费政策随应用构建，专业按学校单独从同源 `/catalog/programs/<schoolId>.json` 读取。新建、编辑和学校资料页共用检索规则。支付任务只存学校、校区、专业的稳定标识与名称快照。个人模板仍按账户独立保存。旧版任务无需迁移。

更新目录时先核对 [QS 综合排名](https://www.topuniversities.com/qs-top-uni-wur)和[更正记录](https://www.topuniversities.com/rankings-release-summaries/world-university-rankings-2027-release-summary)，保留并列项。按校方资料复核项目名、学位、出处和缴费政策。沿用原有学校和项目 ID，更新 `data/catalog/sources.json` 的版本、日期、总数以及对应测试。学校退出目录后，已保存任务仍可依据原名称和链接查看。

已登录用户可通过 `POST /api/schoolQuote` 提交 actor、schoolId、campusId、currency 和十进制金额 amount。服务端只从随部署发布的政策表解析目标。当前 CMU 匹兹堡校区美元学费由 Flywire 适配器询价。其他学校返回 manual、官方链接和渠道列表，options 为空。旧的 cmuQuote 接口继续可用。官网整笔报价不拆分，不按比例外推。银行购汇成本仅使用有效的银行卖出价，不参与整笔总价排名。

`POST /api/markets` 随行情返回 `bankSources`。自动获取的来源须同时匹配采集任务和银行名称。购汇比价只接受当前币种的有效数据，过滤采集错误、过期观测、参考汇率和金额样本。同一家银行保留最新一条。工行、农行仅提供官网查价链接。手动录入整笔报价时，系统不会将购汇本金带入含费总额，也不会假设手续费为零。

Netlify 每五分钟调度一次，每批最多 8 个采集任务。优先处理到期的银行数据，至少为其他到期来源留一个位置。新增银行每 15 分钟尝试更新一次，遇到银行拒绝访问时延后重试。

## 后端

| 模块 | 职责 |
| --- | --- |
| `backend/server.py` | HTTP 入口，提供前端资源、健康检查、JSON 及 Cookie 边界 |
| `backend/config.py` | 应用路径、端口、数据库路径和 Render 主机名 |
| `backend/workspace.py` | 分发已鉴权的工作区操作，校验及保存任务列表 |
| `backend/accounts.py` | 注册、登录、会话及账户管理 |
| `backend/services.py` | 分发学校模板、行情、回执及家庭核对操作 |
| `backend/library.py`、`backend/receipts.py`、`backend/reviews.py` | 学校模板、回执权限和家庭快照及审批 |
| `backend/markets/` | 提供方请求、数据解析、行情刷新、提醒和 CMU 历史报价样例 |
| `backend/storage.py` 与 `backend/schema.sql` | SQLite 连接、初始化及表结构 |

启动时初始化数据库并启动行情刷新。页面通过会话 Cookie 读取账户工作区；保存时比较修订号并在同一事务中替换任务列表。公开行情缓存和用户录入任务存放在独立的表中。文件备份和长时行情监测由 `tools/` 中的命令运行。

## 测试

`tests/backend/` 用临时或内存数据库验证 API、账户权限、存储与行情。 `tests/frontend/` 验证计算、报价导入、双语导出和浏览器加密逻辑。启动与运行方式见 [项目说明](../README.md)。
