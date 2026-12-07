/* ============================================================
   main.js
   Controls which screen is visible, builds the option cards,
   remembers what the student picked, and finds a restaurant.
   Restaurant information lives in data.js (not here).
   ============================================================ */

/* ---------- 1. Saved choices ---------- */
// Starts empty. Each value is filled in when the student picks a card.
const userChoices = {
  category: null,
  budget: null,
  dining: null
};

// Remembers the current list of recommendations and which one is showing
const matchState = {
  list: [],        // each item: { restaurant, missing: [] }
  index: 0,        // which one is on screen
  isExact: true    // true when every choice matched
};

/* ---------- 2. Grab the page elements we need ---------- */
const screens = {
  welcome:  document.getElementById("screen-welcome"),
  category: document.getElementById("screen-category"),
  budget:   document.getElementById("screen-budget"),
  dining:   document.getElementById("screen-dining"),
  results:  document.getElementById("screen-results")
};

const progressBar = document.getElementById("progress");
const progressDots = document.querySelectorAll(".progress-dot");

const categoryContinue = document.getElementById("category-continue");
const budgetContinue   = document.getElementById("budget-continue");
const diningContinue   = document.getElementById("dining-continue");

const resultsCounter = document.getElementById("results-counter");
const prefChips      = document.getElementById("pref-chips");
const resultsNotice  = document.getElementById("results-notice");
const restaurantCard = document.getElementById("restaurant-card");
const tryAnotherButton = document.getElementById("try-another-button");
const singleNote       = document.getElementById("single-note");

/* ---------- 3. Show one screen at a time ---------- */
function showScreen(screenName) {
  // Hide every screen, then show only the one we asked for
  for (const name in screens) {
    screens[name].classList.remove("active");
  }
  screens[screenName].classList.add("active");

  updateProgress(screenName);

  // Jump back to the top of the page so the new screen is in view
  window.scrollTo({ top: 0 });
}

// Lights up the progress dots (hidden on the welcome screen)
function updateProgress(screenName) {
  const stepNumbers = { welcome: 0, category: 1, budget: 2, dining: 3, results: 3 };
  const currentStep = stepNumbers[screenName];

  progressBar.classList.toggle("visible", currentStep > 0);

  progressDots.forEach(function (dot, index) {
    dot.classList.toggle("filled", index < currentStep);
  });
}

/* ---------- 4. Build the option cards ---------- */
// Creates one card per option and puts them in the container.
// choiceKey is the name in userChoices (category, budget, or dining).
function buildCards(containerId, options, choiceKey, continueButton) {
  const container = document.getElementById(containerId);

  options.forEach(function (option) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "option-card";
    card.dataset.id = option.id;
    card.setAttribute("aria-pressed", "false");
    card.innerHTML =
      '<span class="option-emoji" aria-hidden="true">' + option.emoji + "</span>" +
      '<span class="option-label">' + option.label + "</span>";

    card.addEventListener("click", function () {
      selectCard(container, card, choiceKey, option, continueButton);
    });

    container.appendChild(card);
  });
}

// Runs when a card is clicked: marks it selected and saves the choice
function selectCard(container, clickedCard, choiceKey, option, continueButton) {
  // Remove the highlight from the other cards in this group
  container.querySelectorAll(".option-card").forEach(function (card) {
    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");
  });

  // Highlight the clicked card
  clickedCard.classList.add("selected");
  clickedCard.setAttribute("aria-pressed", "true");

  // Save the choice (we keep the whole option so we have the label later)
  userChoices[choiceKey] = option;

  // The student has chosen something, so Continue can be used
  continueButton.disabled = false;
}

/* ---------- 5. Matching logic ---------- */
// Budget limits in dollars. null means "no limit".
const budgetLimits = {
  under10: 10,
  under15: 15,
  flexible: null
};

// Looks up the display label for an id, e.g. "quick" -> "Quick & Casual"
function getLabel(options, id) {
  const found = options.find(function (option) {
    return option.id === id;
  });
  return found ? found.label : id;
}

// Does the restaurant support the chosen dining style?
function matchesDining(restaurant, diningId) {
  return restaurant.diningStyles.includes(diningId);
}

// Returns the example items that fit the budget (verified prices only).
// Flexible budget accepts everything, even items with no verified price.
function getBudgetItems(restaurant, budgetId) {
  const limit = budgetLimits[budgetId];

  if (limit === null) {
    return restaurant.exampleItems;
  }

  return restaurant.exampleItems.filter(function (item) {
    // Only count items with a verified price that is below the limit
    return item.price !== null && item.price < limit;
  });
}

function matchesBudget(restaurant, budgetId) {
  return getBudgetItems(restaurant, budgetId).length > 0;
}

// Picks which example item to show on the card.
// Prefers a full meal over a snack, and the most filling (highest price) item.
function pickItemToShow(restaurant, budgetId) {
  const items = getBudgetItems(restaurant, budgetId).slice();
  if (items.length === 0) {
    return restaurant.exampleItems[0]; // closest-match case: show the first item
  }
  if (budgetLimits[budgetId] === null) {
    return items[0]; // flexible: show the featured (first) item
  }
  items.sort(function (a, b) {
    if (a.isSnack !== b.isSnack) {
      return a.isSnack ? 1 : -1;
    }
    return b.price - a.price;
  });
  return items[0];
}

// Main matching function. Steps:
//  1. Keep restaurants in the chosen food category.
//  2. Keep the ones that match BOTH dining style and budget (exact matches).
//  3. If none, keep the ones that match the most choices (closest matches).
function findMatches() {
  const category = userChoices.category.id;
  const budget   = userChoices.budget.id;
  const dining   = userChoices.dining.id;

  const inCategory = restaurants.filter(function (restaurant) {
    return restaurant.categories.includes(category);
  });

  // Work out what each restaurant is missing
  const checked = inCategory.map(function (restaurant) {
    const missing = [];
    if (!matchesDining(restaurant, dining)) { missing.push("dining"); }
    if (!matchesBudget(restaurant, budget)) { missing.push("budget"); }
    return { restaurant: restaurant, missing: missing };
  });

  const exact = checked.filter(function (entry) {
    return entry.missing.length === 0;
  });

  if (exact.length > 0) {
    return { list: exact, isExact: true };
  }

  // No exact match: keep the restaurants that miss the fewest choices
  const fewestMissing = Math.min.apply(null, checked.map(function (entry) {
    return entry.missing.length;
  }));
  const closest = checked.filter(function (entry) {
    return entry.missing.length === fewestMissing;
  });

  return { list: closest, isExact: false };
}

// Explains in plain words what could not be matched for one restaurant
function explainMissing(entry) {
  const restaurant = entry.restaurant;
  const parts = [];

  if (entry.missing.includes("dining")) {
    const styles = restaurant.diningStyles.map(function (id) {
      return getLabel(diningOptions, id);
    });
    parts.push(
      restaurant.name + " doesn't list \"" + userChoices.dining.label + "\". It offers: " +
      styles.join(", ") + "."
    );
  }

  if (entry.missing.includes("budget")) {
    const hasVerifiedPrice = restaurant.exampleItems.some(function (item) {
      return item.price !== null;
    });
    if (hasVerifiedPrice) {
      parts.push(
        "The menu item we checked at " + restaurant.name + " costs more than \"" +
        userChoices.budget.label + "\"."
      );
    } else {
      parts.push(
        "We couldn't verify a price at " + restaurant.name + ", so we can't say it fits \"" +
        userChoices.budget.label + "\"."
      );
    }
  }

  return parts.join(" ");
}

/* ---------- 6. Show the results screen ---------- */
// Small helper: creates an element with a class and optional text
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) { element.className = className; }
  if (text) { element.textContent = text; }
  return element;
}

function formatPrice(price) {
  return "$" + price.toFixed(2);
}

// Runs when the student clicks Continue on the dining screen
function showResults() {
  const result = findMatches();
  matchState.list = result.list;
  matchState.isExact = result.isExact;
  matchState.index = 0;

  showScreen("results");
  renderResults();

  // Handy for testing: open the browser console to see this
  console.log("Choices:", userChoices.category.label, "|", userChoices.budget.label, "|", userChoices.dining.label);
  console.log("Matches:", matchState.list.map(function (entry) { return entry.restaurant.name; }), "exact:", matchState.isExact);
}

// Draws the preference chips, notice, counter, and restaurant card
function renderResults() {
  renderPreferenceChips();

  const entry = matchState.list[matchState.index];

  if (!entry) {
    // Safety net: should not happen, but never leave the student stuck
    restaurantCard.innerHTML = "";
    restaurantCard.appendChild(makeElement("p", "", "We don't have a restaurant for this category yet. Try Change Preferences."));
    resultsNotice.hidden = true;
    tryAnotherButton.hidden = true;
    return;
  }

  // Counter text
  const total = matchState.list.length;
  if (total > 1) {
    resultsCounter.textContent = "Match " + (matchState.index + 1) + " of " + total;
  } else {
    resultsCounter.textContent = matchState.isExact
      ? "Here's a spot that fits your choices."
      : "We found one close match.";
  }

  // Notice for non-exact matches
  if (matchState.isExact) {
    resultsNotice.hidden = true;
  } else {
    resultsNotice.innerHTML = "";
    resultsNotice.appendChild(makeElement("strong", "", "Closest match, not a perfect one"));
    resultsNotice.appendChild(makeElement("p", "", explainMissing(entry)));
    resultsNotice.appendChild(makeElement("p", "", "Tip: try Flexible Budget or a different dining style to see more options."));
    resultsNotice.hidden = false;
  }

  // Try Another only makes sense with more than one match
  tryAnotherButton.hidden = total <= 1;
  singleNote.hidden = total > 1;

  renderRestaurantCard(entry.restaurant);
}

// Shows the student's three choices as small chips
function renderPreferenceChips() {
  prefChips.innerHTML = "";
  [userChoices.category, userChoices.budget, userChoices.dining].forEach(function (choice) {
    const chip = makeElement("span", "pref-chip");
    chip.appendChild(makeElement("span", "", choice.emoji));
    chip.appendChild(makeElement("span", "", choice.label));
    prefChips.appendChild(chip);
  });
}

// Builds the restaurant card
function renderRestaurantCard(restaurant) {
  restaurantCard.innerHTML = "";

  // --- Image area (placeholder unless the restaurant has a local image) ---
  const imageArea = makeElement("div", "card-image");
  const placeholder = makeElement("span", "card-image-placeholder", userChoices.category.emoji);
  placeholder.setAttribute("aria-hidden", "true");
  imageArea.appendChild(placeholder);

  if (restaurant.image) {
    const photo = document.createElement("img");
    photo.src = restaurant.image;
    photo.alt = "Photo of " + restaurant.name;
    // If the file is missing or the name is wrong, keep the placeholder
    photo.addEventListener("error", function () { photo.remove(); });
    imageArea.appendChild(photo);
  }
  restaurantCard.appendChild(imageArea);

  // --- Text area ---
  const body = makeElement("div", "card-body");
  body.appendChild(makeElement("h3", "card-title", restaurant.name));
  body.appendChild(makeElement("p", "card-area", restaurant.areaNote));
  body.appendChild(makeElement("p", "card-description", restaurant.description));

  const details = makeElement("dl", "card-details");
  addDetail(details, "Address", restaurant.address);

  // Example menu item and its price
  const item = pickItemToShow(restaurant, userChoices.budget.id);
  const priceText = item.price !== null ? formatPrice(item.price) : "Check current menu";
  let itemText = item.name + " (" + priceText + ")";
  addDetail(details, "Example item", itemText);
  if (item.note) {
    addDetail(details, "About it", item.note);
  }
  if (restaurant.priceNote) {
    addDetail(details, "Price info", restaurant.priceNote);
  }

  // Dining options
  const styles = restaurant.diningStyles.map(function (id) {
    return getLabel(diningOptions, id);
  });
  addDetail(details, "Dining options", styles.join(", "));
  body.appendChild(details);

  // --- Links: Directions always, menu/website only when verified ---
  const links = makeElement("div", "card-links");
  links.appendChild(makeLink("Directions", restaurant.mapsUrl, "btn btn-primary"));
  if (restaurant.menuUrl) {
    links.appendChild(makeLink("View Menu", restaurant.menuUrl, "btn btn-secondary"));
  }
  if (restaurant.websiteUrl) {
    links.appendChild(makeLink("Website", restaurant.websiteUrl, "btn btn-secondary"));
  }
  body.appendChild(links);

  restaurantCard.appendChild(body);
}

// Adds one "label: value" row to the details list
function addDetail(list, label, value) {
  const row = makeElement("div", "detail-row");
  row.appendChild(makeElement("dt", "", label));
  row.appendChild(makeElement("dd", "", value));
  list.appendChild(row);
}

// Makes a link that looks like a button and opens in a new tab
function makeLink(text, url, className) {
  const link = makeElement("a", className, text);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

/* ---------- 7. Button actions ---------- */
// Welcome -> Category
document.getElementById("find-food-button").addEventListener("click", function () {
  showScreen("category");
});

// Logo takes you back to the welcome page
document.getElementById("logo-button").addEventListener("click", function () {
  showScreen("welcome");
});

// Category screen
document.getElementById("category-back").addEventListener("click", function () {
  showScreen("welcome");
});
categoryContinue.addEventListener("click", function () {
  showScreen("budget");
});

// Budget screen
document.getElementById("budget-back").addEventListener("click", function () {
  showScreen("category");
});
budgetContinue.addEventListener("click", function () {
  showScreen("dining");
});

// Dining screen
document.getElementById("dining-back").addEventListener("click", function () {
  showScreen("budget");
});
diningContinue.addEventListener("click", function () {
  showResults();
});

// Results screen: Try Another shows the next match (wraps back to the first)
tryAnotherButton.addEventListener("click", function () {
  matchState.index = (matchState.index + 1) % matchState.list.length;
  renderResults();
  window.scrollTo({ top: 0 });
});

// Results screen: Change Preferences goes back to the first question.
// The student's picks stay highlighted so they can change just one.
document.getElementById("change-prefs-button").addEventListener("click", function () {
  showScreen("category");
});

// Results screen: Start Over clears everything
document.getElementById("start-over-button").addEventListener("click", resetAll);

/* ---------- 8. Start over ---------- */
function resetAll() {
  userChoices.category = null;
  userChoices.budget = null;
  userChoices.dining = null;

  matchState.list = [];
  matchState.index = 0;
  matchState.isExact = true;

  // Clear highlights and lock the Continue buttons again
  document.querySelectorAll(".option-card").forEach(function (card) {
    card.classList.remove("selected");
    card.setAttribute("aria-pressed", "false");
  });
  categoryContinue.disabled = true;
  budgetContinue.disabled = true;
  diningContinue.disabled = true;

  showScreen("welcome");
}

/* ---------- 9. Start the page ---------- */
buildCards("category-options", categoryOptions, "category", categoryContinue);
buildCards("budget-options",   budgetOptions,   "budget",   budgetContinue);
buildCards("dining-options",   diningOptions,   "dining",   diningContinue);
showScreen("welcome");
