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
