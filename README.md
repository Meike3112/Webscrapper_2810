# Book Finder

## Purpose

Book Finder is a small web application that displays a collection of books and lets users filter it by title, minimum rating, and price range. The project also includes a Python web scraper that collects book data and a Supabase import workflow.

## Data Collection

The initial data comes from [Books to Scrape](https://books.toscrape.com/), a website made for learning web scraping. `scrape_books.py` downloads the site's home page with Python's standard library, parses the book title, price, and star rating, writes the first 10 books to `books.csv`, and optionally sends the same records to Supabase.

`import_books.py` is an alternative import script that reads the existing `books.csv` file and sends its rows to Supabase.

## Data Persistence

- `books.csv` is a local CSV copy containing `title`, `price`, and `rating`.
- Supabase stores the books in a `books` table with matching fields.
- The browser reads the `books` table through the Supabase REST API.

The CSV provides a simple local backup and is useful for testing or importing data without running the website. Supabase makes the data available to the browser so it can be filtered dynamically.

## User Interaction

Open the web page in a browser and use the search panel:

- Enter part of a title in **Buchtitel**.
- Select a minimum rating.
- Set a minimum and/or maximum price.
- View the matching book cards and the number of results.

All filters are applied directly in the browser; no account or login is required.

## Setup

### Prerequisites

- Python 3
- A Supabase project
- A browser

No third-party Python packages are required. The Python scripts use modules from the standard library.

### Supabase configuration

Create a `books` table in Supabase with at least these columns:

| Column | Suggested type |
| --- | --- |
| `title` | `text` |
| `price` | `text` or `numeric` |
| `rating` | `text` or `numeric` |

Make `title` unique if you want the scraper's upsert behavior to work correctly. In Supabase, also make sure the browser key can read the table and the key used by the import script can insert or update records.

Copy `.env.example` to `.env` in this project folder, then fill in the values:

```env
SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
SUPABASE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

`SUPABASE_KEY` is used by the local Python import scripts. Use a publishable key with appropriately configured table policies where possible. If imports require a privileged key, keep it only in the ignored local `.env`; never put it in browser code or commit it. The browser uses its own publishable key and should have only the access allowed by your Supabase policies.

Replace the placeholder values in `app.js` with the same project URL and a browser-safe publishable key:

```js
const SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";
```

Never add a secret or `service_role` key to `app.js`. The publishable key is visible to visitors, so configure Supabase row-level security and table policies before making the site public.

### Run the scraper

From this project folder, run:

```bash
python3 scrape_books.py
```

This rewrites `books.csv` and uploads the 10 records to Supabase if `.env` contains valid credentials.

To import the CSV separately:

```bash
python3 import_books.py
```

### Run the website

Because the page uses `fetch`, serve it over HTTP rather than opening `index.html` directly as a local file:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. The project page is unavailable until valid Supabase credentials are entered and the `books` table permissions are configured.

## Learning

This project demonstrates extracting structured data from HTML with a parser, normalizing scraped values, saving CSV and database representations, retrieving Supabase records from JavaScript, and applying client-side filters.

One technical challenge is handling HTML structure and text formats such as currency symbols and written rating names (`Three`). The scraper targets the site's book-card elements and validates required fields; the browser parses prices and converts written or numeric ratings for filtering and display.

## Limitations and Assistance

- The scraper currently collects only the first 10 books from the website's home page. It does not crawl pagination or individual book pages.
- Price and rating fields are stored in simplified formats; richer product details are not collected.
- The interface does not support sorting, pagination, or adding and deleting books.
- If the source website changes its HTML structure, the scraper may stop finding complete records.
- Supabase credentials and table access policies must be configured manually. A missing or invalid browser key causes the page to show an error instead of book cards.
- The project uses the Python standard library, Supabase REST API, Google Fonts, and locally authored HTML, CSS, and JavaScript.
- No third-party Python packages are required. The source files do not document any tutorials or external code; add any actually used sources before publishing.
- AI assistance was used to draft this README. Add any other AI tools or assistance used during implementation if applicable.
- No project license is included. Choose and add a license before publishing if you want to specify reuse terms.
- Before redistributing collected data, check the source website's current terms and data-use expectations.
