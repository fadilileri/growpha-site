// Pulls FAQ items out of a post's markdown body so the FAQPage schema is generated from the
// same text readers see. A post has a FAQ when it contains an H2 such as "Frequently asked
// questions" or "FAQ"; each H3 under it is a question and the text below it is the answer.

export interface FaqItem {
	question: string;
	answer: string;
}

const FAQ_HEADING = /^##\s+(frequently asked questions|faqs?|common questions)\b/i;

function plain(md: string): string {
	return md
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/(\*\*|__)(.*?)\1/g, '$2')
		.replace(/(\*|_)(.*?)\1/g, '$2')
		.replace(/^\s*>\s?/gm, '')
		.replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
		.replace(/\s+/g, ' ')
		.trim();
}

export function extractFaq(body: string): FaqItem[] {
	const lines = body.split('\n');
	const start = lines.findIndex((l) => FAQ_HEADING.test(l.trim()));
	if (start === -1) return [];

	const items: FaqItem[] = [];
	let question: string | null = null;
	let answer: string[] = [];
	const flush = () => {
		if (question) {
			const text = plain(answer.join('\n'));
			if (text) items.push({ question: plain(question), answer: text });
		}
		question = null;
		answer = [];
	};

	for (const line of lines.slice(start + 1)) {
		if (/^##\s/.test(line)) break; // next H2 ends the FAQ section
		const q = line.match(/^###\s+(.*)$/);
		if (q) {
			flush();
			question = q[1];
		} else if (question) {
			answer.push(line);
		}
	}
	flush();
	return items;
}
