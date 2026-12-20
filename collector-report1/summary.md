# 网站采集精简报告（供第三方插件开发）

- 采集时间：2026-12-20T16:19:02.140+08:00
- 采集目标：chengguodj.com
- 报告版本：3.0.0-plugin-dev（精简报告，仅保留插件开发必需资料）
- 数据真实性：全部内容来自用户主动浏览时浏览器原生事件；未采集到的项目均标注「未获取」，不伪造。

## 一、网站结构
- 首页：chengguodj.com
- 首页标题：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 详情页 URL：https://chengguodj.com/drama/dj-9a2f5412, https://chengguodj.com/drama/web-527611612, https://chengguodj.com/drama/web-1427171026, https://chengguodj.com/drama/web-177242368, https://chengguodj.com/drama/web-173717084, https://chengguodj.com/drama/web-1608893183, https://chengguodj.com/drama/web-896383188, https://chengguodj.com/drama/dj-df7bf4e5, https://chengguodj.com/drama/web-1030129822, https://chengguodj.com/drama/web-1210390833
- 播放页 URL：https://chengguodj.com/play/web-1021754236/1, https://chengguodj.com/play/web-1021754236/2, https://chengguodj.com/play/web-1021754236/3, https://chengguodj.com/play/dj-5f320d8d/1, https://chengguodj.com/play/web-371430723/1, https://chengguodj.com/play/web-592228703/1, https://chengguodj.com/play/web-1599843422/1, https://chengguodj.com/play/web-426057569/1, https://chengguodj.com/play/dj-9a2f5412/1, https://chengguodj.com/play/web-527611612/1
- 浏览过页面：14 个；页面跳转记录：28 条
- 详情页 HTML 关键结构：已获取（40 个关键节点，不含完整 DOM）

## 二、关键接口（详见 api.json）

| 用途 | 方法 | URL | 状态 | 响应结构 |
| --- | --- | --- | --- | --- |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/1 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/2 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/3 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/2 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/4 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas?page=1&sort=hot | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/engagement | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=2 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=2 | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/yuanchuang?page=1 | 200 | object（4 个字段） |
| 首页列表接口 | GET | https://a32.cnbrsags.cc/index.php?m=index&a=api_index&url=https%3A%2F%2Fa32.cnbrsags.cc%2F%23%2F | 200 | object（23 个字段） |
| 分类列表接口 | POST | https://mc.yandex.com/webvisor/113211529?wv-part=1&wv-check=65405&wv-type=0&wmode=0&wv-hit=612970677&page-url=https%3A%2F%2Fchengguodj.com%2Fplay%2Fwe | 200 | 未获取 |
| 用途待确认的候选接口 | GET | https://chengguodj.com/_nuxt/20261219_035514/builds/meta/20261219_035514.json | 200 | object（3 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/bootstrap | 200 | object（4 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/visitors/session | 201 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://ts.zhixunkeji.xyz/videos5/017804d1c4f3b6b361d170ba4c5a7002/crypt.key?auth_key=***REDACTED*** | 200 | 未获取 |
| 用途待确认的候选接口 | GET | https://chengguodj.com/aw-fo/api/config | 200 | object（6 个字段） |
| 用途待确认的候选接口 | GET | https://a32.cnbrsags.cc/aw-fo/api/config | 200 | object（6 个字段） |

角色覆盖：剧集列表接口 5 条；详情接口 8 条；分类列表接口 2 条；首页列表接口 1 条；用途待确认的候选接口 6 条
未获取的接口类型：播放地址接口、搜索接口（原因：本次浏览未产生相应请求）

## 三、短剧与剧集资料（详见 drama.json）
- 名称：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 简介：橙果短剧(chengguodj.com)专注免费短剧在线观看，实时更新原创短剧、魔改短剧、AI漫剧、真人短剧、AI短剧等高清资源，每日新剧连载，热播榜与编辑精选一站追剧，最懂你的成人短剧平台。
- 封面：https://chengguodj.com/images/social-default.png
- 剧集列表：已获取（5 集）来源：页面链接中的集数编号模式（URL 参数或链接文字）
- 封面图片清单：20 张

## 四、播放信息（详见 playback.json）
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/017804d1c4f3b6b361d170ba4c5a7002/017804d1c4f3b6b361d170ba4c5a7002.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/4c1bcc2e8b0aabd8bb5321f7fd445de9/4c1bcc2e8b0aabd8bb5321f7fd445de9.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/187f0477ab3a3bc3d19e8d64eab8a9bc/187f0477ab3a3bc3d19e8d64eab8a9bc.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- 必要 Referer / User-Agent 见 playback.json 各条记录；凭据已脱敏。
- 重复媒体分片已折叠：5 组，共 8 个分片仅保留计数与样例，不下载内容。

## 五、技术信息（详见 technical.json）
- 必要请求头：5 项（referer, accept-language, user-agent, content-type, accept）
- 关键 JS 文件：2 个（仅保留与接口调用/播放器相关者）
- 接口间数据关联线索：0 条（基于字段与参数名一致的推断，需确认）
- 接口调用关系：按页面归组记录于 technical.json 的「接口调用关系」。

## 六、采集结果与筛选去重统计
采集结果概览：关键接口 22 条，报告大小 516.9 KB。
筛选与去重结果：
- 原始去重请求 385 条；精简后关键接口 22 条
- 无关静态资源/文档：288 条
- 同角色超量折叠：44 条
- 广告/统计/埋点/心跳：24 条
- 用途不明候选仅保留：6 条
- 用途不明候选丢弃：5 条
- 非接口请求：1 条
- 相同响应内容去重：1 条
- 报告大小：516.9 KB（目标 ≤ 2 MB）

## 七、给 AI 的插件开发提示
1. 先看 api.json 的 role 字段定位首页列表、分类、搜索、详情、剧集列表与播放地址接口；
2. 用 query_params / post_params / request_headers 还原调用方式，敏感值已替换为 ***REDACTED***；
3. 用 drama.json 确认名称、简介、封面、集数编号与详情页结构；
4. 用 playback.json 确认播放地址格式、播放清单、Referer/User-Agent 与状态码；
5. 用 technical.json 的接口调用关系与数据关联还原页面 → 接口 → 播放的调用链；
6. 标注「未获取」的项目不要假设存在，需要时可重新采集并手动触发对应操作。

## 八、安全与限制
- Cookie、Authorization、密码、Token、签名等敏感值默认强制脱敏，仅保留字段名；
- 不绕过登录、付费、DRM 或任何访问控制；不下载完整视频或媒体分片；不上传数据；
- 跨域响应体受 CORS 限制，无法读取时以 body_read_error 标注；
- 默认不保存完整 HTML 与截图；仅用户主动选择时才附加到 extras/；
- 响应 JSON 超长时按结构裁剪，保留字段名与关键样例，标注截断说明。

## 九、网站基础信息与已采集功能
- 网站名称：橙果短剧；域名：chengguodj.com；标题：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 主要技术：__NUXT__、Fetch、XMLHttpRequest、History API / SPA 可能、原生 video 元素
- 首页布局：20 个区块标题、6 个重复列表容器、12 个卡片样例
- 导航菜单 27 项；分类入口 26 项；搜索入口 0 项；分页方式 2 项
- 主动操作共 13 步：episode 8、pagination 2、play 3
- 访问限制：{"检测到会员/付费/解锁提示": {"页面": "https://a32.cnbrsags.cc/#/", "说明": "需要用户人工协助；工具不尝试绕过", "状态": "需人工协助"}}
- 关键接口数：22；页面数：14；请求去重数：385
- 采集成功率（成功状态请求 / 去重请求）：96.6%
- 已验证播放能力：仅获取到播放地址，未验证不同剧集对应关系

## 十、采集完整度评分（总分 79 / 100，等级：较完整）

| 维度 | 完成 | 实操验证 | 数据完整 | 得分 | 缺少 | 下一步补采集 |
| --- | --- | --- | --- | --- | --- | --- |
| 网站基础信息 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 首页数据 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 分类数据 | 否 | 是 | 是 | 60 | 分类页访问/分类接口/分类入口 | 手动点击分类入口并切换分页，让分类列表接口产生请求 |
| 搜索数据 | 否 | 否 | 否 | 0 | 搜索正负例/搜索接口/搜索入口、缺少实际操作验证、数据不够完整 | 分别搜索存在的名称与不存在的名称，并尝试翻页/切换筛选条件 |
| 详情数据 | 否 | 是 | 是 | 60 | 多部详情/详情接口/详情页结构 | 打开至少三部不同内容的详情页，等待详情接口返回 |
| 剧集数据 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 播放数据 | 是 | 是 | 否 | 70 | 数据不够完整 | 实际点击播放并依次切换第 1、2、3 集，等待 M3U8/MP4 与播放地址接口完成 |
| 封面数据 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 接口分析 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 技术分析 | 是 | 是 | 是 | 100 | - | 无需补采 |

播放链路特别说明：仅获取到播放地址，未验证不同剧集对应关系
剧集对应特别说明：未获取

## 十一、自动质量检查与未采集功能
- [通过] 是否成功采集首页｜依据：首页标题与布局探测；未通过原因：无
- [通过] 是否成功采集分类｜依据：分类接口或分类访问动作；未通过原因：无
- [未通过] 是否成功执行搜索｜依据：搜索接口或搜索动作；未通过原因：本次采集未产生满足该检查的数据，详见 summary.md 未采集功能
- [通过] 是否成功获取详情｜依据：详情接口或详情访问动作；未通过原因：无
- [通过] 是否成功获取完整剧集列表｜依据：剧集列表数据与剧集接口；未通过原因：无
- [通过] 是否成功获取播放地址｜依据：播放地址请求或播放地址接口；未通过原因：无
- [未通过] 是否验证不同剧集对应不同播放内容｜依据：按实际操作窗口判定的集-址对应；未通过原因：本次采集未产生满足该检查的数据，详见 summary.md 未采集功能
- [通过] 是否获取真实封面｜依据：竖屏、非 Logo/装饰、与卡片关联；未通过原因：无
- [通过] 是否识别必要请求头｜依据：接口的非敏感请求头；未通过原因：无
- [通过] 是否记录接口之间的关系｜依据：已验证与推断关系已分别标注；未通过原因：无

**未采集/未验证功能（不虚构数据）**：
- 是否成功执行搜索：本次采集未产生满足该检查的数据。
- 是否验证不同剧集对应不同播放内容：本次采集未产生满足该检查的数据。

## 十二、AI 开发插件时需要注意的问题
1. 关系分「已通过实际操作验证」与「基于字段与参数名的推断」两类，推断关系需二次确认；
2. 临时签名/时效播放地址不可作为固定地址，插件应每次调用播放地址接口重新获取；
3. 必要请求头、Cookie 依赖与 Referer 限制见 technical.json 与 playback.json；
4. 若存在 #EXT-X-KEY 或疑似加密响应，解密过程标注为未获取时需结合关键 JS 人工分析；
5. 未获取项一律不得假设存在；需补采集时按第十节「下一步补采集」操作后重新导出。

## 十三、已知限制
- 检测到会员/付费/解锁提示（需人工协助，工具不绕过）
- 跨域响应体受 CORS 限制；DRM/付费/登录内容不采集；不下载完整视频或分片；
- 关键 JS 仅记录 URL 与静态函数名线索，不执行脚本、不猜测加密算法。
