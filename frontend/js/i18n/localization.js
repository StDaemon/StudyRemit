const quoteEditorCopy={
 'Enter the provider name.':'请填写渠道名称。','Fee limits and source':'费用上限与来源',
 'Enter the payment recipient first.':'请先填写收款方。','Resume draft':'继续填写','Discard draft':'放弃草稿',
 'Quote and timing':'报价与时效','Charges':'手续费与扣费','Review quote':'核对报价',
 'Previous':'上一步','Save and compare':'保存并比价','Review quote details':'核对报价明细',
 'Use a provider name of up to 48 characters without special symbols.':'渠道名称限 48 个字符，请勿使用特殊符号。',
 'Enter a rate from 0.5 to 20 with up to four decimals.':'汇率须在 0.5 至 20 之间，最多四位小数。',
 'Enter 0 to 60 whole business days.':'请输入 0 至 60 之间的整数。',
 'Enter an HTTPS link.':'请填写 HTTPS 链接。',
 'Enter the time you obtained the quote. It cannot be in the future.':'请填写已取得报价的时间，不能晚于当前时间。',
 'Choose a future time to recheck the quote.':'请选择晚于当前时间的核价时间。',
 'Enter a positive reference rate.':'参考汇率须大于 0。',
 'Enter up to two decimals. Use 0 only for a verified zero fee.':'请填写金额或费率，最多两位小数。核实免费后才可填 0。',
 'Enter a percentage from 0 to 20.':'请填写 0 至 20 之间的百分比。',
 'The maximum cannot be less than the minimum.':'上限不能低于下限。',
 'Check the deductions before continuing.':'请核对中转行和收款行扣费。',
 'Check that the recipient accepts this route.':'请核实收款方是否接受此渠道。',
 'Verify this quote for the current payment.':'请核实本笔缴费是否适用该报价。',
 'The linked rate is unavailable or has changed. Import it again or unlink it.':'关联费率已变更或不可用，请重新导入或取消关联。',
 'The linked rate changed. Review the updated quote.':'关联汇率已更新，请重新核对报价。',
 'Replace the current fields with the bank quote?':'用银行报价替换当前填写的内容？',
 'Fields changed. Import again to replace them.':'填写内容已变动，如需替换请重新导入。',
 'Reading official Bank of China pages…':'正在获取中国银行报价…',
 'Check the imported tariff and deductions.':'请核对导入的费率和扣费。',
 'No published fees found. Enter verified charges.':'未找到公开费率，请填写核实后的费用。',
 'Follow the published sell rate until review expiry.':'核价期限前自动更新银行卖出价',
 'Optional fee schedule · HTTPS':'费率表（HTTPS，选填）',
 'Recipient prohibits multiple transfers':'收款方不接受分笔汇款。',
 'Insufficient budget or capacity after deductions':'预算或限额不足以支付扣费后的款项。',
 'Positive limits required':'请填写单笔和每日限额。',
 'Not eligible for comparison':'暂不参与比价',
 'Quoted rate':'渠道汇率','Variable fee':'比例手续费','Select fee allocation':'请选择费用承担方式。',
 'I checked both deductions. Blank limits mean fixed fees.':'我已核实两类扣费。上限留空表示金额固定。',
 'I checked the currencies, amount, fees and payment method.':'我已核对币种组合、金额、单笔费用和付款方式。',
 'SHA · Shared fees':'SHA · 双方分担','OUR · Sender pays':'OUR · 汇款人承担','BEN · Recipient pays':'BEN · 收款人承担'
}
// Presentation-only dictionary. Keep form values and import/export schemas stable.
const preferred71 = {
 'Enter a rate and fee per purchase to simulate a split. Checkout quotes apply to one payment.':'整笔官网报价无法拆分，请填写模拟汇率与单笔手续费。',
 'Done':'完成','changed password':'修改了密码',
 'Sign in':'登录','Sign in →':'登录 →','Create account':'注册账户','Create account →':'注册账户 →','Back to sign in':'返回登录','Username':'用户名','Password':'密码','At least 10 characters':'至少 10 个字符','e.g. student01':'例如 student01',
 'Make every':'让每笔','tuition payment':'学费支付','accountable.':'都有据可查。','INTERNATIONAL EDUCATION':'国际教育','SECURE SIGN-IN':'账户登录','LOCAL DEMO':'本机演示','Workspace':'工作区','Rates & planning':'汇率与规划','People & records':'协作与资料','Settings':'设置','New payment':'新建缴费','Sign out':'退出登录','Export my data':'导出我的数据','Open':'打开','Review':'核对','Overview':'总览','Historical rates from':'历史汇率范围','to':'至','above':'高于','below':'低于',
 'Decision report':'决策报告','Foreign amount':'外币金额','Initial CNY rate':'初始汇率','Fee per purchase':'每批手续费','Budget CNY':'人民币预算','Purchases':'购汇批次','Final change %':'最终汇率变动（%）','Scenario total':'模拟总支出','Budget remaining':'预算余额','Difference vs buying now':'与一次购汇的支出差额','Positive means more expensive':'正值表示分批购汇支出更高','Within budget':'预算充足','Original payment plan':'原缴费方案','Batch':'批次','CNY rate':'人民币汇率','Cost CNY':'人民币支出','Budget sensitivity':'预算压力','Initial':'初始值','initial':'初始汇率','fee':'费用','each':'每批','budget':'预算','final change':'最终变动','due':'截止日期','Simulation only':'仅供模拟','Shortfall':'缺口','Remaining':'余额','Lowest effective cost':'单位成本最低','Earliest credit':'最早到账','Lowest modeled unit cost':'预计单位成本最低','Lowest unit cost':'单位成本最低','Rank by':'排序方式','Arrival cushion':'提前到账天数','calendar days':'个自然日','active sessions':'个有效会话','Eligible routes':'可用渠道','Route decision':'渠道比较','days to spare':'天余量','to spare':'余量','Credit deadline':'到账截止日','Prepare documents':'准备材料','Verify credit':'核实到账','Transfer':'汇款','Expected credit':'预计到账','ON SCHEDULE':'符合时间要求','SELECTED':'当前方案','START DATE PASSED':'已过启动日','CHECK TIMING':'核对到账时间','Modeled charges':'预计费用','meet timing':'个渠道符合时间要求','% premium':'% 溢价','% per observation · irregular intervals possible':'%（每个观测间隔，间隔可能不等长）',
 'Source':'来源','Published':'发布时间','Scope':'适用范围','Interval':'更新间隔','Last success':'最近成功时间','Status':'状态','Source monitor':'数据源状态','Action':'操作','Import':'导入','Fetched':'已获取','Stale':'已过期','observed':'已观测','stale':'已过期','Waiting for reference':'等待参考汇率','Retrieved':'已获取','days':'天','observations':'条观测','high':'最高','low':'最低','Payment method':'支付方式','Hong Kong merchant fees':'香港商户收单费率','Published fee':'公开费率','International cards':'国际卡附加费','Currency conversion':'货币兑换附加费','Domestic cards':'本地银行卡','Official fee schedule':'官方费率表','Charged to the Hong Kong merchant. Student charges depend on the school.':'费率适用于香港商户，学生实际承担的费用以学校规定为准。','Mauritius TT cross · indicative · fees unknown':'毛里求斯电汇交叉参考价，手续费待核实','Payment details':'缴费信息','Pending payment':'待汇款','Sent':'已汇出','Provider confirmed':'渠道已确认','Recipient posted':'收款方已入账','Above target':'超过目标','yes':'是','no':'否','Save':'保存','Cancel':'取消','Confirm':'确认','sourceAmount':'付款金额','targetAmount':'目标到账金额','Manual estimate':'手动估算','Minimum':'最低','Maximum':'最高','Account security':'账户安全','Simulation date':'模拟日期','Data source':'数据来源','Spring tuition':'春季学费','Bank':'银行','Bank sell rates':'银行卖出价','Published wire tariffs':'公开电汇费率','Independent references':'独立参考汇率','Inspect observation':'查看观测值','Historical rates':'历史汇率','Print / Save PDF':'打印或保存 PDF','Add fictional demo':'添加演示任务','History & target alerts':'历史汇率与目标提醒','Hong Kong':'香港','Day':'日期','Rate':'汇率','Fee':'手续费','Credit':'到账','Deadline':'截止日期','Eligible':'符合条件','Account':'账户'
}
Object.assign(messages71,preferred71,quoteEditorCopy,{
 'Payments':'缴费','Rates and quotes':'汇率与报价','People and records':'协作与资料',
 'Workspace navigation':'工作区导航','Menu':'菜单','Close menu':'关闭菜单','Dark mode':'深色模式','Light mode':'浅色模式','Toggle theme':'切换主题','Language':'语言',
 'All payments':'全部缴费','Exchange rates':'汇率','Quotes':'渠道报价','Portal totals':'官网报价',
 'Alerts':'提醒','Alerts ·':'提醒 ·','Payment task':'缴费任务','Frankfurter':'Frankfurter',
 'Frankfurter ·':'Frankfurter ·','Frankfurter · published':'Frankfurter · 发布于',
 'Deduction':'扣费','transfers':'笔汇款','transfer':'笔汇款','Unknown deduction · excluded from ranking':'扣费金额未知，暂不参与比价。',
 'International Wire':'国际电汇','Buffer':'预留','unknown':'未知','8–11 Dec 2026':'2026 年 12 月 8–11 日',
 'New currency':'按币种新建缴费','Public holiday year':'节假日年份','Preview CN / US dates':'查看中美节假日',
 'Scenario comparison':'方案比较','FX purchase report':'分批购汇报告','Settlement':'缴费进度','Connections':'导出与备份',
 'Backup and export':'备份与导出','Workspace files':'工作区文件',
 'Rate change':'汇率变动','Daily transfer limits':'每日汇款限额','Estimated amount by exchange rate':'不同汇率下的预计金额',
 'School library':'学校资料','Recipient vault':'收款信息保险库','Family review':'家庭核对','Branch guide':'柜台办理',
 'Checklist':'核对清单','Administration':'账户管理','Toggle navigation':'切换导航',
 'Simulated cost':'模拟支出','Estimated cost':'预计支出','Net credit':'净到账金额','Invoice paid':'学费已缴清',
 'Expected final credit':'预计最终到账日','All-in CNY /':'综合人民币成本 /','All-in rate':'综合汇率',
 'View settlement':'查看缴费进度','No dated reference rates.':'暂无带日期的参考汇率。','Reference rate':'参考汇率',
 'Sort by':'排序方式','Lowest cost per unit':'单位成本最低','Days before deadline':'提前到账天数',
 'Start date passed':'已过最晚汇出日','On schedule':'符合时间要求','Selected':'已选方案',
 'routes on schedule':'个渠道符合时间要求',
 'calendar day':'个自然日','day to spare':'天余量','days to spare':'天余量','day late':'天延迟','days late':'天延迟',
 'No route meets this timing.':'暂无符合时间要求的渠道。','% vs lowest':'%（相较最低单位成本）',
 'Route comparison':'渠道比价','Estimated fees':'预计手续费','Start by':'最晚汇出','Recipient deadline':'到账截止日',
 'Confirmed source':'已核实来源','No eligible quote':'暂无符合条件的报价','No eligible routes. Check dates, limits and missing fees.':'暂无可用渠道。请核对日期、限额和费用。',
 'No eligible schedule. Check dates, limits and recipient eligibility.':'暂无可行日程。请核对日期、限额及校方收款要求。',
 'No comparable amounts.':'暂无可比金额。','Verify the final quote before paying.':'付款前请核对最终报价。',
 'Prepare by':'最晚准备日期','Start transfers':'开始汇款','Payment progress':'缴费进度','credited':'已入账',
 'First transfer due':'首笔汇款日','Next transfer':'下一笔汇款','Invoice paid. Check the final statement.':'学费已缴清。请核对最终账单。',
 'First transfer date passed':'已过首笔汇款日期',
 'Tracked amount credited. Check the final statement.':'跟踪金额已入账。请核对最终账单。',
 'Tuition amount or CNY living budget':'学费金额或人民币生活费预算','Recipient currency':'收款币种',
 'Create payment':'新建缴费','Payment name':'缴费名称','Living expenses':'生活费','Tuition':'学费',
 'Payment details':'缴费信息','School or currency':'学校或币种','Add school':'添加学校','Save school':'保存学校',
 'Edit school':'编辑学校','Payment instructions':'缴费说明','Invoice currency':'账单币种',
 'School or campus':'学校或校区','Default currency':'默认币种','Save a copy':'保存副本',
 'Reference template · placeholders only':'附言模板（仅填占位符）',
 'Use {name}, {id}, {invoice} or {code}. Keep personal details in the recipient vault.':'可使用 {name}、{id}、{invoice} 或 {code}。请将个人资料存入收款信息保险库。',
 'Remove this saved school? Existing payment tasks stay unchanged.':'删除这条学校资料？已创建的缴费任务会保留。',
 'Quote source':'报价来源','Use built-in demo':'使用内置演示','Use sample quotes':'使用样本报价',
 'Create USD 10,000 demo':'新建 10,000 美元演示','Use saved quotes':'使用已保存的报价','Demo quotes':'演示报价',
 'Enter quote':'录入报价','Edit quote':'编辑报价','Add reference rate':'添加参考汇率',
 'Import Bank of China':'导入中国银行报价','Rate source · HTTPS':'汇率来源（HTTPS）','Fee schedule · HTTPS':'费率表（HTTPS）',
 'Save quote':'保存报价','Delete quote?':'删除这条报价？','Manage quotes':'管理报价','Set recipient':'设置收款方',
 'Set recipient in Quotes':'在缴费信息中设置收款方','Recipient name':'收款方名称','Recipient label':'收款方名称',
 'Accepted recipient label':'获准收款方名称','Provider / product':'渠道或产品','Provider / method':'渠道或付款方式',
 'Rate source':'汇率来源','Fee source':'费率来源','Fee schedule':'费率表','Public tariff estimate':'公开费率估算',
 'User checked provider quote':'用户已核对的渠道报价','Fee allocation':'费用承担方式',
 'Observation · local time':'报价核对时间（本地）','Review by · local time':'重新核对时间（本地）',
 'Provider expiry · blank if no guarantee':'渠道报价有效期（未保证则留空）','Provider expiry':'渠道报价有效期',
 'Observed':'核对时间','Review by':'重新核对时间','Undisclosed':'未披露','Uncapped':'无上限',
 'Sort by earliest credit':'按最早到账排序','No quotes for this payment.':'这笔缴费暂无报价。',
 'Lower fee estimate':'低费用估算','Upper fee estimate':'高费用估算','Plan at upper fee estimate':'按高费用估算的方案',
 'Earliest final credit':'最早最终到账日','latest start':'最晚汇出','added fees':'另付费用',
 'Rate gap':'汇率差异','Reference source / date':'参考汇率来源及日期','Fixed':'固定费用',
 'Variable fee · % of converted gross':'按汇款总额计费（%）','Variable minimum · CNY':'比例费用下限（CNY）',
 'Variable maximum · blank = none':'比例费用上限（无上限则留空）',
 'Intermediary maximum (blank if fixed)':'中转行最高扣费（固定时留空）','Receiving bank maximum (blank if fixed)':'收款行最高扣费（固定时留空）',
 'Intermediary deduction':'中转行扣费','Receiving bank deduction':'收款行扣费','transit weekdays':'个汇款工作日',
 'Beijing cutoff':'截止时间（北京时间）','Transit working days':'汇款所需工作日','Bank cutoff · Beijing time':'银行截止时间（北京时间）',
 'Intermediary · USD lower':'中转行最低扣费（USD）','Receiving bank · USD lower':'收款行最低扣费（USD）',
 'Sell rate · CNY per USD':'卖出价（每美元所需人民币）',
 'Reference CNY/USD · optional':'参考汇率（CNY/USD，可选）','Fixed + wire charges · CNY':'固定手续费及电报费（CNY）',
 'Importing replaces unsaved fields. Verify the bank’s fees, deductions and transit time.':'导入会覆盖未保存的字段。请核对手续费、扣费及汇款时间。',
 'SHA deducts third-party fees from the transfer. OUR adds them to the sender’s cost. BEN deducts all fees from the transfer.':'SHA 从汇款金额中扣除第三方费用。OUR 由汇款人另付费用。BEN 从汇款金额中扣除全部费用。',
 'I verified both deductions. A blank upper limit means a fixed amount.':'我已核实两类扣费。上限留空表示金额固定。',
 'Recipient accepts this route':'收款方接受此渠道',
 'I checked the currency pair, amount, per-transfer fees and payment method':'我已核对币种组合、金额、单笔费用和付款方式',
 'Quote saved. Complete all required fields to compare it.':'报价已保存。填齐必填项后即可比价。',
 'Review again in one hour. The provider sets the rate expiry.':'请在一小时后重新核对。汇率有效期以渠道公布为准。',
 'Refresh the quote before the provider’s expiry.':'请在渠道报价到期前重新核价。',
 'Actual deductions may exceed the estimate.':'实际扣费可能高于估算。',
 'Different data mode':'报价类型与当前选项不符','Outside observation / review window':'不在报价核对时间范围内',
 'Confirm whether deductions are fixed or bounded':'请核实扣费金额或上下限','Check Beijing cutoff':'请核对北京时间的截止时间',
 'Insufficient working days at one or both endpoints':'至少一项费用估算无法在截止日前到账。',
 'Provider quote expired':'渠道报价已过期','Verify school acceptance and corridor availability':'请核实校方是否接受此渠道，并确认币种与汇款地区受支持。',
 'Enter provider, recipient, HTTPS source and valid observation / review times.':'请输入缴费渠道、收款方、HTTPS 来源及有效的核对时间。',
 'Reopen this quote before saving':'请重新打开报价后再保存。','Use a unique route name':'请输入未使用的渠道名称。',
 'Recipient mismatch · confirm exact school label':'收款方不符，请核对学校名称。',
 'Payment details changed · reopen quote and reconfirm applicability':'缴费信息已更新。请重新核对报价是否适用。',
 'CMU international tuition uses the official Flywire portal.':'请通过官方 Flywire 入口缴纳 CMU 跨境学费。',
 'Review all fees and timing. Linked rates refresh until your review deadline. Changed tariffs require a new review.':'请核对费用和时效。复核日前汇率自动更新，费率变更后需重新核对。',
 'Daily reference':'每日参考价','Mid-market reference only':'市场中间价','Central bank cross reference':'央行交叉汇率',
 'Card base rate · issuer fees excluded':'银行卡基准汇率，不含发卡行手续费',
 'HKD T/T cross · sell CNY, buy destination · excludes fees':'港币电汇交叉汇率，不含费用',
 'No successful update':'暂无更新','· stale':'· 已过期',
 'Bank website':'银行官网','KYLC · Third party':'KYLC · 第三方','Rate source':'汇率来源','Pagination':'翻页',
 'At or below':'不高于','At or above':'不低于','Data points':'数据点','Low':'最低','High':'最高',
 'Online professional edition · existing FX balance':'网上银行专业版，使用已有外币余额',
 'Personal online · non-HK/Macao/Taiwan wire':'个人网银境外电汇，港澳台地区除外',
 '2016 article · historical only, verify current tariff':'2016 年历史费率，请核对现行收费',
 'Personal international wire · verify channel':'个人跨境电汇，请核对办理渠道',
 'Flywire tracking help':'Flywire 进度查询','International cards +':'国际卡 +','Currency conversion +':'货币转换 +',
 'Bank rates':'银行牌价','Trend':'走势','More':'更多','Previous page':'上一页','Next page':'下一页',
 'Loading public sources…':'正在加载牌价…','Save alert':'保存提醒','Request Wise quote':'查询 Wise 报价',
 'Trigger at or':'触发条件','Target CNY per':'目标汇率 · CNY /','Stop repeat':'停止刷新',
 'No bank rates available.':'暂无银行牌价。','No dated reference rates.':'暂无参考汇率。',
 'Latest data received. Finish editing and reopen Exchange rates to redraw.':'汇率已更新，编辑后重新打开可查看。',
 'Refresh sources':'刷新数据源','Rate history and alerts':'历史汇率与提醒','Rate alerts':'汇率提醒',
 'Enable browser notifications':'开启浏览器通知','Browser notifications require an open signed-in tab.':'浏览器通知需要保持已登录的页面开启。',
 'Triggered alerts':'已触发的提醒','No alerts triggered.':'暂无触发的提醒。','Set a target':'设置目标汇率',
 'Source monitor':'数据源状态','Series':'数据序列','Waiting for observations':'等待数据',
 'Loading observations…':'正在加载数据…','No observations in this window.':'该时段暂无数据。',
 'Worldwide sources':'全球参考来源','Bank comparison':'银行比价','BOC':'中国银行','History':'历史汇率',
 'Bank of China online':'中国银行网银','Published wire tariffs':'公开电汇费率','Payment platform observations':'支付平台报价样本',
 'Examples apply only to the listed amount and are excluded from tuition comparisons.':'样本仅适用于所列金额，不参与学费比价。',
 'Wise quote':'Wise 报价','This Wise route is unavailable to mainland Chinese citizens paying CMU from mainland bank accounts. Wise receives only the currency pair and amount.':'中国内地公民无法使用此 Wise 渠道从内地银行账户支付 CMU 学费。询价仅向 Wise 提交币种组合及金额。',
 'Quote amount':'询价金额','Receive':'到账金额',
 'Refresh the Wise quote every 10 minutes on this page':'此页面每 10 分钟刷新 Wise 报价',
 'Get Flywire and Convera quotes through the school portal.':'请通过学校缴费入口查询 Flywire 和 Convera 报价。',
 'Business rates. Request a final quote.':'企业费率，以最终报价为准。','Funding → payout':'付款与到账方式',
 'Refresh requested. Sources checked within five minutes are reused.':'已请求刷新。五分钟内核对过的数据继续使用。',
 'Data sources':'数据源','Official page':'官方页面','Official instructions':'官方说明','Official fee schedule':'官方费率表',
 'Payment tracking':'缴费记录','Only amounts credited to the recipient count toward the balance.':'仅收款方已入账的金额计入已缴余额。',
 'Replace tracked plan':'替换跟踪方案','Track selected plan':'跟踪所选方案','Credited / due ·':'已到账 / 应到账 ·',
 'Actual spending':'实际支出','Spending variance':'支出差额','Variance on sent transfers':'已汇款项的支出差额','Fee variance':'手续费差额',
 'Apply credited amount':'更新已入账金额','Event date':'状态日期','Posted':'已入账','posted':'已入账',
 'Posted minus expected':'实际与预计到账差额','Expected posting date has passed. Check the provider and bursar.':'已过预计到账日，请联系汇款渠道及学校财务处核实。',
 'Actual total CNY (required after sending)':'实际支付总额（CNY，汇出后必填）',
 'Actual fees CNY (0 only if confirmed)':'实际手续费（CNY，确认无费用时填 0）',
 'Actual fees CNY (blank if undisclosed)':'实际手续费（CNY，未披露时留空）',
 'Fees undisclosed':'手续费未披露','Fee variance unavailable':'手续费差额无法计算',
 'This quote no longer matches the payment or has expired. Recheck the official quote.':'报价已过期或与当前缴费不匹配，请重新核对官网报价。',
 'Credited':'已入账金额','(required after credit)':'（入账后必填）','Fictional receipt note':'演示回执备注',
 'Receipt from library':'关联回执','Receipts':'回执','Upload receipt':'上传回执','Download linked receipt':'下载关联回执',
 'Fictional PDF, PNG or JPEG up to 4 MiB. Receipt data is encrypted, and file labels stay visible. Lost passphrases cannot be recovered. Save transfer edits before uploading.':'仅上传虚构的 PDF、PNG 或 JPEG，单个文件不超过 4 MiB。回执内容会加密，文件标签仍可见。口令遗失后无法恢复。上传前请保存进度。',
 'Spent CNY':'实际支出（CNY）','Planned balance CNY':'预算结余（CNY）','Saved budgets':'已保存预算',
 'Planned allocation':'预计支出构成','Other':'其他','Exclude transfers already recorded in Settlement.':'请勿重复填写已在缴费进度中登记的汇款。',
 'Use selected CNY cost for tuition':'将所选方案的人民币总额设为预计学费','Remaining cash':'剩余资金',
 'Saved portal quotes':'已保存的官网报价','Add portal quote':'录入官网报价','Save portal quote':'保存官网报价',
 'No saved portal quotes.':'暂无已保存的官网报价。','Quote status':'报价状态','Provider':'缴费渠道','Total CNY':'应付总额（CNY）',
 'Quote date and time (local)':'报价时间（本地）','Expiry or review time (local)':'到期或重新核对时间（本地）',
 'Expected net credit':'预计净到账金额','I verified the amount, payer and recipient eligibility, and limits':'我已核实金额、付款及收款资格和限额',
 'Record the total from the school portal, including fees. Compare quotes only for the same amount.':'请记录学校官网含手续费的总额。同金额的报价才可比价。',
 'Current task':'当前缴费任务','Selected modeled route':'已选渠道估算','Fee disclosure':'手续费详情','Bundled / unknown':'已计入总额或未披露',
 'Public source URL · omit session tokens':'公开来源链接（不含会话凭据）','Total paid CNY':'应付总额（CNY）',
 'Fee detail, if disclosed':'手续费详情（如有）','Expected recipient posting':'预计入账日期',
 'New vault passphrase (10 or more characters)':'新保险库口令（至少 10 个字符）',
 'Use fictional details. Lost passphrases cannot be recovered.':'请使用虚构资料。口令遗失后无法恢复。',
 'Vault passphrase':'保险库口令','Create vault':'创建保险库','Encrypted recipients':'已加密的收款方',
 'New recipient':'添加收款方','Use label':'使用收款方名称','School / recipient label':'学校或收款方名称',
 'Beneficiary legal name':'收款方名称（法定名称）','Instructions and payment reference':'收款信息与汇款附言',
 'Only the profiles entered here are encrypted. Verify bank details with the school before saving.':'仅在此录入的收款资料会加密。保存前请向学校核实银行资料。',
 'Validate & encrypt':'核验并加密','Generate reference':'生成汇款附言','Copy verified reference':'复制已核对的汇款附言',
 'I verified the invoice, bank account and payment reference':'我已核实账单、收款账户及汇款附言',
 'Reference template':'汇款附言模板','Payment identifier':'缴费识别码','Remittance reference':'汇款附言',
 'Payment requirements':'办理要求','Representative acting for payer':'由代理人办理','Bank / provider':'银行或汇款渠道',
 'Branch':'柜台','Online':'线上','Hours / appointment notes':'营业时间或预约说明',
 'Official guide or tracker · HTTPS':'官方办理说明或查询链接（HTTPS）',
 'Additional institution-specific requirements · one per line':'机构其他要求（每行一项）',
 'Update checklist':'更新核对清单','Banking terms':'银行术语',
 'Confirm requirements with the provider. Never split a payment to bypass limits.':'请向汇款渠道核实办理要求。不得拆分付款以规避限额。',
 'Verify bank and school closures before adding dates from Nager.Date.':'导入 Nager.Date 的日期前，请核实银行及学校的休息日。',
 'Receipt passphrase':'回执口令','Passphrase':'口令','Repeat passphrase':'再次输入口令',
 'Use 12 or more characters. Lost passphrases cannot be recovered.':'请使用至少 12 个字符。口令遗失后无法恢复。',
 'Continue':'继续','Cancelled':'已取消','Wrong passphrase or damaged receipt.':'口令有误，或回执已损坏。',
 'Sessions':'登录会话','Sign out other sessions':'退出其他登录会话','Recent activity':'近期操作',
 'FX purchase assumptions':'购汇参数','Add demo payment':'添加演示缴费','Purchases (1–12)':'购汇批次（1–12）',
 'Final rate change (%)':'最终汇率变动（%）',
 'The model applies the same fee to each purchase and changes the rate in equal steps.':'每次购汇采用相同的手续费，汇率按批次等幅变动。',
 'Period change':'区间变化','Sample log volatility':'对数收益波动率','% per observation':'%（每个观测间隔）',
 'Volatility requires three observations.':'至少需要三条数据才能计算波动率。','Tariff changed. Recheck your quote.':'公开费率已更新，请重新核对报价。'
})
Object.assign(messages71,{
 'Only tuition tasks use credited balances':'只有学费账单可更新已入账金额。',
 'The invoice currency has changed. Check the original invoice.':'币种已更改，请核对原账单。',
 'This plan belongs to another school or programme.':'跟踪方案的学校或项目已更改，请先核对原账单。',
 'Invoice changed since tracking started. Reconcile manually before changing the credited balance.':'账单金额已更改，请先核对入账记录。',
 'Credit exceeds the invoice. Save the transfer separately and check the amount.':'入账总额超过账单金额。可先单独保存汇款记录，再核对差额。',
 'Choose a status and event date':'请选择汇款状态和日期。',
 'A completed event cannot be dated in the future':'实际日期不能晚于今天。',
 'Enter the amount paid, including fees.':'请填写含手续费的实际支出。',
 'Fees cannot exceed the amount paid.':'手续费不能超过实际支出。',
 'Enter the amount credited by the recipient.':'请填写收款方实际入账的金额。',
 'Only recipient-posted amounts can update the invoice.':'只有收款方已入账的款项可更新账单。',
 'Correct this status backwards? The change is logged.':'将进度改回较早的状态？历史记录会保留。',
 'Use nonnegative amounts with at most two decimals':'请输入非负金额，最多保留两位小数。',
 'Replace this tracking baseline and remove its progress records? Uploaded files stay in the account library.':'确认替换跟踪方案并清除原进度记录？已上传的回执会保留。',
 'WeChat Pay':'微信支付','Alipay':'支付宝','UnionPay App':'云闪付',
 'Previous transfer':'上一笔汇款','Next transfer':'下一笔汇款',
 'Record transfer':'登记汇出','Record credit':'登记入账','Compare remaining balance':'比较剩余款项',
 'Amount paid · CNY':'实际支出 · CNY','Fees · CNY (blank if undisclosed)':'手续费 · CNY（未披露则留空）',
 'Receipt and note':'回执与备注','Save and update invoice':'保存并更新账单','Save status only':'仅保存进度','Save status':'保存进度',
 'Recheck the checkout total before paying.':'付款前请重新核对官网总额。',
 'Amount paid':'实际支出','Fully credited':'已全额入账','Overpayment':'超额入账',
 'Retry loading receipts':'重新加载回执','Loading receipts…':'正在加载回执…','Download linked receipt':'下载关联回执',
 'Linked receipt unavailable':'原关联回执暂不可用',
 'Fictional PDF, PNG or JPEG up to 4 MiB. Receipt data is encrypted, and file labels stay visible. Lost passphrases cannot be recovered.':'仅上传虚构的 PDF、PNG 或 JPEG，单个文件不超过 4 MiB。回执内容会加密，文件标签仍可见。口令遗失后无法恢复。',
 'Receipt uploaded. Link it to the relevant transfer.':'已上传回执，可在对应汇款中关联。',
 'Permanently delete this receipt and detach it from all tasks?':'永久删除这份回执并解除所有关联？'
})
const english71=new Map()
for(const raw of Object.keys(messages71)){
 if(!/[\u3400-\u9fff]/.test(raw))continue
 const parts=raw.match(/^(.+?)\s+(?:·|\/)\s+([\u3400-\u9fff].*)$/)
 if(parts&&!/[\u3400-\u9fff]/.test(parts[1])){english71.set(raw,parts[1]);messages71[raw]=parts[2]}
}
english71.set('模拟总支出','Estimated spending')
english71.set('Illustration only. Rates move linearly from the initial rate to the final shock. One purchase uses today’s input. Each purchase incurs the same fixed fee. Verify limits separately. 示例参数可修改，未计入未知扣费。','Rates change linearly across purchases. Each purchase incurs the specified fixed fee. Verify limits and unknown charges separately.')
messages71[[...english71.keys()].at(-1)]='汇率按批次线性变动，每批收取指定手续费。请单独核对额度和未知扣费。'
english71.set('区间变化 / Change','Period change')
messages71['区间变化 / Change']='区间变化'
english71.set('% · 波动 / Sample log volatility','% · Sample log volatility')
messages71['% · 波动 / Sample log volatility']='% · 对数收益波动率'
english71.set('StudyRemit · Decision report / 决策报告','StudyRemit · Decision report')
messages71['StudyRemit · Decision report / 决策报告']='StudyRemit · 决策报告'
english71.set('Repeat / 再次输入','Repeat passphrase')
english71.set('Mismatch · repeat','Passphrases differ. Enter again.')
messages71['Use 12+ characters. No recovery. 请单独保存口令，遗失无法恢复。']='请使用至少 12 个字符，并单独保存口令。口令遗失后无法恢复。'
english71.set('Use 12+ characters. No recovery. 请单独保存口令，遗失无法恢复。','Use at least 12 characters and keep the passphrase separately. Lost passphrases cannot be recovered.')
for(const [en,zh] of Object.entries({...messages71})){
 if(!en.includes('USD'))continue
 for(const code of ['EUR','GBP','SGD','HKD','CAD','AUD']){const key=en.replaceAll('USD',code);messages71[key]??=zh.replaceAll('USD',code).replaceAll('美元',code)}
}
const regex71=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const terms71=Object.keys(messages71).filter(k=>!/^[-/:#]|^\d{4}-|^on\w+=/.test(k)&&/[a-zA-Z]/.test(k)).sort((a,b)=>b.length-a.length)
const pattern71=new RegExp('(?<![a-zA-Z])(?:'+terms71.map(regex71).join('|')+')(?![a-zA-Z])','g')
function local71(text,zh=cn7){
 if(typeof text!=='string'||!text.trim()||text==='中文 / EN')return text
 if(zh && /^https?:/.test(text.trim()))return text
 if(!zh){for(const [raw,en] of english71)if(text.includes(raw))text=text.replaceAll(raw,en);return text}
 if(Object.hasOwn(messages71,text.trim()))return text.replace(text.trim(),()=>messages71[text.trim()])
 return text.replace(pattern71,k=>messages71[k])
}
const original71=new WeakMap()
function present71(node,key,raw,set){
 const slots=original71.get(node)||{},prior=slots[key]
 if(!prior||prior.shown!==raw)slots[key]={source:raw}
 const item=slots[key];item.shown=local71(item.source)
 if(raw!==item.shown)set(item.shown)
 original71.set(node,slots)
}
function paint71(root){
 if(root.nodeType===3){
  let el=root.parentElement
  if(!el||el.closest('script,style,textarea,[data-verbatim]')||!root.data.trim())return
  if(el.tagName==='OPTION'&&!el.hasAttribute('value'))el.setAttribute('value',root.data)
  if(typeof book!=='undefined'&&book.list.some(t=>t.name===root.data.trim()))return
  present71(root,'text',root.data,v=>{root.data=v});return
 }
 if(root.nodeType!==1||root.closest('script,style,textarea,[data-verbatim]'))return
 for(const attr of ['aria-label','title','placeholder'])if(root.hasAttribute(attr))present71(root,attr,root.getAttribute(attr),v=>root.setAttribute(attr,v))
 for(const child of root.childNodes)paint71(child)
}
function repaint71(){paint71(document.body)}
function observe71(){
 new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='childList')for(const child of r.addedNodes)paint71(child)
   else paint71(r.target)
  }
 }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']})
 repaint71()
}
const chineseTitles={home:'总览',portfolio:'全部缴费',ledger:'缴费进度',markets:'汇率',compare:'渠道比价',rates:'费率估算',portals:'官网报价',team:'家庭核对',schools:'学校资料',alerts:'提醒',links:'备份与导出',admin:'账户管理',budgets:'预算',lab:'方案比较',calendar:'日历',folder:'核对清单',vault:'收款信息保险库',guide:'柜台办理',insight7:'分批购汇报告',security7:'账户安全',settings:'设置'}
const englishTitles={...titles6}
let cn7=localStorage.getItem('lang7')!=='en'
function language7(toggle=false){
 if(toggle){cn7=!cn7;localStorage.setItem('lang7',cn7?'zh':'en')}
 document.documentElement.lang=cn7?'zh-CN':'en'
 for(const [key,label] of Object.entries(englishTitles))titles6[key]=cn7?(chineseTitles[key]||label):label
 for(const [,items] of groups6)for(const item of items)item[1]=titles6[item[0]]
 if(!toggle)return
 if(typeof ready!=='undefined'&&ready){
  if(page==='links')panel.innerHTML=connections()
  if(page==='portals')localizeChina72()
  if(page==='lab'&&snapshot?.v?.exactPortal)refreshStudio()
 }
 repaint71()
 publishWorkspace()
}
language7()
window.addEventListener('beforeprint',repaint71)
observe71()
// Native confirmation dialogs are outside the DOM.
const confirm71=window.confirm.bind(window)
window.confirm=text=>confirm71(local71(text))
