export const normalizePrice = priceStr => {
	const number = parseFloat(priceStr?.replace(/[^0-9.]/g, ''));

	return Number.isNaN(number) ? null : number;
};

export function normalizeAvailability(text) {
	if (!text) {
		return null;
	}

	if (/in stock|available/i.test(text)) {
		return 'in_stock';
	}

	if (/out of stock|sold out/i.test(text)) {
		return 'out_of_stock';
	}

	if (/pre-order|backorder/i.test(text)) {
		return 'pre_order';
	}

	return null;
}

export async function extractCategories(page) {
	return page
		.$$eval('.breadcrumb a', elements => {
			const categoryTree = elements.map(item => ({
				name: item.textContent?.trim() || '',
				url: item.href || null,
			}));

			const productCategory =
				categoryTree
					.map(item => item.name)
					.filter(Boolean)
					.join(' > ') || null;

			return { categoryTree, productCategory };
		})
		.catch(() => ({ categoryTree: [], productCategory: null }));
}

export async function extractSpecs(page) {
	return page
		.$$eval('table.table-borderless tr', rows =>
			rows.flatMap(row => {
				const name = row.querySelector('th')?.textContent.trim();
				const value = row
					.querySelector('td')
					?.textContent.replace(/\s+/g, ' ')
					.trim();
				return name && value ? [{ name, value }] : [];
			}),
		)
		.catch(() => []);
}

export async function extractImages(page) {
	const imageUrl = await page
		.getAttribute('#imagePopup', 'src')
		.catch(() => null);

	const additionalImageUrls = await page
		.$$eval(
			'#carouselImages img',
			(images, main) => {
				const urls = images
					.map(img => img.getAttribute('popup_img') || img.src)
					.filter(Boolean);
				return [...new Set(urls)].filter(url => url !== main);
			},
			imageUrl,
		)
		.catch(() => []);

	return { imageUrl, additionalImageUrls };
}

export function parseRating(ratingText) {
	if (!ratingText) return { star_rating: null, review_count: null };

	const match = ratingText.match(/([\d.]+)\s*\(\s*(\d+)\s*\)/);

	if (match) {
		return {
			starRating: parseFloat(match[1]),
			reviewCount: parseInt(match[2], 10),
		};
	}

	return { starRating: null, reviewCount: null };
}
