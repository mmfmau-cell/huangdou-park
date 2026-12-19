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


### 黄果短剧最新验证

插件 `0.4.1` 已通过 GitHub Actions #37 的 Hentai-Park v0.17.0 运行时测试：原创列表分页、搜索、详情、公开 HLS 清单（200）、16 字节密钥和 TS 分段 Range（206）均通过。封面源可取回，但官网图片需 XOR 解码，而当前 Hentai-Park 插件协议只支持 AES-CBC 图片解密，因此暂时不显示封面。Android 实机完整播放仍未验收，插件尚未发布到 `index.json`。
