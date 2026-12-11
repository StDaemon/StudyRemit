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
```

[架构](docs/architecture.md) · [操作指南](docs/guide.txt) · [运行和备份](docs/operations.txt) · [验收记录](docs/qa.txt)

## 课堂部署

Render 配置见 [render.yaml](render.yaml)。课堂演示实例中的账户和数据用于临时演示，请使用虚构资料。
