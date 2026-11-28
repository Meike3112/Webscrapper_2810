// Trage hier deine Supabase-Projekt-URL und den Publishable key ein.
// Verwende im Browser niemals einen Secret- oder service_role key.
const SUPABASE_URL = "https://jofslcjrgmmtlzbhvdoj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_JTgGE8suZpin-4eBziVJ8w__a5pvuqA";

const titleSearch = document.querySelector("#title-search");
const ratingFilter = document.querySelector("#rating-filter");
const minimumPrice = document.querySelector("#minimum-price");
const maximumPrice = document.querySelector("#maximum-price");
const bookList = document.querySelector("#book-list");
const statusMessage = document.querySelector("#status-message");
const resultCount = document.querySelector("#result-count");

const ratingValues = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5
};

let books = [];

function showMessage(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
  statusMessage.hidden = false;
}

function parsePrice(value) {
  if (typeof value === "number") return value;
  const cleanedValue = String(value ?? "").replace(/[^\d.-]/g, "");
  const price = Number(cleanedValue);
  return Number.isFinite(price) ? price : null;
}

function parseRating(value) {
  const normalizedValue = String(value ?? "").trim().toLowerCase();
  if (Object.hasOwn(ratingValues, normalizedValue)) {
    return ratingValues[normalizedValue];
  }
  const rating = Number(normalizedValue);
  return Number.isFinite(rating) ? rating : null;
}

function formatPrice(value) {
  const numericPrice = parsePrice(value);
  if (numericPrice === null) return String(value ?? "Preis unbekannt");
  return `£${numericPrice.toFixed(2)}`;
}

function createBookCard(book, index) {
  const item = document.createElement("li");
  item.className = "book-card";
  item.style.animationDelay = `${Math.min(index, 8) * 35}ms`;

  const title = document.createElement("h3");
  title.textContent = book.title || "Ohne Titel";

  const meta = document.createElement("div");
  meta.className = "book-meta";

  const price = document.createElement("span");
  price.className = "book-price";
  price.textContent = formatPrice(book.price);

  const rating = document.createElement("span");
  rating.className = "book-rating";
  const numericRating = parseRating(book.rating);
  if (numericRating !== null && numericRating >= 1 && numericRating <= 5) {
    rating.setAttribute("aria-label", `Bewertung: ${numericRating} von 5 Sternen`);
    rating.textContent = `${"★".repeat(Math.round(numericRating))}${"☆".repeat(5 - Math.round(numericRating))}`;
    const ratingNumber = document.createElement("span");
    ratingNumber.className = "rating-number";
    ratingNumber.textContent = `${numericRating}/5`;
    rating.append(ratingNumber);
  } else {
    rating.textContent = "Keine Bewertung";
  }

  meta.append(price, rating);
  item.append(title, meta);
  return item;
}

function renderBooks() {
  const searchText = titleSearch.value.trim().toLocaleLowerCase();
  const selectedRating = Number(ratingFilter.value) || 0;
  const minimum = minimumPrice.value === "" ? null : Number(minimumPrice.value);
  const maximum = maximumPrice.value === "" ? null : Number(maximumPrice.value);

  const filteredBooks = books.filter((book) => {
    const titleMatches = String(book.title ?? "").toLocaleLowerCase().includes(searchText);
    const rating = parseRating(book.rating);
    const price = parsePrice(book.price);
    const ratingMatches = selectedRating === 0 || (rating !== null && rating >= selectedRating);
    const minimumMatches = minimum === null || (price !== null && price >= minimum);
    const maximumMatches = maximum === null || (price !== null && price <= maximum);
    return titleMatches && ratingMatches && minimumMatches && maximumMatches;
  });

  bookList.replaceChildren(...filteredBooks.map(createBookCard));
  resultCount.textContent = `${filteredBooks.length} ${filteredBooks.length === 1 ? "Buch" : "Bücher"}`;

  if (filteredBooks.length === 0) {
    showMessage(books.length === 0
      ? "Es sind noch keine Bücher in der Sammlung."
      : "Keine Bücher gefunden. Ändere deine Suche oder Filter.");
  } else {
    statusMessage.hidden = true;
  }
}

async function loadBooks() {
  if (SUPABASE_URL.includes("YOUR-PROJECT-REF") || SUPABASE_PUBLISHABLE_KEY.includes("YOUR_")) {
    showMessage("Trage zuerst deine Supabase-Projekt-URL und deinen Publishable key in app.js ein.", true);
    resultCount.textContent = "";
    return;
  }

  const projectUrl = SUPABASE_URL.replace(/\/$/, "");
  const endpoint = `${projectUrl}/rest/v1/books?select=title,price,rating`;

  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error(`Supabase antwortet mit HTTP ${response.status}.`);
    }

    const data = await response.json();
    if (!Array.isArray(data)) {
      throw new Error("Die Antwort enthält keine gültige Bücherliste.");
    }

    books = data;
    renderBooks();
  } catch (error) {
    console.error("Bücher konnten nicht geladen werden:", error);
    bookList.replaceChildren();
    resultCount.textContent = "";
    showMessage("Die Bücher konnten nicht geladen werden. Prüfe URL, Publishable key, Tabellenrechte und Internetverbindung.", true);
  }
}

for (const filter of [titleSearch, ratingFilter, minimumPrice, maximumPrice]) {
  filter.addEventListener("input", renderBooks);
  filter.addEventListener("change", renderBooks);
}

loadBooks();
