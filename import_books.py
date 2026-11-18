import csv
import json
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def read_env(path):
    values = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            name, value = line.split("=", 1)
            values[name.strip()] = value.strip()
    return values


folder = Path(__file__).parent
settings = read_env(folder / ".env")
url = settings["SUPABASE_URL"].rstrip("/") + "/rest/v1/books"
api_key = settings["SUPABASE_KEY"]

with (folder / "books.csv").open(newline="", encoding="utf-8-sig") as csv_file:
    books = list(csv.DictReader(csv_file))

request = Request(
    url,
    data=json.dumps(books).encode("utf-8"),
    headers={
        "apikey": api_key,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
    },
    method="POST",
)

try:
    with urlopen(request, timeout=20) as response:
        print(f"Import erfolgreich. HTTP-Status: {response.status}")
        print(f"{len(books)} Bücher wurden an Supabase gesendet.")
except HTTPError as error:
    print(f"Supabase meldet einen Fehler: HTTP {error.code}")
    print(error.read().decode("utf-8", errors="replace"))
except (URLError, TimeoutError) as error:
    print(f"Verbindung fehlgeschlagen: {error}")