import { getCollection } from 'astro:content';
import { PAGE_SIZE as _PS, pillarFor } from '../utils/blog';

// Blog index plus every published post, with lastmod dates where we have them.
function toLastmod(date) {
	if (!date) return null;
	const d = new Date(date);
	if (Number.isNaN(d.getTime())) return null;
	return d.toISOString().split('T')[0];
}

export async function GET(context) {
	const site = context.site;
	const posts = await getCollection('blog');

	const postEntries = posts.map((post) => {
		const lastmod = toLastmod(post.data.updatedDate ?? post.data.pubDate);
		const loc = new URL(`/blog/${post.id}/`, site).href;
		return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
	});

	// Hub, paginated hub pages, category pages and their paginated pages.
	const PAGE_SIZE = _PS;
	const hubPaths = ['/blog/'];
	const pageCount = Math.ceil(posts.length / PAGE_SIZE);
	for (let n = 2; n <= pageCount; n++) hubPaths.push(`/blog/page/${n}/`);
	const slugs = [...new Set(posts.map((p) => pillarFor(p.data.category).slug))];
	for (const slug of slugs) {
		hubPaths.push(`/blog/category/${slug}/`);
		const count = posts.filter((p) => pillarFor(p.data.category).slug === slug).length;
		for (let n = 2; n <= Math.ceil(count / PAGE_SIZE); n++) hubPaths.push(`/blog/category/${slug}/page/${n}/`);
	}
	const hubEntries = hubPaths.map((p) => `<url><loc>${new URL(p, site).href}</loc></url>`);

	const urls = [...hubEntries, ...postEntries].join('');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;

	return new Response(xml, {
		headers: { 'Content-Type': 'application/xml' },
	});
}
