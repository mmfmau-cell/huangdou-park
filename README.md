# Huangdou Park source migration

This repository tracks the migration of the 41 site entries declared by
`r18.json` in `saber1008611/tvbox_config` at commit
`fd86cc0e95cd1be50d232176d051c47227206aac`.

## Current milestone

- [x] Inventory all 41 configured sites.
- [x] Classify source entries by their declared API/script format.
- [~] Implement Hentai-Park v0.17.0 adapters (野果短剧 0.1.0 draft implemented).
- [~] Validate each site's feed, search, detail and playback flows (野果 short-flow integration passed; covers and Android playback pending).
- [ ] Publish an installable plugin index.

The inventory is in `source-catalog.json`. It is a migration worklist,
**not an installable Hentai-Park plugin index**. A site is not considered
ported or working until its adapter is implemented and tested.

## Adapter strategy

- `tvbox-api`: inspect the backend response contract and map feed/search/detail/playback.
- `xml-api`: implement and validate the XML VOD response parser.
- `javascript`: inspect each original crawler and port its site-specific logic.
- `python`: rewrite the crawler in JavaScript; Python source cannot run as a
  Hentai-Park JavaScript plugin without a compatible runtime.

Some entries may require site-specific cookies or tokens. Those will be exposed
as user configuration rather than embedding private credentials.


## 当前进度（2026-12-19）

黄果短剧官方站插件已推进到 0.4.0。使用 Hentai-Park v0.17.0 官方 Node source-runner 验证了插件加载、原创列表分页、搜索、详情和公开单集 HLS 清单请求。Android 原生播放器实机播放和封面 CDN 解析仍未完成，因此插件暂不加入正式 index.json；请勿将当前 sources 文件视为已发布的稳定安装版本。


### 黄果短剧最新验证

插件 `0.4.1` 已通过 GitHub Actions #37 的 Hentai-Park v0.17.0 运行时测试：原创列表分页、搜索、详情、公开 HLS 清单（200）、16 字节密钥和 TS 分段 Range（206）均通过。封面源可取回，但官网图片需 XOR 解码，而当前 Hentai-Park 插件协议只支持 AES-CBC 图片解密，因此暂时不显示封面。Android 实机完整播放仍未验收，插件尚未发布到 `index.json`。


### 野果短剧首版进度（2026-12-19）

已新增独立适配器 `sources/yeguo-duanju.js`（0.1.0），并使用 Hentai-Park v0.17.0 官方 Node source-runner 做真实接口集成测试。GitHub Actions run #（见 yeguo-plugin-test）通过：manifest 加载、原创列表第 1/2 页、探索分类、排行榜、催更榜、搜索、详情 10 集、HLS 播放地址解析和媒体端点 HTTP 200 均通过。插件自动读取官方线路发布页并验证动态线路，再创建域名解析器。

当前限制：列表/详情封面暂留空，原始图片需要进一步确认 AES-CBC 图片解密参数和图片域权限；测试只证明播放 URL 可访问，不代表 Android 原生播放器已完成实机连续播放。野果插件尚未加入 `index.json`，不作为正式安装版本发布。


### 野果短剧 0.1.3 播放权限修复（2026-12-19）

用户实机反馈仍出现“站点没有声明有效的媒体权限”。对照 Hentai-Park v0.17.0 `SOURCE_API.md` 后确认：HLS 应使用 `media.mode: 'browser'`，此前误用 `native`。已发布 0.1.3，将媒体模式改为 browser，保留 `origin: https://ygdj35.com`。Actions #50504847876 通过：媒体权限 manifest 检查、Raw 下载 SHA-256 与索引一致、列表封面 URL 提取、分页/搜索/详情/播放解析及媒体端点 HTTP 200。注意：CI 不等于 Android 实机播放验收；封面 URL 已提取，但实际图片解码显示仍待实机确认。


### 野果短剧封面修复 0.1.7（2026-12-20）

- 实机反馈：播放与下载正常，但列表缩略图无封面。
- 排查发现原站封面 URL 返回 HTTP 200，但响应体并非有效 PNG/JPEG；原 TVBox 适配器使用 `https://tvboxsaber.dpdns.org/ygpic?u=` 对原始封面地址做解码代理。
- 0.1.7 将封面 URL 改为该代理，声明独立 `imageNetwork` 权限；CI 实测代理返回 HTTP 200、560763 bytes，PNG 签名 `89504e470d0a1a0a0000000d` 有效。
- Hentai-Park v0.17.0 runner：列表、封面字节解码、分页、分类、排行、搜索、详情、HLS 播放端点均通过。Android 列表封面显示仍待用户复测。


### 野果短剧 0.1.8 缩略图比例（2026-12-20）

- 列表与搜索作品项统一增加 `coverAspect: 9/16`，使用手机竖屏海报比例。
- 仅影响野果短剧，不改变其他站点的缩略图布局。
- 插件版本 0.1.8，Android 界面显示效果待用户实机复测。
