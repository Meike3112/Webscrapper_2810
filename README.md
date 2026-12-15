# Book Finder

## Purpose

Book Finder is a small web application that displays a collection of books and lets users filter it by title, minimum rating, and price range. The project also includes a Python web scraper that collects book data and a Supabase import workflow.

## Data Collection

The initial data comes from [Books to Scrape](https://books.toscrape.com/), a website made for learning web scraping. `scrape_books.py` downloads the site's home page with Python's standard library, parses the book title, price, and star rating, writes the first 10 books to `books.csv`, and optionally sends the same records to Supabase.

`import_books.py` is an alternative import script that reads the existing `books.csv` file and sends its rows to Supabase.

## Data Persistence

**What I store**

I store the scraped book data in two places. The data includes the book `title`, `price`, and `rating`. I use the title to identify and search books, the price to filter by minimum and maximum price, and the rating to filter by minimum rating.

**Where I store it**

The `books.csv` file is a local CSV backup containing the scraped records. `scrape_books.py` creates this file and `import_books.py` can use it as input.

The `books` table in Supabase stores the same records as structured data. It contains matching fields for `title`, `price`, and `rating`.

**Why I store it**

The CSV file provides a simple backup and makes it possible to test or import the data without repeatedly scraping the source website.

I use Supabase as a central database so the browser can retrieve the book collection through the Supabase REST API. This allows the website to filter the books dynamically and keeps Supabase as the persistent source of the records.

**Data flow**

- `scrape_books.py` creates `books.csv`.
- `scrape_books.py` can upload the records directly to the Supabase `books` table.
- `import_books.py` can import `books.csv` into the Supabase `books` table.
- The browser retrieves the records from the Supabase `books` table.

The browser processes the filters locally. I do not store personal user data. The data comes from the learning website "Books to Scrape".

## User Interaction

Open the web page in a browser and use the search panel:

- Enter part of a title in **Buchtitel**.
- Select a minimum rating.
- Set a minimum and/or maximum price.
- View the matching book cards and the number of results.

All filters are applied directly in the browser; no account or login is required.

![The website with a title, rating, and minimum-price filter applied](assets/user-interaction.png)

## Setup

### Prerequisites

- Python 3
- A Supabase project
- A browser

No third-party Python packages are required. The Python scripts use modules from the standard library.

### Installation

After cloning the repository, open the project folder in a terminal:

```bash
cd Webscrapper_2810
```

Then follow this setup order:

1. Install Python 3.
2. Create a Supabase project.
3. Create the `books` table described below.
4. Configure `.env` for the Python scripts.
5. Configure `app.js` with browser-safe Supabase credentials.
6. Run the scraper or import the existing CSV file.
7. Start the website locally.

### Supabase configuration

Create a `books` table in Supabase with at least these columns:

| Column | Suggested type |
| --- | --- |
| `title` | `text` |
| `price` | `text` |
| `rating` | `text` |

The scraper and CSV keep the source values unchanged, for example `£51.77` for `price` and `Three` for `rating`. The browser converts these text values to numbers for filtering.

![The Supabase books table populated with the scraped book records](assets/supabase-books-table.png)

Make `title` unique if you want the scraper's upsert behavior to work correctly. In Supabase, also make sure the browser key can read the table and the key used by the import script can insert or update records.

Copy `.env.example` to `.env` in this project folder, then fill in the values:

```env
SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
SUPABASE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

![The Supabase project dashboard with the Project URL and Publishable key](assets/supabase-project-api.png)

`SUPABASE_KEY` is used by the local Python import scripts. Use a publishable key with appropriately configured table policies where possible. If imports require a privileged key, keep it only in the ignored local `.env`; never put it in browser code or commit it. The browser uses its own publishable key and should have only the access allowed by your Supabase policies.

The `.env` file is ignored by Git and must not be committed. If the `.env` credentials are missing or invalid, the Python scripts cannot upload or update the `books` table.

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

`import_books.py` is intended for a one-time import into an empty Supabase `books` table. It inserts rows from `books.csv`. If the table already contains a matching title and `title` has a unique constraint, the import fails. To refresh existing records from Books to Scrape, run `python3 scrape_books.py`, which updates existing rows and inserts new ones based on the title.

### Run the website

Because the page uses `fetch`, serve it over HTTP rather than opening `index.html` directly as a local file:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. The project page is unavailable until valid Supabase credentials are entered and the `books` table permissions are configured.

## Learning

As in my previous project, I started this project with no prior programming experience and used VS Code AI assistance to understand unfamiliar concepts and build the application step by step.

### What I learned

I discovered that web scraping involves retrieving HTML from a website and extracting structured information. In this project, Python requests the “Books to Scrape” website and identifies HTML elements and CSS classes to collect book titles, prices, and ratings.

I also gained a better understanding of how data moves through an application: `scrape_books.py` collects the records, `books.csv` provides a local backup, and Supabase stores the data for the website. Python imports or updates the records through the Supabase API, while JavaScript retrieves them and applies the filters in the browser.

I learned that the application must be tested as a complete data flow. Because `app.js` retrieves data with `fetch`, opening `index.html` directly was not sufficient. I served the page locally with `python3 -m http.server 8000`, opened `http://localhost:8000`, and checked the Python output, Supabase table, and browser console when data was missing or displayed incorrectly.

### Challenges and solutions

- **Working with inconsistent text formats:** The website stores ratings as words such as `Three`, while the filtering logic needs numerical values. Prices also contain currency symbols. I handled prices and ratings in `app.js` with parsing functions that remove irrelevant characters and convert written ratings into numbers. The scraper additionally validates that each record contains a title, price, and rating before it is added to the result.
- **Separating scraping from importing:** I decided to give the two scripts distinct responsibilities instead of requiring every run to perform both tasks. `scrape_books.py` downloads the website, extracts the first 10 books, writes `books.csv`, and uploads the records to Supabase. `import_books.py` reads an existing CSV and sends those records to Supabase. This makes updating the source data and reimporting a local backup independent workflows.

## Limitations and Assistance

- The scraper currently collects only the first 10 books from the website's home page. It does not crawl pagination or individual book pages.
- Price and rating fields are stored in simplified formats; richer product details are not collected.
- The interface does not support sorting, pagination, or adding and deleting books.
- If the source website changes its HTML structure, the scraper may stop finding complete records.
- Supabase credentials and table access policies must be configured manually. A missing or invalid browser key causes the page to show an error instead of book cards.
- The Supabase project is currently intended for a Free Plan project. Supabase may pause a Free Plan project after about seven days with insufficient database activity. A paused project cannot serve the REST API or database to the website until it is manually restored from the Supabase Dashboard. Data and configuration can be restored within one year after pausing, but paid projects are not paused for inactivity.
- Free Plan projects do not include scheduled automatic backups. The local `books.csv` file is therefore useful as an additional export, but it does not replace live database backups or regular Supabase data exports.
- The project uses the Python standard library, Supabase REST API, Google Fonts, and locally authored HTML, CSS, and JavaScript.
- No third-party Python packages are required.
- I used VS Code AI assistance to develop and document the project. The AI helped explain programming concepts, identify and solve errors, and create the initial text for the README.
- No project license is included. Choose and add a license before publishing if you want to specify reuse terms.
- Before redistributing collected data, check the source website's current terms and data-use expectations.
