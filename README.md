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
