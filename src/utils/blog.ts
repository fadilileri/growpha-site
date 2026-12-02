import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { computeMetrics } from './readingMetrics';

export const PAGE_SIZE = 10;

export interface Pillar {
	slug: string;
	label: string;
	/** Frontmatter `category` values that belong to this pillar. */
	raw: string[];
	/** Short unique intro, also used as the meta description of the category page. */
	intro: string;
}

// Posts keep their fine-grained `category` frontmatter (written by the daily routine from the
// content calendar). The blog groups them into a few pillars so the hub stays navigable.
export const PILLARS: Pillar[] = [
	{
		slug: 'technical-seo',
		label: 'Technical SEO',
		raw: ['Technical SEO', 'SEO'],
		intro:
			'Crawling, indexation, rendering and site speed. These guides explain what stops Google from finding and ranking your pages, and how to fix it.',
	},
	{
		slug: 'on-page-content',
		label: 'On-Page & Content',
		raw: ['On-Page SEO', 'Content Marketing'],
		intro: 'Titles, headings, topical coverage and content planning for pages that need to rank and convert.',
	},
	{
		slug: 'off-page-authority',
		label: 'Off-Page & Authority',
		raw: ['Off-Page SEO', 'Wikipedia Creation'],
		intro:
			'Links, digital PR, citations and Wikipedia. How a business earns the outside signals that search engines and AI tools trust.',
	},
	{
		slug: 'local-international',
		label: 'Local & International',
		raw: ['Local SEO', 'International SEO'],
		intro:
			'Google Business Profile, local rankings and hreflang. Visibility for Dubai and UAE businesses and for sites that serve several countries.',
	},
	{
		slug: 'ai-search-automation',
		label: 'AI Search & Automation',
		raw: ['AI/LLM SEO', 'AI Automations'],
		intro:
			'How ChatGPT, Perplexity and Google AI Overviews choose their sources, and how to automate SEO work so a small team keeps up.',
	},
	{
		slug: 'youtube-web',
		label: 'YouTube & Web',
		raw: ['YouTube SEO', 'Web Development'],
		intro: 'YouTube search, Shopify, WordPress and site builds that are ready for SEO from day one.',
	},
	{
		// Fallback for any category the list above does not know yet.
		slug: 'seo-insights',
		label: 'SEO Insights',
		raw: [],
		intro: 'More practical SEO guides from Growpha.',
	},
];

export function pillarFor(category?: string): Pillar {
	return (
		PILLARS.find((p) => category && p.raw.includes(category)) ?? PILLARS[PILLARS.length - 1]
	);
}

export interface PostCard {
	id: string;
	title: string;
	description: string;
	pubDate: Date;
	heroImage?: ImageMetadata;
	category?: string;
	pillar: Pillar;
	minutes: number;
}

export async function getPostCards(): Promise<PostCard[]> {
	const posts = await getCollection('blog');
	return posts
		.map((post) => ({
			id: post.id,
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			heroImage: post.data.heroImage,
			category: post.data.category,
			pillar: pillarFor(post.data.category),
			minutes: Math.max(1, computeMetrics(post.body ?? '').readingTimeMinutes),
		}))
		.sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}

/** Pillars that have at least one post, with counts, in PILLARS order. */
export function pillarCounts(cards: PostCard[]) {
	return PILLARS.map((pillar) => ({
		pillar,
		count: cards.filter((c) => c.pillar.slug === pillar.slug).length,
	})).filter((p) => p.count > 0);
}

export function pageHref(basePath: string, page: number) {
	return page <= 1 ? basePath : `${basePath}page/${page}/`;
}

/**
 * Related reading for a post: same `category` first (newest first), then the same pillar,
 * then the newest posts. The current post is always excluded.
 */
export function relatedPosts(all: PostCard[], current: { id: string; category?: string }, limit = 3): PostCard[] {
	const currentPillar = pillarFor(current.category).slug;
	const others = all.filter((c) => c.id !== current.id); // `all` is already newest first
	const picked: PostCard[] = [];
	const add = (list: PostCard[]) => {
		for (const c of list) {
			if (picked.length >= limit) return;
			if (!picked.includes(c)) picked.push(c);
		}
	};
	add(others.filter((c) => current.category && c.category === current.category));
	add(others.filter((c) => c.pillar.slug === currentPillar));
	add(others);
	return picked;
}

/** Blog `category` value -> service page slug (src/pages/services/<slug>.astro). */
export const CATEGORY_SERVICE: Record<string, string> = {
	'Technical SEO': 'technical-seo',
	SEO: 'seo',
	'On-Page SEO': 'on-page-seo',
	'Content Marketing': 'content-marketing',
	'Off-Page SEO': 'off-page-seo',
	'Wikipedia Creation': 'wikipedia-creation',
	'Local SEO': 'local-seo',
	'International SEO': 'international-seo',
	'AI/LLM SEO': 'ai-llm-seo',
	'AI Automations': 'ai-automations',
	'YouTube SEO': 'youtube-seo',
	'Web Development': 'web-development',
};

/** Hand-picked posts for a service page, added after the posts that match by category. */
export const SERVICE_EXTRA_POSTS: Record<string, string[]> = {
	seo: ['seo-cost-dubai', 'how-to-choose-seo-agency-dubai', 'seo-audit-checklist'],
	'technical-seo': [
		'crawl-budget-audit',
		'why-your-sitemap-is-lying-about-indexation',
		'core-web-vitals-2025',
		'seo-audit-checklist',
	],
	'on-page-seo': ['title-tag-optimization-ctr-2026', 'content-gap-analysis-competitor-research'],
	'content-marketing': ['content-gap-analysis-competitor-research', 'title-tag-optimization-ctr-2026'],
	'off-page-seo': ['digital-pr-for-b2b-without-consumer-story', 'wikipedia-notability-guidelines-what-qualifies'],
	'wikipedia-creation': ['wikipedia-notability-guidelines-what-qualifies', 'digital-pr-for-b2b-without-consumer-story'],
	'local-seo': ['google-business-profile-dubai-free-zone', 'seo-cost-dubai'],
	'international-seo': ['hreflang-mistakes-international-rankings', 'why-your-sitemap-is-lying-about-indexation'],
	'ai-llm-seo': ['ai-overviews-changing-ctr-data', 'how-to-choose-seo-agency-dubai'],
	'ai-automations': ['automating-seo-reporting-n8n-workflow', 'ai-overviews-changing-ctr-data'],
	'youtube-seo': ['youtube-search-vs-google-search-strategy', 'title-tag-optimization-ctr-2026'],
	'shopify-development': ['shopify-seo-2025', 'core-web-vitals-2025'],
	'web-development': ['core-web-vitals-2025', 'shopify-seo-2025'],
	'wordpress-development': ['core-web-vitals-2025', 'crawl-budget-audit'],
};

/** Up to `limit` posts for a service page: category matches (newest first), then the manual extras. */
export function postsForService(all: PostCard[], service: string, limit = 4): PostCard[] {
	const picked: PostCard[] = [];
	const add = (c?: PostCard) => {
		if (c && picked.length < limit && !picked.includes(c)) picked.push(c);
	};
	all.filter((c) => c.category && CATEGORY_SERVICE[c.category] === service).forEach(add);
	(SERVICE_EXTRA_POSTS[service] ?? []).forEach((id) => add(all.find((c) => c.id === id)));
	return picked;
}
