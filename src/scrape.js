import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import {
	extractCategories,
	extractImages,
	extractSpecs,
	normalizeAvailability,
	normalizePrice,
	parseRating,
} from './helpers.js';

const TARGET_URL =
	'https://us-store.msi.com/Motherboards/Intel-Platform-Motherboard/INTEL-Z890/MAG-Z890-TOMAHAWK-WIFI';

async function scrape() {
	let browser;

	try {
		browser = await chromium.launch({ headless: true });

		const context = await browser.newContext({
			userAgent:
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
			extraHTTPHeaders: {
				'sec-ch-ua':
					'"Not)A;Brand";v="99", "Google Chrome";v="127", "Chromium";v="127"',
			},
		});

		const page = await context.newPage();

		await page.goto(TARGET_URL, {
			waitUntil: 'domcontentloaded',
			timeout: 30000,
		});
		await page.waitForSelector('footer', { state: 'attached', timeout: 10000 });

		const rawTitle = await page
			.locator('h2.crop-text-2.title')
			.textContent()
			.catch(() => null);

		const itemId = await page
			.locator('input[name="product_id"]')
			.getAttribute('value')
			.catch(() => null);

		const rawPrice = await page
			.locator('#prices-new')
			.textContent()
			.catch(() => null);

		const rawStock = await page
			.locator('#prices-new ~ span')
			.textContent()
			.catch(() => null);

		const rawDescription = await page
			.locator('h2.crop-text-2.title + div > p')
			.textContent()
			.catch(() => null);

		const description = rawDescription
			? rawDescription.replace(/\s+/g, ' ').trim()
			: null;

		const ratingText = await page
			.locator('#average-rating-info')
			.first()
			.textContent()
			.catch(() => null);

		const { starRating, reviewCount } = parseRating(ratingText);

		const rawMpn = await page
			.locator('tr:has(th:has-text("Manufacturer Number")) td')
			.textContent()
			.then(text => text?.trim() || null)
			.catch(() => null);

		const { categoryTree, productCategory } = await extractCategories(page);
		const { imageUrl, additionalImageUrls } = await extractImages(page);
		const specs = await extractSpecs(page);

		const productData = {
			url: page.url(),
			item_id: itemId || null,
			title: rawTitle?.trim() || null,
			brand: 'MSI',
			product_category: productCategory,
			category_tree: categoryTree,
			description: description || null,
			price: normalizePrice(rawPrice),
			sale_price: null,
			availability: normalizeAvailability(rawStock),
			image_url: imageUrl,
			additional_image_urls: additionalImageUrls,
			specs,
			star_rating: starRating || null,
			review_count: reviewCount || null,
			gtin: null,
			mpn: rawMpn || null,
			scraped_at: new Date().toISOString(),
		};

		mkdirSync('output', { recursive: true });
		writeFileSync(
			'output/product.json',
			JSON.stringify(productData, null, 2),
			'utf-8',
		);

		console.log('Scraping completed successfully!');
	} catch (error) {
		console.error('Error during scraping execution:', error);
	} finally {
		if (browser) await browser.close();
	}
}

scrape();
