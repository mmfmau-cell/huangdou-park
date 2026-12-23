/*
 * 2048AI（2048ai.vip）：麻豆传媒 AI 视频、国产自拍、黑料吃瓜与成人短剧站。
 *
 * 数据走官方 JSON API（https://mdaiapi.2346dv1m.work/api/v1）：
 *   - 最新 / 热门视频：GET /videos?page=N&size=20&sortBy=latest|views[&categoryId=...]
 *   - 视频分类：GET /categories?type=video
 *   - 吃瓜帖子：GET /posts?page=N&size=20&sort=latest|hot|recommend（默认包含 8700+ 图文/吃瓜视频）
 *   - 关键词搜索：GET /search?productId=1&q=<关键词>&page=N&size=20&contentType=all|video|drama
 *   - 封面与配图解密：原图经 XOR-2020-zq3-888 处理，统一通过 /image/proxy?path=<relPath>&size=original 输出标准图片
 *   - 视频流播放：通过 /m3u8/proxy?path=<relPath> 获取带签名分片的 HLS 清单
 * 作品语言：中文；内容归属：中国内容。
 */
(function () {
'use strict';

const SITE = 'https://2048ai.vip';
const API = 'https://mdaiapi.2346dv1m.work/api/v1';
const MEDIA_ORIGIN = 'https://madou.ymkizv84.work';
const PAGE_SIZE = 20;
const catCache = { at: 0, values: [] };
const dramaCoverCache = new Map();
const DRAMA_COVER_TTL = 10 * 60 * 1000;
const DRAMA_COVER_CACHE_LIMIT = 300;

const pageOf = value => Math.max(1, Math.floor(Number(value) || 1));

function validId(value) {
  const id = String(value == null ? '' : value).trim();
  if (!/^(?:(?:v|p|d):)?[1-9]\d{0,11}$/.test(id)) throw Park.error('NOT_FOUND', '作品编号无效');
  return id;
}

function parseRef(value) {
  const id = validId(value);
  if (id.startsWith('p:')) return { kind: 'post', num: id.slice(2), id };
  if (id.startsWith('d:')) return { kind: 'drama', num: id.slice(2), id };
  if (id.startsWith('v:')) return { kind: 'video', num: id.slice(2), id };
  return { kind: 'video', num: id, id };
}

function mediaPath(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  try {
    const u = /^https?:\/\//i.test(text) ? new URL(text) : new URL(text, MEDIA_ORIGIN + '/');
    return u.pathname.replace(/^\/+/, '');
  } catch (_) { return ''; }
}

function imageUrl(raw) {
  const text = String(raw || '').trim();
  if (!text) return '';
  if (/\/api\/v1\/image\/proxy/i.test(text)) {
    try {
      const u = new URL(text, API);
      return Park.url.parse(u.href, API, [u.hostname])?.href || '';
    } catch (_) { return ''; }
  }
  const rel = mediaPath(text);
  if (!rel) return '';
  // hr-ai 目录图片在 image/proxy 上会返回 502，直接走原图代理前确认前缀；其余 jhimage/jhcomics/lsjimage/sp* 均由 image/proxy 解密为合法 JPEG/WebP/PNG。
  if (rel.startsWith('hr-ai/')) {
    return Park.url.parse(MEDIA_ORIGIN + '/' + rel, MEDIA_ORIGIN, [new URL(MEDIA_ORIGIN).hostname])?.href || '';
  }
  const url = `${API}/image/proxy?path=${encodeURIComponent(rel)}&size=original`;
  return Park.url.parse(url, API, [new URL(API).hostname])?.href || '';
}

function m3u8ProxyUrl(raw) {
  const rel = mediaPath(raw);
  if (!rel) return '';
  if (/\/api\/v1\/m3u8\/proxy/i.test(String(raw || ''))) {
    try {
      const u = new URL(raw, API);
      return Park.url.parse(u.href, API, [u.hostname])?.href || '';
    } catch (_) { return ''; }
  }
  const url = `${API}/m3u8/proxy?path=${encodeURIComponent(rel)}`;
  return Park.url.parse(url, API, [new URL(API).hostname])?.href || '';
}

function formatDuration(sec) {
  const n = Math.floor(Number(sec) || 0);
  if (n <= 0) return undefined;
  const h = Math.floor(n / 3600);
  const m = Math.floor((n % 3600) / 60);
  const s = n % 60;
  const pad = v => String(v).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function videoWorkItem(row) {
  if (!row || !row.id || !row.title) return null;
  const id = `v:${row.id}`;
  return {
    id,
    title: String(row.title).trim(),
    cover: imageUrl(row.coverUrl),
    url: `${SITE}/media/videos/${row.id}`,
    coverAspect: 16 / 9,
    duration: formatDuration(row.durationSec),
    uploaded: String(row.publishedAt || ''),
    subtitle: String(row.categoryName || row.authorName || '').trim(),
    mediaKind: 'video',
    tags: [],
    authors: row.authorName ? [String(row.authorName).trim()] : [],
  };
}

function postWorkItem(row) {
  if (!row || !row.id || !row.title) return null;
  const id = `p:${row.id}`;
  const cover = imageUrl(row.coverUrl) || (Array.isArray(row.images) && row.images[0] ? imageUrl(row.images[0]) : '');
  const imgs = Array.isArray(row.images) ? row.images.map(imageUrl).filter(Boolean).slice(0, 4) : [];
  return {
    id,
    title: String(row.title).trim(),
    cover: cover || imgs[0] || '',
    coverImages: imgs.length ? imgs : undefined,
    url: `${SITE}/media/posts/${row.id}`,
    coverAspect: 16 / 9,
    uploaded: String(row.publishedAt || ''),
    subtitle: String(row.categoryName || '').trim(),
    mediaKind: row.videoUrl ? 'video' : 'comic',
    pages: Array.isArray(row.images) ? row.images.length : 0,
    tags: [],
    authors: [],
  };
}

function normalizeDramaTitle(value) {
  let title = String(value || '').trim();
  title = title.replace(/\s*[（(【\[]?\s*第\s*\d+\s*[集话期][）)】\]]?.*$/i, '');
  title = title.replace(/\s*[:：-]\s*第?\s*\d+\s*[集话期].*$/i, '');
  title = title.replace(/[【\[][^】\]]*(?:AI|短剧|成人)[^】\]]*[】\]]/gi, '');
  return title.replace(/\s+/g, ' ').trim();
}

function dramaWorkItem(row) {
  if (!row || typeof row !== 'object') return null;
  const parent = row.drama || row.shortDrama || row.series || row.work || row.parent || {};
  // 接口有时返回“分集记录”，此时必须用所属短剧 ID，而不是当前集 video ID。
  const dramaId = row.dramaId ?? row.shortDramaId ?? row.seriesId ?? row.workId ??
    row.parentId ?? parent.id ?? ((row.contentType === 'drama' || row.type === 'drama') ? row.id : null) ??
    row.id;
  const title = normalizeDramaTitle(
    row.dramaTitle ?? row.seriesTitle ?? row.workTitle ?? parent.title ?? row.title
  );
  if (!dramaId || !title) return null;
  const id = `d:${dramaId}`;
  const coverRaw = row.dramaCoverUrl ?? row.seriesCoverUrl ?? row.workCoverUrl ??
    row.posterUrl ?? row.thumbnailUrl ?? parent.coverUrl ?? parent.posterUrl ?? parent.cover ?? row.coverUrl;
  const episodeCount = Number(row.episodeCount ?? row.totalEpisodes ?? parent.episodeCount ?? 0);
  return {
    id,
    title,
    cover: imageUrl(coverRaw),
    url: `${SITE}/media/short-dramas/${dramaId}/episodes/1`,
    coverAspect: 3 / 4,
    uploaded: String(row.publishedAt || row.createdAt || parent.publishedAt || ''),
    subtitle: episodeCount > 0 ? `共 ${episodeCount} 集` : '',
    mediaKind: 'video',
    tags: [],
    authors: [],
  };
}

function dramaEpisodes(detail) {
  if (Array.isArray(detail?.episodes)) return detail.episodes;
  if (Array.isArray(detail?.episodeList)) return detail.episodeList;
  if (Array.isArray(detail?.episodes?.items)) return detail.episodes.items;
  if (Array.isArray(detail?.data?.episodes)) return detail.data.episodes;
  if (Array.isArray(detail?.data?.episodeList)) return detail.data.episodeList;
  return [];
}

function episodeVideoId(ep) {
  const id = ep?.videoId ?? ep?.video_id ?? ep?.video?.id ?? ep?.id;
  return id == null ? '' : String(id).trim();
}

function groupedDramaItems(rows) {
  const out = [];
  const seenIds = new Set();
  const seenTitles = new Set();
  for (const row of Array.isArray(rows) ? rows : []) {
    const item = dramaWorkItem(row);
    if (!item) continue;
    const titleKey = item.title.toLocaleLowerCase().replace(/[\\s·•：:，,。.!！?？_-]/g, '');
    // 首选作品 ID；若接口没有提供父作品 ID，则用去掉“第 N 集”后的标题合并重复卡片。
    if (seenIds.has(item.id) || (titleKey && seenTitles.has(titleKey))) continue;
    seenIds.add(item.id);
    if (titleKey) seenTitles.add(titleKey);
    out.push(item);
  }
  return out;
}

// 列表优先使用自带封面；只有封面确实缺失时才请求详情接口。
// 缺失封面最多 4 路并发，结果按原列表顺序写回；封面元数据短暂缓存，避免反复进出栏目重复请求。
function cacheDramaCover(id, cover) {
  const key = String(id || '');
  if (!key) return;
  dramaCoverCache.delete(key);
  dramaCoverCache.set(key, { cover: cover || '', at: Date.now() });
  while (dramaCoverCache.size > DRAMA_COVER_CACHE_LIMIT) {
    dramaCoverCache.delete(dramaCoverCache.keys().next().value);
  }
}

async function enrichDramaCovers(items, rows) {
  const tasks = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const row = rows[i] || {};
    const ep = row.episodes?.[0] || row.firstEpisode || row.latestEpisode || {};
    item.cover = item.cover || imageUrl(ep.coverUrl || ep.posterUrl || ep.thumbnailUrl ||
      row.posterUrl || row.thumbnailUrl || row.cover || row.imageUrl || row.image);
    const cached = dramaCoverCache.get(item.id);
    // hr-ai 封面在列表中可能返回地址但图片本身不可用；不能把它当作已完成封面。
    if (item.cover && !item.cover.includes('/hr-ai/')) {
      cacheDramaCover(item.id, item.cover);
      continue;
    }
    if (!item.cover && cached && Date.now() - cached.at < DRAMA_COVER_TTL &&
        (!cached.cover || !cached.cover.includes('/hr-ai/'))) {
      item.cover = cached.cover;
      continue;
    }
    tasks.push({ item, row, fallbackCover: item.cover });
  }

  let cursor = 0;
  const worker = async () => {
    while (cursor < tasks.length) {
      const task = tasks[cursor++];
      const { item, row } = task;
      let cover = task.fallbackCover || '';
      try {
        const detail = await this.apiJson('/short-dramas/' + row.id, { productId: 1 });
        const detailCover = imageUrl(detail.coverUrl || detail.posterUrl || detail.thumbnailUrl ||
          detail.cover || detail.imageUrl || detail.image);
        if (detailCover && !detailCover.includes('/hr-ai/')) {
          cover = detailCover;
        } else {
          // 与详情页保持一致：封面属于 hr-ai 或缺失时，回退第一集视频的封面。
          const eps = dramaEpisodes(detail);
          const rowEp = row.episodes?.[0] || row.firstEpisode || row.latestEpisode || {};
          const firstVideoId = episodeVideoId(eps[0] || rowEp);
          if (firstVideoId) {
            const video = await this.apiJson('/videos/' + firstVideoId);
            const episodeCover = imageUrl(video.coverUrl || video.posterUrl || video.thumbnailUrl ||
              video.cover || video.imageUrl || video.image ||
              eps[0]?.coverUrl || eps[0]?.posterUrl || eps[0]?.thumbnailUrl);
            if (episodeCover) cover = episodeCover;
          }
        }
      } catch (_) {}
      item.cover = cover;
      cacheDramaCover(item.id, cover);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, tasks.length) }, () => worker()));
  return items;
}

Park.register({
  i18n: {
    'zh-Hant': {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '中文原創 AI 影片、吃瓜黑料與國產成人站，中國內容',
      '最新视频': '最新影片',
      '热门视频': '熱門影片',
      '黑料吃瓜': '黑料吃瓜',
      '分类': '分類',
      '搜索标题或关键词': '搜尋標題或關鍵詞',
      '作品编号无效': '作品編號無效',
      '站点返回数据无效': '站點返回數據無效',
      '此作品没有可用的播放地址': '此作品沒有可用的播放位址',
      '未知列表': '未知列表',
      '标签': '標籤',
    },
    ja: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '中国語 AI 生成アダルト動画・ゴシップ・国産コンテンツ',
      '最新视频': '最新動画',
      '热门视频': '人気動画',
      '黑料吃瓜': '記事・ゴシップ',
      '分类': 'カテゴリ',
      '搜索标题或关键词': 'キーワードで検索',
      '作品编号无效': '作品IDが無効です',
      '站点返回数据无效': 'サイトの応答データが不正です',
      '此作品没有可用的播放地址': '再生可能な動画URLがありません',
      '未知列表': '不明なリストです',
      '标签': 'タグ',
    },
    ko: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': '중국어 AI 성인 동영상·가십·자체 제작 콘텐츠',
      '最新视频': '최신 영상',
      '热门视频': '인기 영상',
      '黑料吃瓜': '가십 포스트',
      '分类': '분류',
      '搜索标题或关键词': '제목이나 키워드로 검색',
      '作品编号无效': '작품 ID가 유효하지 않습니다',
      '站点返回数据无效': '사이트 응답 데이터가 올바르지 않습니다',
      '此作品没有可用的播放地址': '재생 가능한 영상 주소가 없습니다',
      '未知列表': '알 수 없는 목록입니다',
      '标签': '태그',
    },
    en: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Chinese AI adult videos, gossip feeds and homemade content',
      '最新视频': 'Latest Videos',
      '热门视频': 'Popular Videos',
      '黑料吃瓜': 'Gossip Posts',
      '分类': 'Category',
      '搜索标题或关键词': 'Search by title or keyword',
      '作品编号无效': 'Invalid work ID',
      '站点返回数据无效': 'Invalid site response data',
      '此作品没有可用的播放地址': 'No playable stream available',
      '未知列表': 'Unknown list',
      '标签': 'Tags',
    },
    es: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Vídeos chinos de IA para adultos y publicaciones con reproductor HLS',
      '最新视频': 'Últimos vídeos',
      '热门视频': 'Populares',
      '黑料吃瓜': 'Publicaciones',
      '分类': 'Categoría',
      '搜索标题或关键词': 'Buscar por título o palabra clave',
      '作品编号无效': 'ID de obra no válido',
      '站点返回数据无效': 'Datos de respuesta no válidos',
      '此作品没有可用的播放地址': 'No hay reproducción disponible',
      '未知列表': 'Lista desconocida',
      '标签': 'Etiquetas',
    },
    ru: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'Китайские ИИ-видео для взрослых, сплетни и домашний контент',
      '最新视频': 'Новые видео',
      '热门视频': 'Популярное',
      '黑料吃瓜': 'Публикации',
      '分类': 'Категория',
      '搜索标题或关键词': 'Поиск по названию или ключевому слову',
      '作品编号无效': 'Недопустимый ID',
      '站点返回数据无效': 'Некорректный ответ сайта',
      '此作品没有可用的播放地址': 'Нет доступного видеопотока',
      '未知列表': 'Неизвестный список',
      '标签': 'Теги',
    },
    ar: {
      '2048AI': '2048AI',
      '中文原创 AI 视频、吃瓜黑料与国产成人站，中国内容': 'مقاطع فيديو صينية بالذكاء الاصطناعي ومنشورات للبالغين',
      '最新视频': 'أحدث الفيديوهات',
      '热门视频': 'الأكثر مشاهدة',
      '黑料吃瓜': 'المنشورات',
      '分类': 'التصنيف',
      '搜索标题或关键词': 'ابحث بالعنوان أو الكلمة المفتاحية',
      '作品编号无效': 'معرف غير صالح',
      '站点返回数据无效': 'بيانات استجابة غير صالحة',
      '此作品没有可用的播放地址': 'لا يوجد بث متاح',
      '未知列表': 'قائمة غير معروفة',
      '标签': 'الوسوم',
    },
  },
  key: '2048ai',
  name: '2048AI短剧',
  version: '0.1.13',
  minAppVersion: '0.15.6',
  type: 'video',
  category: 'aiDrama',
  color: '#EC4899',
  language: 'zh',
  description: '2048AI 短剧作品库，封面按需补齐并发缓存优化，详情页选择分集播放。',
  homepage: SITE + '/media/posts',
  domains: ['2048ai.vip', 'mdaiapi.2346dv1m.work'],
  network: { mode: 'native', vpnHint: true },
  media: { mode: 'native', scope: 'session', origin: SITE },
  imageHeaders: { Referer: SITE + '/' },
  linkPatterns: [
    '2048ai\\.vip/(?:media/)?videos/(\d+)',
    '2048ai\\.vip/(?:media/)?posts/(\d+)',
  ],
  idPattern: '^(?:(?:v|p|d):)?\d{1,12}$',
  defaultFeed: 'dramas',
  feeds: [
    { key: 'dramas', label: '短剧' },
    { key: 'latest', label: '最新视频' },
    { key: 'hot', label: '热门视频' },
    {
      key: 'category',
      label: '分类',
      options: [{ key: 'category', label: '分类', type: 'select', default: '', dynamic: true, values: [] }],
    },
    { key: 'posts', label: '黑料吃瓜' },
  ],
  searchHint: '搜索标题或关键词',
  browseLayout: 'grid',

  async apiJson(path, params = {}) {
    const res = await this.http.json(API + path, {
      params,
      timeout: 25000,
      headers: { Accept: 'application/json', Referer: SITE + '/' },
    });
    if (!res || res.code !== 200 || res.data === undefined) {
      throw Park.error('PARSE', '站点返回数据无效');
    }
    return res.data;
  },

  async categoryChoices() {
    if (catCache.values.length && Date.now() - catCache.at < 120000) return catCache.values;
    const rows = await this.apiJson('/categories', { type: 'video' });
    if (!Array.isArray(rows) || !rows.length) throw Park.error('PARSE', '站点返回数据无效');
    const values = rows
      .filter(c => c && c.enabled !== false && c.id && c.name)
      .map(c => ({ value: String(c.id), label: String(c.name).trim() }));
    catCache.at = Date.now();
    catCache.values = values;
    return values;
  },

  async filterOptions(req) {
    if (req.filter !== 'category') throw Park.error('CONFIG', '未知列表');
    return [{ value: '', label: '全部' }, ...(await this.categoryChoices())];
  },

  async search(req = {}) {
    const keyword = String(req.keyword || req.query || '').trim();
    const page = pageOf(req.page || req.cursor);
    if (!keyword) return { items: [], page, totalPages: 0, hasNext: false };
    const data = await this.apiJson('/search', {
      productId: 1, q: keyword, page, size: PAGE_SIZE, contentType: 'drama',
    });
    const rows = Array.isArray(data) ? data : (data.items || data.list || data.records || data.results || []);
    const pairs = rows.filter(row => row && typeof row === 'object')
      .map(row => ({ row, item: dramaWorkItem(row) })).filter(pair => pair.item);
    const items = pairs.map(pair => pair.item);
    await enrichDramaCovers.call(this, items, pairs.map(pair => pair.row));
    const totalPages = Number(data.totalPages || data.pagination?.totalPages || data.pageInfo?.totalPages || 0);
    return { items, page, totalPages: totalPages || undefined,
      hasNext: totalPages ? page < totalPages : rows.length >= PAGE_SIZE };
  },

  async feed(key, req = {}) {
    const page = pageOf(req.page);
    if (key === 'dramas') {
      const data = await this.apiJson('/short-dramas', {
        productId: 1, page, size: PAGE_SIZE, sortBy: 'heat',
      });
      const rows = Array.isArray(data) ? data : (data.items || data.list || data.records || []);
      const pairs = rows.filter(row => row && row.id && row.title)
        .map(row => ({ row, item: dramaWorkItem(row) })).filter(pair => pair.item);
      const items = pairs.map(pair => pair.item);
      await enrichDramaCovers.call(this, items, pairs.map(pair => pair.row));
      const totalPages = Number(data.totalPages || data.pagination?.totalPages || 0);
      return { items, page, totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : rows.length >= PAGE_SIZE };
    }
    // 最新与热门短剧必须走作品级 /short-dramas 接口；
    // /videos 返回单集视频，不能把 videoId 当作 dramaId，否则详情页会报内容不存在。
    if (key === 'latest' || key === 'hot') {
      const data = await this.apiJson('/short-dramas', {
        productId: 1,
        page,
        size: PAGE_SIZE,
        sortBy: key === 'latest' ? 'latest' : 'heat',
      });
      const rows = Array.isArray(data) ? data : (data.items || data.list || data.records || []);
      const pairs = rows.filter(row => row && row.id && row.title)
        .map(row => ({ row, item: dramaWorkItem(row) })).filter(pair => pair.item);
      const items = pairs.map(pair => pair.item);
      await enrichDramaCovers.call(this, items, pairs.map(pair => pair.row));
      const totalPages = Number(data.totalPages || data.pagination?.totalPages || 0);
      return { items, page, totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : rows.length >= PAGE_SIZE };
    }
    if (key === 'posts') {
      const data = await this.apiJson('/posts', { page, size: PAGE_SIZE, sort: 'latest' });
      const items = (data.items || []).map(postWorkItem).filter(Boolean);
      const totalPages = Number(data.totalPages || 0);
      return { items, page, totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : items.length >= PAGE_SIZE };
    }
    if (key === 'category') {
      const categoryId = String(req.filters?.category || req.filterValues?.category || '');
      const params = { page, size: PAGE_SIZE, sortBy: 'latest' };
      if (categoryId) params.categoryId = categoryId;
      const data = await this.apiJson('/videos', params);
      const rows = Array.isArray(data) ? data : (data.items || data.list || data.records || []);
      const items = groupedDramaItems(rows);
      const totalPages = Number(data.totalPages || data.pagination?.totalPages || 0);
      return { items, page, totalPages: totalPages || undefined,
        hasNext: totalPages ? page < totalPages : items.length >= PAGE_SIZE };
    }
    throw Park.error('CONFIG', '未知列表');
  },

  async detail(value) {
    const ref = parseRef(value);
    if (ref.kind === 'post') {
      const d = await this.apiJson('/posts/' + ref.num);
      const title = String(d.title || '').trim();
      if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
      const imgs = Array.isArray(d.images) ? d.images.map(imageUrl).filter(Boolean) : [];
      const cover = imageUrl(d.coverUrl) || imgs[0] || '';
      const tags = (Array.isArray(d.tags) ? d.tags : [])
        .map(t => typeof t === 'string' ? t : t?.name)
        .filter(Boolean)
        .map(name => ({ name: String(name), keyword: String(name) }));
      const desc = String(d.content || '').replace(/\n{3,}/g, '\n\n').slice(0, 4000);
      return {
        id: ref.id,
        title,
        cover,
        images: imgs,
        url: `${SITE}/media/posts/${ref.num}`,
        coverAspect: 16 / 9,
        uploaded: String(d.publishedAt || ''),
        subtitle: String(d.categoryName || '').trim(),
        description: desc,
        mediaKind: d.videoUrl ? 'video' : 'comic',
        tags: tags.length ? [{ namespace: 'tags', label: '标签', tags }] : [],
        authors: [],
        chapters: null,
      };
    }
    if (ref.kind === 'drama') {
      const d = await this.apiJson('/short-dramas/' + ref.num, { productId: 1 });
      const title = String(d.title || '').trim();
      if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
      const eps = dramaEpisodes(d);
      let cover = imageUrl(d.coverUrl || d.posterUrl || d.thumbnailUrl || d.cover || d.imageUrl || d.image);
      // hr-ai 短剧封面代理返回 502 时，回退取第 1 集视频的加密封面（走 jhimage 代理可正常解码）。
      if ((!cover || cover.includes('/hr-ai/')) && eps[0]?.videoId) {
        try {
          const ep = await this.apiJson('/videos/' + eps[0].videoId);
          const epCov = imageUrl(ep.coverUrl);
          if (epCov) cover = epCov;
        } catch (_) {}
      }
      const chapters = eps.map((ep, index) => {
        const videoId = episodeVideoId(ep);
        if (!videoId) return null;
        return {
          id: `v:${videoId}`,
          title: String(ep.titleOverride || ep.title || ep.name || `第 ${ep.episodeNo || ep.episode || index + 1} 集`).trim(),
        };
      }).filter(Boolean);
      return {
        id: ref.id,
        title,
        cover,
        url: `${SITE}/media/short-dramas/${ref.num}/episodes/1`,
        coverAspect: 3 / 4,
        uploaded: String(d.publishedAt || ''),
        subtitle: eps.length ? `共 ${eps.length} 集` : '',
        description: String(d.description || '').slice(0, 4000),
        mediaKind: 'video',
        tags: [],
        authors: [],
        chapters: chapters.length ? chapters : null,
      };
    }
    const d = await this.apiJson('/videos/' + ref.num);
    const title = String(d.title || '').trim();
    if (!title) throw Park.error('NOT_FOUND', '作品编号无效');
    const tags = (Array.isArray(d.tags) ? d.tags : [])
      .map(t => typeof t === 'string' ? t : t?.name)
      .filter(Boolean)
      .map(name => ({ name: String(name), keyword: String(name) }));
    return {
      id: ref.id,
      title,
      cover: imageUrl(d.coverUrl),
      url: `${SITE}/media/videos/${ref.num}`,
      coverAspect: 16 / 9,
      duration: formatDuration(d.durationSec),
      uploaded: String(d.publishedAt || ''),
      subtitle: String(d.categoryName || '').trim(),
      description: String(d.description || '').slice(0, 4000),
      mediaKind: 'video',
      tags: tags.length ? [{ namespace: 'tags', label: '标签', tags }] : [],
      authors: d.authorName ? [String(d.authorName).trim()] : [],
      chapters: null,
    };
  },

  async chapter(value, chapterId) {
    if (chapterId && chapterId !== '_') throw Park.error('NOT_FOUND', '作品编号无效');
    const ref = parseRef(value);
    if (ref.kind !== 'post') throw Park.error('UNSUPPORTED', '此作品没有可用的图片');
    const d = await this.apiJson('/posts/' + ref.num);
    const imgs = Array.isArray(d.images) ? d.images.map(imageUrl).filter(Boolean) : [];
    const pages = (imgs.length ? imgs : [imageUrl(d.coverUrl)].filter(Boolean)).map(url => ({
      url,
      headers: { Referer: SITE + '/' },
    }));
    if (!pages.length) throw Park.error('UNSUPPORTED', '此作品没有可用的图片');
    return { pages };
  },

  async videos(value, episodeId = '_') {
    let ref = parseRef(value);
    if (episodeId && episodeId !== '_') {
      ref = parseRef(episodeId);
    }
    let videoUrl = '';
    if (ref.kind === 'post') {
      const d = await this.apiJson('/posts/' + ref.num);
      videoUrl = d.videoUrl || '';
    } else if (ref.kind === 'drama') {
      const d = await this.apiJson('/short-dramas/' + ref.num, { productId: 1 });
      const eps = dramaEpisodes(d);
      const first = eps[0] || {};
      videoUrl = first.videoUrl || first.video_url || first.video?.url || d.previewVideoUrl || '';
    } else {
      const d = await this.apiJson('/videos/' + ref.num);
      videoUrl = d.videoUrl || '';
    }
    const stream = m3u8ProxyUrl(videoUrl);
    if (!stream) throw Park.error('UNSUPPORTED', '此作品没有可用的播放地址');
    return [{
      url: stream,
      label: '原画',
      format: /\.mp4(?:\?|$)/i.test(stream) ? 'mp4' : 'hls',
      preferred: true,
      headers: { Referer: SITE + '/' },
    }];
  },
});
})();
