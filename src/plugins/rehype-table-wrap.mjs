// Wraps every markdown table in <div class="table-wrap"> (horizontal-scroll safety, rounded frame)
// and copies each header cell's text onto its column's <td data-label="...">, so CSS can turn the
// table into labelled cards on phones.

function textOf(node) {
	if (!node) return '';
	if (node.type === 'text') return node.value;
	return (node.children ?? []).map(textOf).join('');
}

function cellsOf(row) {
	return (row.children ?? []).filter((c) => c.type === 'element' && (c.tagName === 'th' || c.tagName === 'td'));
}

function enhanceTable(table) {
	const thead = (table.children ?? []).find((c) => c.type === 'element' && c.tagName === 'thead');
	const tbody = (table.children ?? []).find((c) => c.type === 'element' && c.tagName === 'tbody');
	const headRow = thead?.children?.find((c) => c.type === 'element' && c.tagName === 'tr');
	const labels = headRow ? cellsOf(headRow).map((c) => textOf(c).trim()) : [];
	for (const row of tbody?.children ?? []) {
		if (row.type !== 'element' || row.tagName !== 'tr') continue;
		cellsOf(row).forEach((cell, i) => {
			if (labels[i]) cell.properties = { ...cell.properties, dataLabel: labels[i] };
		});
	}
}

function walk(node) {
	if (!node.children) return;
	node.children = node.children.map((child) => {
		if (child.type === 'element' && child.tagName === 'table') {
			enhanceTable(child);
			return { type: 'element', tagName: 'div', properties: { className: ['table-wrap'] }, children: [child] };
		}
		walk(child);
		return child;
	});
}

export default function rehypeTableWrap() {
	return (tree) => walk(tree);
}
