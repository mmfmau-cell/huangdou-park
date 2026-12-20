# 独立站点适配清单

本项目采用**一站一插件**：每个站点独立实现和验收，不因接口看起来相似就默认共用代码。可在确认协议相同后抽取公共工具，但每个站点仍保留独立入口、版本和测试记录。

## 验收标准

每个站点完成后，逐项记录以下结果：

- [ ] 插件可被 Hentai-Park v0.17.0 加载，manifest 与权限声明有效
- [ ] 首页/分类列表、分页和分类筛选
- [ ] 搜索及分页（源站支持时）
- [ ] 详情、封面、简介和标签
- [ ] 分集/章节列表
- [ ] 播放地址解析，区分 HLS/MP4，并保留必要请求头
- [ ] 失败场景、域名变化和空数据处理
- [ ] 真实站点流程测试；未能实测的项目明确标记，不以静态检查代替
- [ ] 写入索引并核对 SHA-256

## 41 个站点

| 状态 | Key | 站点 | 原始类型 | 当前阶段 |
|---|---|---|---|---|
| [~] | `bf_hg` | 🔞 黄果短剧 | tvbox-api | 运行时、列表/分页、搜索、详情、公开单集 HLS 清单通过；封面与 Android 实机待验 |
| [ ] | `bf_avdb` | 🔞 AVDB（FongMi专用） | javascript | 待检查 |
| [ ] | `bf_getav` | 🔞 GetAV（免代理） | javascript | 待检查 |
| [ ] | `adapter_missav_media` | 🔞 MissAV官方 | tvbox-api | 待检查 |
| [ ] | `bf_hsc` | 🔞 黄色仓库 | tvbox-api | 待检查 |
| [ ] | `py_hanime1` | Hanime1（免翻） | python | 待检查 |
| [ ] | `py_hanxiucao` | 含羞草（免改地址） | python | 待检查 |
| [ ] | `py_anwangtiantang` | 暗网天堂 | python | 待检查 |
| [ ] | `py_lulidao18` | 萝莉岛18 | python | 待检查 |
| [ ] | `bf_av123` | 🔞 123AV | javascript | 待检查 |
| [ ] | `bf_kanav` | 🔞 KanAV | javascript | 待检查 |
| [ ] | `py_mitaozb` | 蜜桃ZB | python | 待检查 |
| [ ] | `bf_hdou` | 🔞 黄桃短剧 | tvbox-api | 待检查 |
| [ ] | `bf_dj91` | 🔞 91短剧 | tvbox-api | 待检查 |
| [~] | `bf_yg` | 🔞 野果短剧（FongMi专用） | javascript | 0.1.0 插件集成通过；封面与 Android 实机待验 |
| [ ] | `bf_e18` | 🔞 18J | tvbox-api | 待检查 |
| [ ] | `bf_bh` | 🔞 笔盒 | tvbox-api | 待检查 |
| [ ] | `bf_uu` | 🔞 uu视频 | tvbox-api | 待检查 |
| [ ] | `bf_b5x` | 🔞 5x5x影院 | tvbox-api | 待检查 |
| [ ] | `bf_xanimu` | 🔞 Xanimu卡通 | tvbox-api | 待检查 |
| [ ] | `bf_cartoon18` | 🔞 成人卡通 | tvbox-api | 待检查 |
| [ ] | `bf_qimao` | 🔞 七猫短剧 | tvbox-api | 待检查 |
| [ ] | `bf_cdj` | 🔞 超短剧 | tvbox-api | 待检查 |
| [ ] | `bf_h51` | 🔥 51黑料 | tvbox-api | 待检查 |
| [ ] | `bf_xqy` | 🔞 兴趣院 | tvbox-api | 待检查 |
| [ ] | `bf_ll` | 🔞 爱了爱了 | tvbox-api | 待检查 |
| [ ] | `r18_00` | 豆豆资源 | tvbox-api | 待检查 |
| [ ] | `r18_01` | 乐播资源 | tvbox-api | 待检查 |
| [ ] | `r18_02` | 奶子资源 | tvbox-api | 待检查 |
| [ ] | `r18_04` | 爱坤资源 | tvbox-api | 待检查 |
| [ ] | `r18_05` | 番号资源 | xml-api | 待检查 |
| [ ] | `r18_06` | 成人站 | xml-api | 待检查 |
| [ ] | `r18_07` | 滴滴资源 | tvbox-api | 待检查 |
| [ ] | `r18_08` | 黑料API | tvbox-api | 待检查 |
| [ ] | `r18_09` | 火速资源 | tvbox-api | 待检查 |
| [ ] | `bf_avxq` | 🔞 AV星球 | tvbox-api | 待检查 |
| [ ] | `bf_ixxx` | 🔞 Ixxx | tvbox-api | 待检查 |
| [ ] | `bf_mq` | 🔞 秘圈 | tvbox-api | 待检查 |
| [ ] | `bf_nc` | 🔞 嫩草（FongMi专用） | javascript | 待检查 |
| [ ] | `bf_mb` | 🔞 秒播 | tvbox-api | 待检查 |
| [ ] | `adapter_missav` | 🔞 MissAV | tvbox-api | 待检查 |

## 实施约定

1. 每个已迁移站点放在 `sources/<key>.js`，独立维护。
2. 未完成测试的插件不加入正式安装索引。
3. 需要 Cookie/Token 的站点通过插件设置让用户自行填写，不提交个人凭据。
4. 原始 TVBox API、JS、Python、XML 入口分别分析；不假定它们属于同一协议。
5. 每次提交更新本清单，记录代码、测试和已知限制。


## 首个站点安全复核（2026-12-19）

**黄果短剧：安全暂停，未发布。**

- 已创建独立适配器草稿：`sources/huangguo-duanju.js`；仅通过 JavaScript 语法检查。
- 尚未对原站进行实时请求验证；首页、搜索、详情、封面解密及播放均未验收。
- 原始 TVBox 爬虫使用的 `huangguo6.com`、`huangguoai.ai`、`hgdhy1.com` 等域名尚未获得可信官方归属证明。
- 公开的黄果官方域名声明称主站为 `huangguo.com`，并将 `huangguo6.com` 等相似域名列为非官方域名。故当前适配器不加入安装索引，不执行对这些域名的自动探测。
- 恢复开发的前提：取得用户确认的目标站点准确网址，并能从可信官方渠道确认域名归属；随后重新检查 API、隐私/安全风险及播放链路。
- 在安全复核通过前，状态保持 **BLOCKED / NOT PUBLISHED**，不计算或发布安装索引 SHA-256。


## 黄果短剧目标站点更正（2026-12-19）

用户已确认采用官方声明指向的站点：`https://huangguo.com`。

- 已将 `sources/huangguo-duanju.js` 从旧 TVBox 域名/API 草稿改为官方主站适配草稿，提交 `4490150`。
- 适配器只允许请求 `huangguo.com`，不再探测 `huangguo6.com`、`huangguoai.ai` 等旧/相似域名。
- 已依据官方首页与原创页公开结构确认栏目路径：`/`、`/original`、`/original?mode=hot`、`/original?mode=random`；作品详情链接格式为 `/videos/{slug}`。
- 当前代码实现首页/原创列表抓取、原创排序入口、尝试从官网表单识别搜索参数、详情元数据和公开 HTML 中直接暴露的视频源提取。
- 官方详情页说明只有标注为“官网可观看”的剧集可在官网播放，带锁集数需前往 App。插件不绕过锁定，不伪造播放地址。
- 已通过 JavaScript 语法检查并回读 GitHub 核验。
- **尚未完成**：Hentai-Park 运行时加载测试、官网真实搜索结果验证、分页验证、详情 DOM 结构验证、播放器动态资源解析及 Android 实机播放。
- 当前仍为 **DRAFT / NOT PUBLISHED**，不加入 `index.json`；只有上述关键链路通过实际测试后才发布。


## 黄果短剧运行时验证准备（2026-12-19）

- 已核对 Hentai-Park v0.17.0 tag 的 docs/SOURCE_API.md、assets/runtime/park_runtime.js 与 tools/source-runner/host.mjs。确认官方运行器可在 Node 中加载同一套插件运行时；http.request() 返回对象支持 text()，HTML 解析基于标准 DOMParser。
- 官方站当前页面进一步确认：搜索入口为 /search；原创页第 2 页为 /original?page=2；分页页码可用链接 URL 判断；官网明确说明带锁集数不能在网页播放。
- 插件升级到 0.3.0（提交 8e931c5）：搜索改为从 /search 解析表单；分页改为识别真实页码链接；封面允许通过 Hentai-Park 公共 HTTPS URL 校验的外部 CDN；锁定集从章节列表排除；多集播放器切换方式未验证时拒绝返回可能错误的播放地址。
- 已增加官方 v0.17.0 Node source-runner 冒烟测试工作流 .github/workflows/huangguo-smoke.yml 和测试脚本 tests/smoke-huangguo.mjs（提交分别为 0078fc0、d0fbc4b）。工作流将拉取 Hentai-Park v0.17.0 运行时并请求官网首页列表、分页、封面、详情、搜索及播放。
- 当前测试状态：未取得 GitHub Actions 运行结果；因此不能声称运行时加载或站点流程已通过。当前容器无法直接访问 GitHub 克隆仓库，需以工作流实际日志为准。
- 尚未验证：官网搜索表单字段、真实详情 DOM、封面 CDN 实际响应、公开集数与播放器对应关系、Android 实机播放。
- 仍为 DRAFT / NOT PUBLISHED，不写入 index.json，不计算发布用 SHA-256。


## 黄果短剧真实运行测试结果更新（2026-12-19）

- GitHub Actions run #4（提交 40e0e21）使用 Hentai-Park v0.17.0 官方 source-runner 执行成功：插件运行时加载通过；原创最新第 1 页返回 24 条，第 2 页返回 24 条，两页 hasNext 均为 true；首个作品详情请求成功并取得标题。
- 第一次运行发现 HTTP 响应对象没有 response.text() 方法，已按 v0.17.0 运行时实现改为读取 response.body，修复提交 40e0e21。
- 后续 DOM 检查发现原章节解析器把相关作品标题中的“全N集/EP数字”误识别为章节；已在 0.3.2（提交 350744c）改为只接受明确的 data-episode / data-episode-id 元数据，避免伪造章节。
- run #6 的官网 DOM 检查确认：/search 返回 HTTP 200，但搜索表单输入框没有 name，现有通用表单解析无法识别查询字段；详情页初始 HTML 没有 video/source 元素，播放器媒体地址由页面脚本动态加载。封面候选也尚未从当前卡片 DOM 中提取出来。
- 目前列表与分页的真实流程已通过；详情页可取标题，但章节数据已收紧，需继续确认官方选集 DOM/数据结构。搜索、封面和播放仍未通过，未进行绕过锁集或猜测播放地址的操作。
- run #8（提交 7a4d0cc）正在排队，计划进一步检查官方搜索/详情公开 JS chunk；待其结果后继续修正。
- 状态保持 **DRAFT / NOT PUBLISHED**，尚未加入 index.json，也未生成发布 SHA-256。


## 黄果短剧公开前端结构检查（2026-12-19）

- GitHub Actions run #8（提交 7a4d0cc）确认 0.3.2 的详情解析器不再把相关作品标题误判为剧集；该作品返回 0 个章节，而不是先前误报的 4 个。
- 官网 /search 页面返回 HTTP 200，存在两个搜索表单，但 input[type=search] 均没有 name、表单 action 为空；需从官方公开 JS 进一步确认搜索提交逻辑，不能自行猜 keyword/q 参数。
- 详情页初始 HTML 的 video/source 节点数为 0；页面脚本包含 Next.js 的作品详情 page chunk。播放仍未验证。
- run #8 的脚本扫描诊断本身有正则书写错误（ig is not defined），已在测试脚本提交 7ca4eab 修正，并将图片诊断改为专门检查作品链接内的图片，而不是只检查页头 logo。
- 目前可确认：运行时加载、原创列表第一页/第二页、详情标题读取通过；章节、搜索、封面和播放尚未验收。run #9 正在排队，继续检查公开 JS 和卡片图片 DOM。


## 黄果短剧搜索流程进展（2026-12-19）

- 已从官网公开 Next.js 搜索组件确认精确路由参数：/search?keyword=关键词&categoryId=可选分类&page=页码。不是输入框的 HTML name，而是前端提交时构造 URLSearchParams。
- 插件升级至 0.3.3（提交 68ff59e），搜索改为使用官网确认的 keyword/page 参数；GitHub Actions run #12 真实请求搜索“全1集赛博朋”，返回 8 条结果，搜索流程通过。
- 公开 JS 同时显示官网搜索 API 路由 /api/app/officialWebsite/search；播放器代码包含 HLS 地址构造路径，但目前没有确认当前作品的公开 videoId/token/选集状态，不调用猜测的媒体接口。
- run #13 仅因测试诊断脚本的 CDN URL 正则写错而失败，并非插件运行时失败；诊断代码已修正（提交 0507233），run #14 重新验证封面候选。
- 当前确认通过：运行时加载、原创列表分页、详情标题、搜索。仍未通过：封面图片、真实公开章节列表、媒体播放；因此不发布索引。


## 黄果短剧 HLS 实际链路验证（2026-12-19）

- 插件升级到 0.4.0（提交 95dbf93）：从 Next.js Flight/RSC 页面数据解析 initialVideo，使用官网明确提供的 episodes、chapterId、freeEpisodeCount、firstChapterId 与内部 video id；单集使用 singleChapterId，多集仅暴露官网公开 episodes 数组中的章节。
- 根据官网公开播放器 JS 的 URL 构造规则，使用 /officialWebsite/video/{video.id}/m3u8/{episode.url} 生成 HLS 清单地址。没有使用需要登录 token 的 /api/app/vid/h5/m3u8 通用路径。
- GitHub Actions run #28（提交 890ccde）通过：Hentai-Park v0.17.0 运行时加载；原创列表第 1/2 页各 24 条；搜索返回 8 条；详情解析出单集 singleChapterId；插件 videos() 返回的 HLS URL 请求 HTTP 200，响应以 #EXTM3U 开头。
- 独立链路检查也确认 HLS 密钥端点返回 HTTP 200、16 字节 AES-128 key；清单引用的分片位于官方播放器返回的动态 CDN 地址。未请求或构造任何锁定集的媒体地址。
- 封面路径仍未解决：官网数据给出相对 cover 路径，但尝试直接拼接当前 CloudFront base 返回 404；站点配置 API 的 data 字段经过加密，仍需查明官方 IMAGE sourceList 的解析方式。
- 尚未完成：Android 原生播放器实机播放、分片下载验证、封面 CDN 解析。状态继续为 **DRAFT / NOT PUBLISHED**，不写入 index.json。


## 黄果短剧封面与媒体分段验证补充（2026-12-19）

- 插件当前版本：`0.4.1`；代码提交 `5757006`。冒烟测试脚本提交 `06bbf0e`，GitHub Actions run #37 成功。
- HLS 链路进一步确认：播放清单 HTTP 200；清单密钥端点返回 16 字节；清单中的第一个 TS 分段支持 Range 请求并返回 HTTP 206（`video/mp2t`）。这证明媒体清单、密钥和分段 URL 均可访问，但不是 Android 原生播放器完整解码/连续播放测试。
- 封面来源已确认：官方配置的 IMAGE source 指向 `https://zzzznnn.lkkwip.cn`。封面请求 HTTP 200，返回约 381 KB 的 `application/octet-stream`；按官网前端公开逻辑进行 XOR 解码后，文件签名为 JPEG（`FFD8FFE0...JFIF`）。
- Hentai-Park v0.17.0 插件协议仅提供 AES-CBC `imageDecrypt`，不支持黄果官网的 XOR 图片解码。因此插件暂时留空 cover，避免显示损坏图片；需要框架新增可配置 XOR 图片解码能力或上游官方改为明文图片，才能恢复封面。
- 最新自动测试：运行时加载、原创列表两页、搜索、详情、公开单集 HLS URL、清单 HTTP 200、密钥 16 字节、TS 分段 Range 206 均通过。封面显示仍未实现；Android 实机完整播放仍未验证。
- 状态继续为 **DRAFT / NOT PUBLISHED**；不加入 `index.json`，直到 Android 实机播放验收完成。


## 野果短剧插件开发进度（2026-12-19）

- 已新增独立插件 `sources/yeguo-duanju.js`，版本 `0.1.0`，key 为 `yeguo_duanju`。按原始 FongMi 爬虫确认的公开 API 实现 AES-128-CBC 响应解密、官方发布页线路发现、线路健康探测与 Hentai-Park 动态域名解析器。
- 已实现栏目：野果原创、探索分类、排行榜、催更榜；并实现搜索、作品详情、剧集列表与单集播放地址解析。
- Hentai-Park v0.17.0 官方 source-runner 集成测试通过（GitHub Actions run # 见 `yeguo-plugin-test`）：manifest 加载；原创第 1/2 页各 20 条；探索、排行榜、催更榜各 20 条；搜索 20 条；详情 10 集；HLS 播放地址解析；媒体端点 HTTP 200。
- 当前限制：封面暂时留空，需进一步确认原站图片 AES-CBC 解密所用 key/iv 与图片主机；HLS 端点可访问不等于 Android 原生播放器实机连续播放已验收。
- 当前状态为 **DRAFT / NOT PUBLISHED**，不加入 `index.json`，不计算发布 SHA-256。完成封面和 Android 播放验收后再发布安装索引。


## 野果短剧 0.1.3（2026-12-19）

- 根因：Hentai-Park v0.17.0 协议规定 HLS 使用 `media.mode: 'browser'`；旧版误设为 `native`，触发 Android 播放页“站点没有声明有效的媒体权限”。
- 已发布 0.1.3：`media: { mode: 'browser', origin: 'https://ygdj35.com' }`。
- Actions #50504847876 全部通过：manifest 媒体权限、Raw 下载与索引 SHA-256、列表封面 URL、原创分页、分类、排行、搜索、详情、HLS 解析及媒体端点 HTTP 200。
- Android 实机连续播放仍待用户复测。封面 URL 已成功提取，实际图片解码和界面显示尚未完成验收。


### 野果短剧 0.1.7 封面修复（2026-12-20）

- 原始列表封面 URL 虽 HTTP 200，但响应体不是有效图片数据；直接声明 AES-CBC 图片解密也无法解码。
- 对照原始 TVBox 适配器发现其通过 `tvboxsaber.dpdns.org/ygpic` 图片代理取得解码后的图片。
- 0.1.7 通过该代理生成封面 URL，并声明 `imageNetwork`。CI 实测返回有效 PNG 签名，列表与播放接口测试通过。
- 尚需 Android 实机确认缩略图显示。


### 野果短剧 0.1.8 封面比例（2026-12-20）

- 列表与搜索作品条目返回 `coverAspect: 9/16`，适配手机竖屏短剧海报。
- 修改仅作用于野果短剧源，尚需 Android 实机确认实际裁切与卡片高度。


## 橙果短剧移植进度（2026-12-20）

- 已从 `lionlee0724/hghub-plugin/plugins/chengguo.source.js` 提取橙果业务协议：AES-CBC 请求/响应加解密、SHA256+MD5 签名、首页、五个频道、搜索、详情和播放地址。
- 已新增初版 Hentai-Park 适配器：`sources/chengguo-duanju.js`（0.1.0），入口改为 `Park.register`，最低版本设为 0.15.6。
- 已新增冒烟测试 `tests/smoke-chengguo-plugin.mjs` 和手动/推送工作流 `.github/workflows/chengguo-plugin-test.yml`。
- 已配置图片 AES-CBC 解密参数，并将封面比例设为 9:16；HLS 使用 session 媒体权限。
- **当前状态：DRAFT / NOT PUBLISHED。** 代码尚未通过 Hentai-Park 官方 source-runner 的真实站点测试；未写入 `index.json`，未计算发布 SHA-256。必须先验证 AES 签名请求、列表、搜索、详情、封面实际解码和播放地址，再决定是否发布。
