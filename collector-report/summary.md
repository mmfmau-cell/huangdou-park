# 网站采集精简报告（供第三方插件开发）

- 采集时间：2026-12-20T15:03:58.121+08:00
- 采集目标：chengguodj.com
- 报告版本：2.0.0-slim（精简报告，仅保留插件开发必需资料）
- 数据真实性：全部内容来自用户主动浏览时浏览器原生事件；未采集到的项目均标注「未获取」，不伪造。

## 一、网站结构
- 首页：chengguodj.com
- 首页标题：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 详情页 URL：https://chengguodj.com/drama/dj-9a2f5412, https://chengguodj.com/drama/web-527611612, https://chengguodj.com/drama/web-1427171026, https://chengguodj.com/drama/web-177242368, https://chengguodj.com/drama/web-173717084, https://chengguodj.com/drama/web-1608893183, https://chengguodj.com/drama/web-896383188, https://chengguodj.com/drama/dj-df7bf4e5, https://chengguodj.com/drama/web-1030129822, https://chengguodj.com/drama/web-1210390833
- 播放页 URL：https://chengguodj.com/play/web-1021754236/1, https://chengguodj.com/play/web-371430723/1, https://chengguodj.com/play/dj-5f320d8d/1, https://chengguodj.com/play/web-592228703/1, https://chengguodj.com/play/web-1599843422/1, https://chengguodj.com/play/web-426057569/1, https://chengguodj.com/play/dj-9a2f5412/1, https://chengguodj.com/play/web-527611612/1, https://chengguodj.com/play/web-1427171026/1, https://chengguodj.com/play/web-177242368/1
- 浏览过页面：6 个；页面跳转记录：12 条
- 详情页 HTML 关键结构：已获取（40 个关键节点，不含完整 DOM）

## 二、关键接口（详见 api.json）

| 用途 | 方法 | URL | 状态 | 响应结构 |
| --- | --- | --- | --- | --- |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/episodes/1 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723/episodes/1 | 200 | object（4 个字段） |
| 剧集列表接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723/episodes/2 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-1021754236/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723/comments?page=1&page_size=20&episode_number=1 | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/dramas/web-371430723/engagement | 200 | object（4 个字段） |
| 详情接口 | POST | https://api2.chengguodj.com/api/v1/drama-events | 200 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/_nuxt/20261219_035514/builds/meta/20261219_035514.json | 200 | object（3 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/bootstrap | 200 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/aw-fo/api/config | 200 | object（6 个字段） |
| 用途待确认的候选接口 | GET | https://chengguodj.com/aw-fo/recover-4.html | 200 | xml/html（13 个字段） |
| 用途待确认的候选接口 | POST | https://api2.chengguodj.com/api/v1/visitors/session | 201 | object（4 个字段） |
| 用途待确认的候选接口 | GET | https://mts.hhjd.mobi/videos5/a4d3527fa2d58fa1f47d2d6b4e04379e/crypt.key?auth_key=%2A%2A%2AREDACTED%2A%2A%2A | 200 | 未获取 |

角色覆盖：剧集列表接口 3 条；详情接口 8 条；用途待确认的候选接口 6 条
未获取的接口类型：播放地址接口、搜索接口、分类列表接口、首页列表接口（原因：本次浏览未产生相应请求）

## 三、短剧与剧集资料（详见 drama.json）
- 名称：橙果短剧 - 免费短剧在线看|原创魔改|AI漫剧|真人短剧
- 简介：橙果短剧(chengguodj.com)专注免费短剧在线观看，实时更新原创短剧、魔改短剧、AI漫剧、真人短剧、AI短剧等高清资源，每日新剧连载，热播榜与编辑精选一站追剧，最懂你的成人短剧平台。
- 封面：https://chengguodj.com/images/social-default.png
- 剧集列表：已获取（5 集）来源：页面链接中的集数编号模式（URL 参数或链接文字）
- 封面图片清单：5 张

## 四、播放信息（详见 playback.json）
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/a4d3527fa2d58fa1f47d2d6b4e04379e/a4d3527fa2d58fa1f47d2d6b4e04379e.m3u8?auth_key=%2A%2A%2AREDACTED%2A%2A%2A&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- [HLS-M3U8] https://hls.wobiuy.cn/videos5/2c4c679fabc37d9ed43fd435119fd364/2c4c679fabc37d9ed43fd435119fd364.m3u8?auth_key=%2A%2A%2AREDACTED%2A%2A%2A&v=3&time=0&via=51duanju 状态 200；播放清单：已获取
- 必要 Referer / User-Agent 见 playback.json 各条记录；凭据已脱敏。
- 重复媒体分片已折叠：2 组，共 10 个分片仅保留计数与样例，不下载内容。

## 五、技术信息（详见 technical.json）
- 必要请求头：5 项（referer, accept-language, user-agent, content-type, accept）
- 关键 JS 文件：1 个（仅保留与接口调用/播放器相关者）
- 接口间数据关联线索：0 条（基于字段与参数名一致的推断，需确认）
- 接口调用关系：按页面归组记录于 technical.json 的「接口调用关系」。

## 六、采集结果与筛选去重统计
采集结果概览：关键接口 17 条，报告大小 72.8 KB。
筛选与去重结果：
- 原始去重请求 406 条；精简后关键接口 17 条
- 无关静态资源/文档：315 条
- 广告/统计/埋点/心跳：56 条
- 同角色超量折叠：16 条
- 用途不明候选仅保留：6 条
- 非接口请求：1 条
- 用途不明候选丢弃：1 条
- 报告大小：72.8 KB（目标 ≤ 2 MB）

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
