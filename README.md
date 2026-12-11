# StudyRemit
IBA6309 留学生跨境学费比价与支付管理课程原型。支持中英文、个人账户、CMU 报价导入、预算和缴费进度追踪。

## 在线演示
选择 Create account 为自己创建演示账户，登录后打开 Portal totals 输入美元学费。Flywire 自动查询不可用时，可从 CMU 官方页面复制报价进行比较。请使用虚构任务和演示回执。Render 免费实例休眠或重启后可能清空账户与数据，首次唤醒需要稍候。

## 本地运行
安装 Python 3.9 或以上版本，在项目目录运行 `python3 server.py`，Windows 可运行 `py -3 server.py`。打开 http://127.0.0.1:8782/ 。本地数据保存到 data/。具体操作见 [GUIDE.txt](GUIDE.txt)。
