# StudyRemit

IBA6309 课程原型，用于跨境学费路线比价、预算规划和缴费进度记录。支持中英文和七种收款币种，演示使用虚构账单与回执。

## 本地运行

安装 Python 3.9+ 后，从仓库根目录启动服务。

```sh
python3 -B -m backend.server
```

Windows 可使用 `py -3 -B -m backend.server`。macOS 和 Windows 也分别提供 `Start.command` 与 `Start.bat`。服务使用 Python 标准库和 SQLite，打开 [本地工作区](http://127.0.0.1:8782/) 后注册账户。首个本地账户拥有管理员权限。数据保存在 `data/study.sqlite`。

## 功能入口

| 入口 | 功能 |
| --- | --- |
| 缴费 | 按任务维护账单、预算、汇款日程、到账进度和回执 |
| 汇率与报价 | 查看参考汇率、比较渠道、导入 CMU 官网同金额报价、模拟分批购汇 |
| 协作与资料 | 管理学校模板与加密收款资料，分享方案快照供家人核对 |
| 底部账户菜单 | 查看提醒、切换语言和深色模式，进入设置管理会话与导出数据 |

Flywire 自动查询不可用时，可在「官网报价」从 CMU 官方页面复制对应金额的报价。

## 课堂验收

可在仓库根目录单独启动验收实例。用隐私窗口打开 [验收工作区](http://127.0.0.1:8783/) 并注册测试账户。

```sh
STUDY_DB=data/acceptance.sqlite STUDY_PORT=8783 python3 -B -m backend.server
```

1. **学费模拟。** 在「缴费 → 全部缴费」展开「演示缴费」，选择「添加演示缴费」。在「汇率与报价 → 渠道比价」核对 USD 24,000 账单及 Campus Direct 总支出 CNY 172,740。在「缴费 → 日历」展开「汇款日程」，核对 2026 年 12 月 8、9、10 日三笔汇款，末笔预计于 12 月 17 日到账。
2. **CMU 官网报价。** 选择「新建缴费」，用途选学费，币种选 USD，在「学校或收款方」填入 CMU，账单填 USD 10,000，到账截止日设为至少 10 天后。进入「渠道比价」后选择「填写缴费信息」，单笔和每日限额都设为 USD 10,000。
   - 在「官网报价」展开「从 CMU 官网导入报价」。在验收实例中用 USD 10,000 和银联借记卡 CNY 67,841 模拟核对过的报价，到期时间设为 14 天后，完成「导入并比较」和「加入当前缴费任务」。实际核价以官网为准。
   - 回到「渠道比价」展开「核对预计到账时间」，填 2 个工作日，勾选核验项并保存。选择「确认方案并开始跟踪」。在「缴费进度」和「日历」分别核对同一笔 USD 10,000、CNY 67,841 的方案。
3. **部分到账。** 新建一份演示缴费，在「缴费 → 缴费进度」跟踪所选方案。展开首笔记录的「更新汇款进度」，将状态设为「收款方已入账」，录入实际支出 CNY 57,590、手续费 CNY 70 和到账 USD 7,960，然后保存状态。核对累计到账 USD 7,960、待到账 USD 16,040，在「对账」中核对手续费差额 CNY 10。两次点击「更新已入账金额」并分别确认，缴费信息中的已入账金额均为 USD 7,960。

## 项目结构

| 路径 | 职责 |
| --- | --- |
| [frontend/](frontend/) | 页面、样式、静态资源及按功能划分的浏览器脚本 |
| [backend/](backend/) | HTTP 接口、账户与工作区业务、外部数据和 SQLite 存储 |
| [tests/](tests/) | Python 后端测试与 Node.js 前端逻辑测试 |
| [tools/](tools/) | 数据库备份、长时行情监测与结果汇总 |
| [docs/](docs/) | 架构、操作指南、验收记录和历史资料 |

## 测试

在仓库根目录运行。前端逻辑测试需要 Node.js 22+。

```sh
python3 -B -m unittest discover -s tests/backend -v
node --test "tests/frontend/*.test.js"
STUDY_PYTHON=python3 node --test tests/netlify/backend.test.mjs
```

[架构](docs/architecture.md) · [操作指南](docs/guide.txt) · [运行和备份](docs/operations.txt) · [验收记录](docs/qa.txt)

## 课堂部署

Render 配置见 [render.yaml](render.yaml)。课堂演示实例中的账户和数据用于临时演示，请使用虚构资料。

Netlify 配置见 [netlify.toml](netlify.toml)。构建时校验并打包 Linux 版 CPython，静态页面和 Python API 通过同一域名访问。线上工作区使用 Netlify Blobs 保存 SQLite，生产数据会随站点保留。函数使用 ETag 条件写入处理并发保存。每五分钟执行一次公开行情刷新。
