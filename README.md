# MSI Product Detail Page Scraper

A lightweight web scraper built with Playwright and Node.js for extracting structured product details from the MSI official store.

## Tech Stack
* **Runtime:** Node.js (ES Modules)
* **Scraping Framework:** Playwright (Chromium)

## Setup & Execution

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Nazarii-Lesniak/msi-product-scraper.git
   cd msi-product-scraper
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Playwright browser binaries:**
   ```bash
   npx playwright install chromium
   ```

4. **Run the scraper:**
   ```bash
   npm run scrape
   ```

## Output
After running the script, the scraped product details will be saved to `output/product.json` in accordance with the requested JSON schema.
