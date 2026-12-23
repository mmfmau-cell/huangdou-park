/* 淫涩仓库 AI短剧适配：作品按剧名合并，支持分集原生播放与下载。 */
(function () {
  const BASE = 'https://ope.ysck6.casa/cn/home/web';

  function playUrl(id, sid = 1, nid = 1) {
    return BASE + '/index.php/vod/play/id/' + id + '/sid/' + sid + '/nid/' + nid + '.html';
  }

  Park.register({
    key: 'ysck_ai_drama',
    name: '淫涩仓库 AI短剧',
    version: '0.1.1',
    minAppVersion: '0.15.6',
    type: 'video',
    category: 'aiDrama',
    language: 'zh',
    color: '#C62828',
    homepage: BASE + '/',
    description: '淫涩仓库 AI短剧分类，支持竖屏封面、同剧合并、分集播放与下载。',
    domains: ['ope.ysck6.casa', 'agr.ysck6.casa', 'rny.ysck8.pics'],
    network: {mode: 'native', origin: BASE, vpnHint: true},
    media: {mode: 'native', scope: 'session', origin: BASE},
    imageHeaders: {Referer: BASE + '/'},
    defaultFeed: 'type36',
    feeds: [{key: 'type36', label: 'AI短剧'}],
    linkPatterns: [
      '(?:ope\\\\.ysck6\\\\.casa|rny\\\\.ysck8\\\\.pics|agr\\\\.ysck6\\\\.casa)/cn/home/web/index\\\\.php/vod/(?:play|detail)/id/(\\\\d+)'
    ],
    idPattern: '^(?:\\\\d+|g:[\\\\d,]+)$',

    idValue(value) {
      const v = String(value == null ? '' : value).trim();
      const group = /^g:([\\d,]+)$/.exec(v);
      if (group) return group[1];
      const m = /\\/vod\\/(?:play|detail)\\/id\\/(\\d+)/.exec(v) || /^(\\d+)$/.exec(v);
      if (!m) throw Park.error('NOT_FOUND', '影片编号无效');
      return m[1];
    },

    siteUrl(value) { return Park.url.site(this, value); },

    coverUrl(value) {
      const raw = String(value || '').trim();
      if (!raw || /^data:/i.test(raw)) return '';
      try {
        const u = new URL(raw, BASE + '/');
        if (!/^https?:$/.test(u.protocol)) return '';
        return Park.url.parse(u.href, BASE, [u.hostname])?.href || '';
      } catch (_) { return ''; }
    },

    async page(url) {
      if (!this.siteUrl(url)) throw Park.error('CONFIG', '页面地址无效');
      const res = await this.http.get(url, {headers: {Referer: BASE + '/'}});
      if (!res.ok) {
        if (res.status === 404) throw Park.error('NOT_FOUND', '内容不存在');
        throw Park.error('HTTP', '站点返回 HTTP {status}', {params: {status: res.status}, status: res.status});
      }
      return {html: res.body, doc: Park.html.parse(res.body)};
    },

    normalizeTitle(value) {
      return String(value || '').replace(/\\s+/g, ' ').trim()
        .replace(/[\\s_-]*(?:第\\s*\\d+\\s*[集话期]|EP\\s*\\d+|Episode\\s*\\d+).*$/i, '')
        .replace(/[（(【\\[]?\\s*(?:上|下)集[）)】\\]]?$/, '')
        .replace(/\\s+/g, ' ').trim();
    },

    cards(doc) {
      const groups = new Map();
      for (const card of doc.querySelectorAll('.video-card')) {
        const a = card.querySelector('.video-title a') || card.querySelector('a[href*="/vod/play/id/"]');
        const href = a ? a.getAttribute('href') || '' : '';
        const m = /\\/vod\\/play\\/id\\/(\\d+)\\/sid\\/(\\d+)\\/nid\\/(\\d+)/.exec(href);
        if (!m) continue;
        const img = card.querySelector('img');
        const cover = this.coverUrl((img && (img.getAttribute('data-original') || img.getAttribute('data-src') || img.getAttribute('src'))) || '');
        const rawTitle = (Park.html.text(a) || '').replace(/\\s+/g, ' ').trim();
        const title = this.normalizeTitle(rawTitle);
        if (!title) continue;
        const key = title.toLocaleLowerCase().replace(/[\\s·•：:，,。.!！?？_-]/g, '');
        if (!groups.has(key)) groups.set(key, {title, ids: [], cover});
        const group = groups.get(key);
        if (!group.ids.includes(m[1])) group.ids.push(m[1]);
        if (!group.cover && cover) group.cover = cover;
      }
      return [...groups.values()].filter(g => g.ids.length && g.cover).map(g => ({
        id: g.ids.length > 1 ? 'g:' + g.ids.join(',') : g.ids[0],
        title: g.title,
        cover: g.cover,
        coverAspect: 9 / 16,
        url: playUrl(g.ids[0]),
        language: 'zh'
      }));
    },

    feedUrl(key, page) {
      const m = /^type(\\d+)$/.exec(String(key || ''));
      if (m && m[1] === '36') return BASE + '/index.php/vod/type/id/36/page/' + page + '.html';
      throw Park.error('CONFIG', '未知列表');
    },

    async feed(key, req) {
      const page = Math.max(1, Math.floor(Number(req && req.page) || 1));
      const {doc} = await this.page(this.feedUrl(key, page));
      const items = this.cards(doc);
      return {items, page, hasNext: items.length > 0};
    },

    async search(req) {
      const keyword = String((req && req.keyword) || '').trim();
      const page = Math.max(1, Math.floor(Number((req && req.page) || 1)));
      if (!keyword) return {items: [], page, hasNext: false};
      const url = BASE + '/index.php/vod/search/page/' + page + '/wd/' + encodeURIComponent(keyword) + '.html';
      const {doc} = await this.page(url);
      const items = this.cards(doc);
      return {items, page, hasNext: items.length > 0};
    },

    playerData(html) {
      const m = /var\\s+player_data\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*<\\/script>/.exec(html) ||
        /var\\s+player_data\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*;/.exec(html);
      if (!m) return null;
      try { return JSON.parse(m[1]); } catch (_) { return null; }
    },

    async detail(value) {
      const ids = this.idValue(value).split(',').filter(Boolean);
      const id = ids[0];
      const url = playUrl(id);
      const {html, doc} = await this.page(url);
      const title = this.normalizeTitle(
        (Park.html.text(doc.querySelector('.single-video-title h2 a, .single-video-title h2')) || '') ||
        (doc.title || '').replace(/\\s*-\\s*淫涩仓库\\s*$/, '')
      );
      if (!title) throw Park.error('NOT_FOUND', '影片不存在');
      const pd = this.playerData(html);
      const imgEl = doc.querySelector('.single-video-author img');
      const cover = this.coverUrl(
        (imgEl && (imgEl.getAttribute('data-original') || imgEl.getAttribute('src'))) || (pd && pd.pic) || ''
      );
      const descEl = doc.querySelector('meta[name="description"]');
      const desc = (descEl ? String(descEl.getAttribute('content') || '') : '')
        .replace(/\\s*-\\s*高清视频在线观看\\s*-\\s*淫涩仓库\\s*$/, '').trim();
      const chapters = [];
      const seen = new Set();
      for (const a of doc.querySelectorAll('a[href*="/vod/play/id/"]')) {
        const href = a.getAttribute('href') || '';
        const m = /\\/vod\\/play\\/id\\/(\\d+)\\/sid\\/(\\d+)\\/nid\\/(\\d+)/.exec(href);
        if (!m) continue;
        const chapterId = m[1] + '.' + m[2] + '.' + m[3];
        if (seen.has(chapterId)) continue;
        seen.add(chapterId);
        chapters.push({id: chapterId, title: (Park.html.text(a) || ('第 ' + m[3] + ' 集')).replace(/\\s+/g, ' ').trim()});
      }
      for (const otherId of ids) {
        const chapterId = otherId + '.1.1';
        if (!seen.has(chapterId)) {
          seen.add(chapterId);
          chapters.push({id: chapterId, title: '第 ' + (chapters.length + 1) + ' 集'});
        }
      }
      return {
        id: ids.length > 1 ? 'g:' + ids.join(',') : id,
        title, cover, coverAspect: 9 / 16, url,
        description: desc && desc !== title ? desc : undefined,
        language: 'zh',
        chapters: chapters.length ? chapters : null
      };
    },

    async videos(value, episodeId = '_') {
      const ids = this.idValue(value).split(',').filter(Boolean);
      let id = ids[0], sid = 1, nid = 1;
      if (episodeId && episodeId !== '_') {
        const m = /^(\\d+)\\.(\\d+)\\.(\\d+)$/.exec(String(episodeId));
        if (m) { id = m[1]; sid = Number(m[2]); nid = Number(m[3]); }
        else if (/^\\d+$/.test(String(episodeId))) id = String(episodeId);
      }
      const url = playUrl(id, sid, nid);
      const {html} = await this.page(url);
      const pd = this.playerData(html);
      if (!pd || !pd.url) throw Park.error('PARSE', '没有解析到播放地址');
      const media = String(pd.url).trim();
      if (!/^https?:\\/\\//i.test(media)) throw Park.error('PARSE', '播放地址无效');
      return [{
        url: media,
        quality: '高清',
        format: /\\.m3u8(\\?|$)/i.test(media) ? 'hls' : (/\\.mp4(\\?|$)/i.test(media) ? 'mp4' : 'hls'),
        headers: {Referer: url},
        preferred: true
      }];
    }
  });
})();
