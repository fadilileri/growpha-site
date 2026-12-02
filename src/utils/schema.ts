// Sitewide schema.org nodes. Every page that outputs JSON-LD imports these so the
// Organization, Person and WebSite nodes (and their @id values) stay identical everywhere.
// Organization.founder and Person.worksFor point at each other by @id only (never nested
// objects), so there is no nesting loop: each node is defined once and referenced by id.

export const SITE_URL = 'https://growpha.com';
export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/who-am-i/#person`;

export const areaServed = [
	{ '@type': 'City', name: 'Dubai' },
	{ '@type': 'Country', name: 'United Arab Emirates' },
];

export const organization = {
	'@type': 'ProfessionalService',
	'@id': ORG_ID,
	name: 'Growpha',
	url: `${SITE_URL}/`,
	logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
	description: 'Technical SEO, AI search optimisation and digital growth consultancy based in Dubai.',
	telephone: '+971522418594',
	founder: { '@id': PERSON_ID },
	areaServed,
};

export const person = {
	'@type': 'Person',
	'@id': PERSON_ID,
	name: 'Fadil İleri',
	alternateName: 'Fadil Ileri',
	jobTitle: 'Founder of Growpha · Technical SEO & Digital Growth Strategist',
	image: `${SITE_URL}/images/fadil-ileri.webp`,
	url: `${SITE_URL}/who-am-i/`,
	worksFor: { '@id': ORG_ID },
	sameAs: ['https://www.linkedin.com/in/fadilileri34/', 'https://fadilileri.com/'],
	knowsAbout: [
		'Generative engine optimisation',
		'AI search visibility',
		'ChatGPT visibility',
		'AI visibility',
	],
};

export const website = {
	'@type': 'WebSite',
	'@id': WEBSITE_ID,
	url: `${SITE_URL}/`,
	name: 'Growpha',
	publisher: { '@id': ORG_ID },
};
