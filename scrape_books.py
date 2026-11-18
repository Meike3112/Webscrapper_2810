"""Scrape the first 10 books, save books.csv, and upload them to Supabase."""

import csv
import json
from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


URL = "https://books.toscrape.com/"
BOOK_LIMIT = 10
PROJECT_FOLDER = Path(__file__).parent
CSV_PATH = PROJECT_FOLDER / "books.csv"
ENV_PATH = PROJECT_FOLDER / ".env"


class BookParser(HTMLParser):
    """Extract book cards using only Python's standard library."""

    def __init__(self):
        super().__init__()
        self.books = []
        self.current = None
        self.capture_price = False
        self.price_parts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()

        if tag == "article" and "product_pod" in classes:
            self.current = {"title": "", "price": "", "rating": ""}
            return

        if self.current is None:
            return

        if tag == "a" and attrs.get("title"):
            self.current["title"] = attrs["title"]
        elif tag == "p" and "price_color" in classes:
            self.capture_price = True
            self.price_parts = []
        elif tag == "p" and "star-rating" in classes:
            self.current["rating"] = next(
                (name for name in classes if name != "star-rating"), "Unknown"
            )

    def handle_data(self, data):
        if self.capture_price:
            self.price_parts.append(data)

    def handle_endtag(self, tag):
        if tag == "p" and self.capture_price:
            self.current["price"] = "".join(self.price_parts).strip()
            self.capture_price = False
        elif tag == "article" and self.current is not None:
            self.books.append(self.current)
            self.current = None


def read_env(path):
    """Read the two key/value settings from .env without an extra package."""
    values = {}
    if not path.is_file():
        return values

    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            name, value = line.split("=", 1)
            values[name.strip()] = value.strip().strip("\"'")
    return values


def upload_to_supabase(books):
    settings = read_env(ENV_PATH)
    project_url = settings.get("SUPABASE_URL", "").rstrip("/")
    api_key = settings.get("SUPABASE_KEY", "")

    if not project_url or not api_key:
        print("Supabase-Import übersprungen: SUPABASE_URL oder SUPABASE_KEY fehlt in .env.", file=sys.stderr)
        return False

    request = Request(
        f"{project_url}/rest/v1/books?on_conflict=title",
        data=json.dumps(books).encode("utf-8"),
        headers={
            "apikey": api_key,
            "Content-Type": "application/json",
            "Prefer": "resolution=merge-duplicates,return=minimal",
        },
        method="POST",
    )

    try:
        with urlopen(request, timeout=20) as response:
            print(f"Supabase-Import erfolgreich (HTTP {response.status}): {len(books)} Bücher.")
            return True
    except HTTPError as error:
        print(f"Supabase meldet HTTP {error.code}:", file=sys.stderr)
        print(error.read().decode("utf-8", errors="replace"), file=sys.stderr)
    except (URLError, TimeoutError) as error:
        print(f"Verbindung zu Supabase fehlgeschlagen: {error}", file=sys.stderr)

    return False


def main():
    request = Request(URL, headers={"User-Agent": "Mozilla/5.0 (compatible; LearningScraper/1.0)"})

    try:
        with urlopen(request, timeout=20) as response:
            html = response.read()
    except (HTTPError, URLError, TimeoutError) as error:
        print(f"Could not download the page: {error}", file=sys.stderr)
        return 1

    parser = BookParser()
    parser.feed(html.decode("utf-8", errors="replace"))
    books = [
        book for book in parser.books
        if book["title"] and book["price"] and book["rating"]
    ][:BOOK_LIMIT]

    if not books:
        print("No books found. The website structure may have changed.", file=sys.stderr)
        return 1

    with CSV_PATH.open("w", newline="", encoding="utf-8-sig") as csv_file:
        writer = csv.DictWriter(csv_file, fieldnames=["title", "price", "rating"])
        writer.writeheader()
        writer.writerows(books)

    print(f"Saved {len(books)} books to {CSV_PATH.name}")
    return 0 if upload_to_supabase(books) else 1


if __name__ == "__main__":
    raise SystemExit(main())
