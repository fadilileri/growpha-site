import AhrefsLogo from '../assets/brand/tools/ahrefs.png';
import OpenAiLogo from '../assets/brand/tools/openai.webp';
import ScreamingFrogLogo from '../assets/brand/tools/screamingfrog.webp';

export interface MarqueeTool {
	title: string;
	src?: string;
	/** Width / height of the logo, so the icon box is reserved before the image loads. Default 1 (square). */
	aspect?: number;
	/** Grey-and-invert filter for logos that are not already white. */
	invert?: boolean;
	initials?: string;
}

const icon = (slug: string) => `https://cdn.simpleicons.org/${slug}/ffffff`;
const local = (img: ImageMetadata): Pick<MarqueeTool, 'src' | 'aspect' | 'invert'> => ({
	src: img.src,
	aspect: img.width / img.height,
	invert: true,
});

/** The one tools list shown on the homepage and on /who-am-i/. */
export const siteTools: MarqueeTool[] = [
	{ title: 'SEMrush', src: icon('semrush') },
	{ title: 'Ahrefs', ...local(AhrefsLogo) },
	{ title: 'Search Console', src: icon('googlesearchconsole') },
	{ title: 'Analytics', src: icon('googleanalytics') },
	{ title: 'n8n', src: icon('n8n') },
	{ title: 'Make', src: icon('make') },
	{ title: 'Shopify', src: icon('shopify') },
	{ title: 'WordPress', src: icon('wordpress') },
	{ title: 'OpenAI', ...local(OpenAiLogo) },
	{ title: 'Claude', src: icon('claude') },
	{ title: 'Screaming Frog', ...local(ScreamingFrogLogo) },
];
