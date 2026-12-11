# 架构与模块

StudyRemit 以单个 Python 服务提供浏览器页面和同源 JSON 接口。浏览器计算模拟方案、绘制图表并加密需要加密的资料。服务端建立会话、保存工作区和附件、管理共享与提醒，并维护公开行情缓存。SQLite 数据文件默认为 `data/study.sqlite`。

## 前端

- `frontend/index.html` 是页面入口，也是浏览器脚本的加载顺序。
- `frontend/js/planning/` 包含汇款计算、付款表单、渠道报价和 CMU 报价导入。
- `frontend/js/workspace/` 负责侧栏导航、缴费任务、预算、结算、报表、数据导出和家庭分享。
- `frontend/js/account/` 负责注册、登录、账户设置、会话与自动保存，以及回执加密。
- `frontend/js/i18n/` 保存翻译词典和显示本地化，导入导出使用固定字段。
- `frontend/styles/` 按基础样式、账户、导航、工作区、表单与图表组织。字体和品牌标识放在 `frontend/assets/`。

应用通过同源 `/api/` 调用后端。仍使用经典浏览器脚本及页面中定义的装载顺序，可以直接由 Python 服务启动。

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
