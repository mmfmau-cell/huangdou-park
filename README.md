# Huangdou Park source migration

This repository tracks the migration of the 41 site entries declared by
`r18.json` in `saber1008611/tvbox_config` at commit
`fd86cc0e95cd1be50d232176d051c47227206aac`.

## Current milestone

- [x] Inventory all 41 configured sites.
- [x] Classify source entries by their declared API/script format.
- [ ] Implement Hentai-Park v0.17.0 adapters.
- [ ] Validate each site's feed, search, detail and playback flows.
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
