# 网站采集精简报告（供第三方插件开发）

- 采集时间：2026-12-20T17:18:54.097+08:00
- 采集目标：chengguodj.com
- 报告版本：3.0.0-plugin-dev（精简报告，仅保留插件开发必需资料）
- 数据真实性：全部内容来自用户主动浏览时浏览器原生事件；未采集到的项目均标注「未获取」，不伪造。

## 一、网站结构
- 首页：chengguodj.com
- 首页标题：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 详情页 URL：https://chengguodj.com/drama/dj-9a2f5412, https://chengguodj.com/drama/web-527611612, https://chengguodj.com/drama/web-1427171026, https://chengguodj.com/drama/web-177242368, https://chengguodj.com/drama/web-173717084, https://chengguodj.com/drama/web-1608893183, https://chengguodj.com/drama/web-896383188, https://chengguodj.com/drama/dj-df7bf4e5, https://chengguodj.com/drama/web-1030129822, https://chengguodj.com/drama/web-1210390833
- 播放页 URL：https://chengguodj.com/play/dj-ec3cefe3/1, https://chengguodj.com/play/dj-d016f1e2/1, https://chengguodj.com/play/dj-d016f1e2/2, https://chengguodj.com/play/dj-d016f1e2/3, https://chengguodj.com/play/web-413115259/1, https://chengguodj.com/play/web-413115259/2, https://chengguodj.com/play/web-413115259/3, https://chengguodj.com/play/web-1427171026/1, https://chengguodj.com/play/web-896383188/1, https://chengguodj.com/play/web-1210390833/1
- 浏览过页面：39 个；页面跳转记录：30 条
- 详情页 HTML 关键结构：已获取（40 个关键节点，不含完整 DOM）

## 二、关键接口（详见 api.json）

| 用途 | 方法 | URL | 状态 | 响应结构 |
| --- | --- | --- | --- | --- |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/feed | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-ec3cefe3/episodes/1 | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/1 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/2 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/2 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/1 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/3 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-d016f1e2/episodes/3 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-413115259/episodes/1 | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 首页列表接口 | POST | https://api2.chengguodj.com/api/v1/home/banners | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/yuanchuang?page=1 | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/zhenren?page=1 | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/mogai?page=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-173717084/engagement | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas?page=1&sort=hot | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/drama-events | 200 | object（4 个字段） |
| 搜索接口 | POST | https://api2.chengguodj.com/api/v1/search?q=%E6%AF%8D%E4%B8%8A&page=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-ec3cefe3 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-ec3cefe3/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-ec3cefe3/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/dj-ec3cefe3/engagement | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/drama-events | 200 | object（4 个字段） |
| 搜索接口 | POST | https://api2.chengguodj.com/api/v1/search?q=%E7%A5%9E%E5%A5%B3&page=1 | 200 | object（4 个字段） |
| 搜索接口 | POST | https://api2.chengguodj.com/api/v1/search?q=%E7%BB%BF&page=1 | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/yuanchuang?page=1 | 200 | object（4 个字段） |
| 分类列表接口 | POST | https://api2.chengguodj.com/api/v1/channels/zhenren?page=1 | 200 | object（4 个字段） |
| 搜索接口 | POST | https://api2.chengguodj.com/api/v1/search?q=%E5%8D%97%E6%96%B9&page=1 | 200 | object（4 个字段） |
| 搜索接口 | POST | https://api2.chengguodj.com/api/v1/search?q=%E8%93%9D%E8%89%B2&page=1 | 200 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/_nuxt/20261219_035514/builds/meta/20261219_035514.json | 200 | object（3 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/bootstrap | 200 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/aw-fo/api/config | 200 | object（6 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/aw-fo/recover-4.html | 200 | xml/html（13 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/visitors/session | 201 | object（4 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/wishes?status=listed&page=1 | 200 | object（4 个字段） |

角色覆盖：首页列表接口 8 条；剧集列表接口 8 条；分类列表接口 5 条；详情接口 8 条；搜索接口 5 条；用途待确认的候选接口 6 条
未获取的接口类型：播放地址接口（原因：本次浏览未产生相应请求）

## 三、短剧与剧集资料（详见 drama.json）
- 名称：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 简介：橙果短剧(chengguodj.com)专注免费短剧在线观看，实时更新原创短剧、魔改短剧、AI漫剧、真人短剧、AI短剧等高清资源，每日新剧连载，热播榜与编辑精选一站追剧，最懂你的成人短剧平台。
- 封面：https://chengguodj.com/images/social-default.png
- 剧集列表：已获取（2 集）来源：页面链接中的集数编号模式（URL 参数或链接文字）
- 封面图片清单：27 张

## 四、播放信息（详见 playback.json）
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/dcdb197f37593fe5c3c389d8af203021/dcdb197f37593fe5c3c389d8af203021.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/787e518f2e5254eca93a74d7c542efb5/787e518f2e5254eca93a74d7c542efb5.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/9a87e06c3d0d0811d8151245eb917432/9a87e06c3d0d0811d8151245eb917432.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/3458a7b067099c8d50ed493416768adb/3458a7b067099c8d50ed493416768adb.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/6390058aa5dd163fa8bba3c8fc086bc9/6390058aa5dd163fa8bba3c8fc086bc9.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/754ef89fae8856725fbf6e22f6d99357/754ef89fae8856725fbf6e22f6d99357.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/b4d7392d63b5632329785b2867de9f77/b4d7392d63b5632329785b2867de9f77.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/842f8504917c11cb8afe6d37ee6ae3a7/842f8504917c11cb8afe6d37ee6ae3a7.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/932be3e2316835e32ffdb73d1c997013/932be3e2316835e32ffdb73d1c997013.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/fb00f0a87e7b50b31ef1ea015be34cf6/fb00f0a87e7b50b31ef1ea015be34cf6.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/0b64cc35f04baf2a86bb126b86158145/0b64cc35f04baf2a86bb126b86158145.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/4b87c2d053756567ad4d9f8eb4c18de4/4b87c2d053756567ad4d9f8eb4c18de4.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/112e8d2e6d143baee550bca925c46924/112e8d2e6d143baee550bca925c46924.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/a66d4f8cb08476400b727210bda2f158/a66d4f8cb08476400b727210bda2f158.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/db596ea421b9994c6cd9ec8fa7ce741d/db596ea421b9994c6cd9ec8fa7ce741d.m3u8?auth_key=***REDACTED***&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- 必要 Referer / User-Agent 见 playback.json 各条记录；凭据已脱敏。
- 重复媒体分片已折叠：16 组，共 68 个分片仅保留计数与样例，不下载内容。

## 五、技术信息（详见 technical.json）
- 必要请求头：5 项（referer, accept-language, user-agent, content-type, accept）
- 关键 JS 文件：1 个（仅保留与接口调用/播放器相关者）
- 接口间数据关联线索：0 条（基于字段与参数名一致的推断，需确认）
- 接口调用关系：按页面归组记录于 technical.json 的「接口调用关系」。

## 六、采集结果与筛选去重统计
采集结果概览：关键接口 40 条，报告大小 1048.3 KB。
筛选与去重结果：
- 原始去重请求 2058 条；精简后关键接口 40 条
- 无关静态资源/文档：1488 条
- 广告/统计/埋点/心跳：369 条
- 同角色超量折叠：144 条
- 用途不明候选丢弃：16 条
- 用途不明候选仅保留：6 条
- 非接口请求：1 条
- 报告大小：1048.3 KB（目标 ≤ 2 MB）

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
- 网站名称：未获取；域名：未获取；标题：未获取
- 主要技术：未获取
- 首页布局：0 个区块标题、0 个重复列表容器、0 个卡片样例
- 导航菜单 0 项；分类入口 0 项；搜索入口 0 项；分页方式 0 项
- 用户手动操作共 117 步：click 42、enter 5、input 5、navigation 1、scroll 64
- 工具自动操作网页 0 步（v4.0 人工操作引导模式下恒为 0）；v3.0 兼容动作日志 0 步。
- 独立播放采集任务 7 个；每次用户点击播放单独建任务，媒体地址按操作时间窗归属。
- 访问限制：未观察到
- 关键接口数：40；页面数：39；请求去重数：2058
- 采集成功率（成功状态请求 / 去重请求）：99.6%
- 已验证播放能力：已验证不同剧集对应不同播放内容

## 十、采集完整度评分（总分 49 / 100，等级：部分）

| 维度 | 完成 | 实操验证 | 数据完整 | 得分 | 缺少 | 下一步补采集 |
| --- | --- | --- | --- | --- | --- | --- |
| 网站基础信息 | 是 | 否 | 否 | 40 | 缺少实际操作验证、数据不够完整 | 延长首页停留时间，或用浏览器打开站点主导航后再结束采集 |
| 首页数据 | 否 | 否 | 是 | 30 | 首页卡片/栏目/首页列表接口、缺少实际操作验证 | 在首页停留并滚动到底部，触发懒加载/加载更多后重新采集 |
| 分类数据 | 否 | 是 | 否 | 30 | 分类页访问/分类接口/分类入口、数据不够完整 | 手动点击分类入口并切换分页，让分类列表接口产生请求 |
| 搜索数据 | 否 | 是 | 否 | 30 | 搜索正负例/搜索接口/搜索入口、数据不够完整 | 分别搜索存在的名称与不存在的名称，并尝试翻页/切换筛选条件 |
| 详情数据 | 否 | 是 | 是 | 60 | 多部详情/详情接口/详情页结构 | 打开至少三部不同内容的详情页，等待详情接口返回 |
| 剧集数据 | 是 | 是 | 否 | 70 | 数据不够完整 | 在详情页展开完整剧集列表，若分页请点击下一页 |
| 播放数据 | 是 | 否 | 是 | 70 | 缺少实际操作验证 | 实际点击播放并依次切换第 1、2、3 集，等待 M3U8/MP4 与播放地址接口完成 |
| 封面数据 | 否 | 否 | 否 | 0 | 真实竖屏封面/尺寸比例/可访问性、缺少实际操作验证、数据不够完整 | 在详情页等待封面原图加载，避免只记录 Logo 或默认分享图 |
| 接口分析 | 是 | 是 | 是 | 100 | - | 无需补采 |
| 技术分析 | 否 | 是 | 是 | 60 | 技术栈/关键 JS/生成过程与调用关系 | 触发播放与接口调用，让关键 JS 与请求头被完整记录 |

播放链路特别说明：已验证不同剧集对应不同播放内容
剧集对应特别说明：已验证 3 集分别对应不同播放地址

## 十一、自动质量检查与未采集功能
- [未通过] 是否成功采集首页｜依据：首页标题与布局探测；未通过原因：本次采集未产生满足该检查的数据，详见 summary.md 未采集功能
- [通过] 是否成功采集分类｜依据：分类接口或分类访问动作；未通过原因：无
- [通过] 是否成功执行搜索｜依据：搜索接口或搜索动作；未通过原因：无
- [通过] 是否成功获取详情｜依据：详情接口或详情访问动作；未通过原因：无
- [通过] 是否成功获取完整剧集列表｜依据：剧集列表数据与剧集接口；未通过原因：无
- [通过] 是否成功获取播放地址｜依据：播放地址请求或播放地址接口；未通过原因：无
- [通过] 是否验证不同剧集对应不同播放内容｜依据：按实际操作窗口判定的集-址对应；未通过原因：无
- [未通过] 是否获取真实封面｜依据：竖屏、非 Logo/装饰、与卡片关联；未通过原因：本次采集未产生满足该检查的数据，详见 summary.md 未采集功能
- [通过] 是否识别必要请求头｜依据：接口的非敏感请求头；未通过原因：无
- [通过] 是否记录接口之间的关系｜依据：已验证与推断关系已分别标注；未通过原因：无

**未采集/未验证功能（不虚构数据）**：
- 是否成功采集首页：本次采集未产生满足该检查的数据。
- 是否获取真实封面：本次采集未产生满足该检查的数据。

## 十二、AI 开发插件时需要注意的问题
1. 关系分「已通过实际操作验证」与「基于字段与参数名的推断」两类，推断关系需二次确认；
2. 临时签名/时效播放地址不可作为固定地址，插件应每次调用播放地址接口重新获取；
3. 必要请求头、Cookie 依赖与 Referer 限制见 technical.json 与 playback.json；
4. 若存在 #EXT-X-KEY 或疑似加密响应，解密过程标注为未获取时需结合关键 JS 人工分析；
5. 未获取项一律不得假设存在；需补采集时按第十节「下一步补采集」操作后重新导出。

## 十三、已知限制
- 跨域响应体受 CORS 限制；DRM/付费/登录内容不采集；不下载完整视频或分片；
- 关键 JS 仅记录 URL 与静态函数名线索，不执行脚本、不猜测加密算法。

## 十四、人工操作引导与实时完整度检查

- 采集模式：用户亲自操作浏览器，工具只监听、自动采集、分析、关联、验证与整理；工具不自动点击/搜索/翻页/播放/填表。
- 用户手动操作 117 步；独立播放采集任务 7 个；工具自动操作网页 0 次。
- **整体完成度：57 / 100**（按关键资料的真实证据加权计算，与请求数量无关）。
- 已采集内容 0 部；剧集 5 集；已关联播放地址的剧集 4 集；真实封面 27 张。
- 待补采项目 24 项；采集失败项目 29 项；补采任务 50 项。

| 阶段 | 状态 | 完整度 | 已完成/检查项 | 主要缺失项 |
| --- | --- | --- | --- | --- |
| 阶段2 分类采集 | 需要补采 | 54% | 5/7 | 分类 ID、分类返回数据 |
| 阶段4 详情采集 | 部分完成 | 29% | 4/11 | 至少三部不同内容的详情、详情内容 ID、详情标题、简介 |
| 阶段5 剧集采集 | 未开始 | 66% | 5/8 | 剧集标题、剧集分组、公开 / 解锁 / 已开放状态 |
| 阶段1 首页采集 | 部分完成 | 43% | 5/9 | 首页内容列表、首页内容 ID、首页内容标题、首页封面地址 |
| 阶段7 分页采集 | 未开始 | 46% | 5/6 | 下一页请求及返回数据 |
| 阶段6 播放采集 | 需要补采 | 77% | 16/18 | 播放接口响应、不同剧集播放地址不混淆 |
| 阶段3 搜索采集 | 部分完成 | 38% | 4/7 | 搜索结果结构、搜索结果与内容 ID 的关系、空结果结构 |
| 阶段8 技术分析 | 已完成 | 57% | 8/10 | 数据加密和解密逻辑、媒体地址转换逻辑 |

单条数据检查状态支持：已获取 / 已验证 / 已关联 / 缺失 / 无法识别 / 存在冲突 / 需要人工确认；播放地址必须关联到正确短剧与剧集才算完成，未建立关联的地址不当作采集完成。

**待补采任务（不覆盖已验证有效数据）**：
- 分类 ID｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请点击不同分类，让带分类 ID 的请求产生。
- 分类返回数据｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请等待分类列表数据加载完成。
- 下一页请求及返回数据｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请点击下一页并等待新一页的数据加载完成。
- 公开 / 解锁 / 已开放状态｜所属内容 未获取｜所属剧集 未获取｜原因：响应中没有出现解锁/开放状态字段（可能为全公开）｜建议：请展开剧集列表，观察是否有加锁或付费标记。
- 剧集分组｜所属内容 未获取｜所属剧集 未获取｜原因：该站点剧集列表未提供分组字段（可能为不适用）｜建议：如站点有分组选集，请展开分组。
- 剧集标题｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请展开带标题的剧集列表。
- 媒体地址转换逻辑｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请完成一次真实播放，观察接口地址与最终媒体地址的关系。
- 数据加密和解密逻辑｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：如响应疑似加密，请重新打开对应页面并触发该接口。
- 搜索结果与内容 ID 的关系｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请让搜索结果列表完整显示。
- 搜索结果结构｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请搜索一个确实存在的内容并等待结果出现。
- 空结果结构｜所属内容 未获取｜所属剧集 未获取｜原因：还没有搜索一个不存在的内容，无法记录空结果结构｜建议：请搜索一个一定不存在的内容，等待「没有结果」提示。
- 播放接口响应｜所属内容 未获取｜所属剧集 未获取｜原因：播放地址接口没有可读取的响应内容｜建议：请让播放地址接口的 JSON 响应被记录。
- 内容与详情接口的关联｜所属内容 未获取｜所属剧集 未获取｜原因：详情接口参数中找不到对应的内容 ID，无法建立关联｜建议：请从内容卡片点进详情页，让内容 ID 与详情接口参数对应。
- 总集数｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请等待详情页集数信息显示。
- 更新状态｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请等待详情页更新状态显示。
- 简介｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请等待详情页简介文字加载。
- 至少三部不同内容的详情｜所属内容 未获取｜所属剧集 未获取｜原因：只采集到同一部内容的不同页面，或详情数量不足 3 部｜建议：请依次点开至少 3 部不同内容的详情页，不要重复同一部。
- 详情内容 ID｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请打开内容详情页并等待加载。
- 详情标题｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请等待详情页标题显示。
- 首页内容 ID｜所属内容 未获取｜所属剧集 未获取｜原因：本次采集没有产生可确认该项的数据｜建议：请让首页列表的接口返回完整数据。
- 其余 3 项详见 technical.json 的补采任务。

## 十五、导出前最终完整性检查

- 是否具备开始插件开发的条件：**是**
- 结论：已具备开始插件开发的基本条件；未完成项目已在上面如实列出，开发时不要假设它们存在。

| 检查项 | 结果 | 依据 |
| --- | --- | --- |
| 首页列表和接口 | 未完成 | 首页接口与内容列表响应均有真实数据 |
| 分类列表和接口 | 已完成 | 分类接口与分类返回数据/参数差异 |
| 搜索正例 | 未完成 | 搜索正例结果结构 |
| 搜索反例 | 未完成 | 搜索反例（空结果结构） |
| 搜索分页 | 已完成 | 搜索分页参数 |
| 至少三部不同内容的详情 | 未完成 | 不同内容详情数量 |
| 详情封面和内容关联 | 未完成 | 详情封面与内容关联 |
| 剧集列表 | 已完成 | 剧集列表条目 |
| 剧集 ID 和集数关系 | 已完成 | 剧集 ID 与集数关系 |
| 不同剧集的播放地址 | 已完成 | 不同剧集的播放地址 |
| 播放地址与剧集的准确关联 | 已完成 | 播放地址与剧集的准确关联 |
| 动态播放参数 | 已完成 | 动态播放参数名（值已脱敏） |
| 分页接口 | 已完成 | 分页接口/参数 |
| 加密和解密逻辑 | 已完成 | 疑似加密数据及其追踪线索（未观察到则记为未确认） |
| 必要的 JS 技术线索 | 已完成 | 关键 JS 技术线索 |
| 敏感数据脱敏 | 已完成 | 导出前统一脱敏：敏感值替换为 ***REDACTED***，仅保留字段名 |

- 已完成项目（11）：分类列表和接口、搜索分页、剧集列表、剧集 ID 和集数关系、不同剧集的播放地址、播放地址与剧集的准确关联、动态播放参数、分页接口、加密和解密逻辑、必要的 JS 技术线索、敏感数据脱敏
- 未完成项目（5）：首页列表和接口、搜索正例、搜索反例、至少三部不同内容的详情、详情封面和内容关联
- 存在风险的项目（0）：无
- 需要人工确认的项目（0）：无
- 可以开始开发插件的项目（5）：分类与筛选、剧集列表展示、动态参数处理、JS 技术线索分析、脱敏后的请求头结构
- 目前无法保证实现的功能（5）：首页列表与内容展示、搜索（含空结果）、详情与封面展示、播放地址解析与播放、分页加载

缺失项目全部如实列出，未通过真实证据验证的数据一律不算完成。
