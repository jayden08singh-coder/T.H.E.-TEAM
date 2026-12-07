/* ============================================================
   data.js
   The choices shown on each screen. To change a label or an
   emoji, edit it here. No other file needs to change.
   Each option has:
     id    - a short name used by the code
     label - the text students see
     emoji - a placeholder icon (swap for images later)
   ============================================================ */

const categoryOptions = [
  { id: "burgers",  label: "Burgers",         emoji: "🍔" },
  { id: "pizza",    label: "Pizza",           emoji: "🍕" },
  { id: "asian",    label: "Asian Food",      emoji: "🍜" },
  { id: "wraps",    label: "Wraps",           emoji: "🌯" },
  { id: "warm",     label: "Warm Meals",      emoji: "🍲" },
  { id: "drinks",   label: "Drinks & Snacks", emoji: "🧋" }
];

const budgetOptions = [
  { id: "under10",  label: "Under $10",       emoji: "💵" },
  { id: "under15",  label: "Under $15",       emoji: "💰" },
  { id: "flexible", label: "Flexible Budget", emoji: "✨" }
];

const diningOptions = [
  { id: "quick",    label: "Quick & Casual",  emoji: "⚡" },
  { id: "sitdown",  label: "Sit Down Meal",   emoji: "🍽️" },
  { id: "takeout",  label: "Takeout",         emoji: "🥡" }
];


/* ============================================================
   RESTAURANT DATA (Milestone 2/3)
   ------------------------------------------------------------
   Each restaurant uses the same fields:
     id            - short unique name used by the code
     name          - what students see
     categories    - which food category ids it belongs to
     areaNote      - short note about where it is
     description   - one or two friendly sentences
     address       - shown on the card
     exampleItems  - menu items used for budget matching. Each has:
                       name  - item name
                       price - number in dollars, or null if NOT verified
                       note  - optional small note
                       isSnack - true if it is a side/snack, not a full meal
     priceSource   - where the prices came from (so we can re-check them)
     priceNote     - extra price warning shown on the card (or null)
     diningStyles  - dining ids this place really supports
     menuUrl       - link to the menu (or null if not verified)
     websiteUrl    - link to the website (or null if not verified)
     mapsUrl       - Google Maps directions link (built from the address)
     image         - path to a local image, or null to show a placeholder
                     Example: "assets/images/milestones-downtown-markham.jpg"

   RULE: if something is not verified, use null. Never guess.
   Prices were checked on December 2, 2026 and can change.
   ============================================================ */

// Builds a Google Maps directions link. Google Maps uses the
// student's current location as the starting point.
function buildDirectionsUrl(destination) {
  return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(destination);
}

const restaurants = [

  /* ---------------- BURGERS ---------------- */
  {
    id: "milestones",
    name: "Milestones",
    categories: ["burgers"],
    areaNote: "Downtown Markham",
    description: "Upscale-casual restaurant with burgers and a broader sit-down menu.",
    address: "169 Enterprise Boulevard, Unit L109, Markham, ON L6G 0E7",
    exampleItems: [
      { name: "1989 Burger", price: 26.50, note: "Smoked bacon, cheddar, signature sauce", isSnack: false }
    ],
    priceSource: "Official Milestones Downtown Markham menu",
    priceNote: "Mains here are mostly above $20. Check the current menu before you go.",
    diningStyles: ["sitdown", "takeout"],
    menuUrl: "https://milestonesrestaurants.com/menus/downtown-markham",
    websiteUrl: "https://milestonesrestaurants.com/locations/downtown-markham/",
    mapsUrl: buildDirectionsUrl("Milestones, 169 Enterprise Boulevard, Markham, ON L6G 0E7"),
    image: "assets/images/MILESTONES_WEBSITE_2048x2048_1989-BURGER.jpg",
  },

  /* ---------------- PIZZA ---------------- */
  {
    id: "costa-sorrento",
    name: "Costa Sorrento",
    categories: ["pizza"],
    areaNote: "Downtown Markham",
    description: "Italian restaurant serving pizza, pasta and other Italian dishes.",
    address: "179 Enterprise Boulevard, Markham, ON L6G 0E7",
    exampleItems: [
      { name: "Margherita Pizza", price: 24.00, note: "Tomato sauce, fior di latte, basil", isSnack: false }
    ],
    priceSource: "SkipTheDishes listing for this location (not the restaurant's own menu)",
    priceNote: "Prices start around $30.00.",
    diningStyles: ["sitdown", "takeout"],
    menuUrl: "https://www.costasorrento.ca/menu",
    websiteUrl: "https://www.costasorrento.ca",
    mapsUrl: buildDirectionsUrl("Costa Sorrento, 179 Enterprise Boulevard, Markham, ON L6G 0E7"),
    image: "assets/images/amalfi-coast-inspired.jpg",
  },

  /* ---------------- ASIAN FOOD ---------------- */
  {
    id: "bbq-chicken",
    name: "bb.q Chicken",
    categories: ["asian"],
    areaNote: "Downtown Markham",
    description: "Korean fried chicken, wings and sides.",
    address: "8110 Birchmount Road, Units 1 & 2, Markham, ON",
    exampleItems: [
      { name: "Boneless Combo", price: 19.50, note: "Boneless chicken, one side and a soft drink", isSnack: false },
      { name: "Country Chicken Sandwich", price: 13.00, note: "Fried chicken sandwich with pickles", isSnack: false },
      { name: "Fries & Dip", price: 9.00, note: "Side-size snack, not a full meal", isSnack: true }
    ],
    priceSource: "bb.q Chicken Downtown Markham online ordering page (Toast)",
    priceNote: "Prices around $15.00 to $20.00 per person.",
    diningStyles: ["quick", "takeout"],
    menuUrl: "https://toast.app/r/bb-q-chicken-canada-downtown-markham/order",
    websiteUrl: "https://bbqchicken.com/",
    mapsUrl: buildDirectionsUrl("bb.q Chicken, 8110 Birchmount Road, Markham, ON"),
    image: "assets/images/images (3).jpeg",
  },
  {
    id: "big-way-hot-pot",
    name: "Big Way Hot Pot",
    categories: ["asian"],
    areaNote: "Highway 7, Markham (farther from campus than Downtown Markham)",
    description: "Individual hot pot with a choice of broths, meats, seafood, vegetables and more.",
    address: "5284 Highway 7, Unit 3, Markham, ON L3P 1B9",
    exampleItems: [
      { name: "Individual hot pot with your choice of broth", price: null, note: "Pick a broth, then add your ingredients", isSnack: false }
    ],
    priceSource: "No prices found on the official website",
    priceNote: "Prices around $10.00 to $15.00 per person.",
    diningStyles: ["sitdown"],
    menuUrl: "https://www.bigwayhotpot.com/menu",
    websiteUrl: "https://www.bigwayhotpot.com/",
    mapsUrl: buildDirectionsUrl("Big Way Hot Pot, 5284 Highway 7, Unit 3, Markham, ON L3P 1B9"),
    image: "assets/images/687943550cb6afb9c9bf2e5d_9. Tomato Spicy Szechuan Dry M.jpg",
  },

  /* ---------------- WRAPS ---------------- */
  {
    id: "grande-burrito",
    name: "Grande Burrito",
    categories: ["wraps"],
    areaNote: "Downtown Markham",
    description: "Burritos and bowls with customizable fillings.",
    address: "180 Enterprise Boulevard, Markham, ON",
    exampleItems: [
      { name: "Shrimp and Chicken Burrito", price: 14.99, note: "With your choice of toppings", isSnack: false }
    ],
    priceSource: "SkipTheDishes listing for this location (not the restaurant's own menu)",
    priceNote: "Prices can range from $10.00 to $20.00. Confirm it in store.",
    diningStyles: ["quick", "takeout"],
    menuUrl: null,
    websiteUrl: null,
    mapsUrl: buildDirectionsUrl("Grande Burrito, 180 Enterprise Boulevard, Markham, ON"),
    image: "assets/images/images (2).jpeg",
  },

  /* ---------------- WARM MEALS ---------------- */
  {
    id: "popeyes",
    name: "Popeyes Louisiana Kitchen",
    categories: ["warm"],
    areaNote: "Downtown Markham",
    description: "Fried chicken, chicken sandwiches, tenders and sides.",
    address: "169 Enterprise Boulevard, Markham, ON L6G 0E7",
    exampleItems: [
      { name: "Classic Chicken Sandwich", price: null, note: "Price not verified for this location", isSnack: false }
    ],
    priceSource: "Fast Food.",
    priceNote: "Items start around $4.00.",
    diningStyles: ["quick", "takeout"],
    menuUrl: "https://www.popeyeschicken.ca/menu",
    websiteUrl: "https://www.popeyeschicken.ca/",
    mapsUrl: buildDirectionsUrl("Popeyes Louisiana Kitchen, 169 Enterprise Boulevard, Markham, ON L6G 0E7"),
    image: "assets/images/images.jpeg",
  },

  /* ---------------- DRINKS & SNACKS ---------------- */
  {
    id: "chatime",
    name: "Chatime",
    categories: ["drinks"],
    areaNote: "Downtown Markham",
    description: "Bubble tea and other drinks.",
    address: "169 Enterprise Boulevard, Unit L106, Markham, ON L6G 1B3",
    exampleItems: [
      { name: "Chatime Pearl Milk Tea", price: null, note: "Best-seller listed for this location", isSnack: false }
    ],
    priceSource: "Could not verify prices for this location",
    priceNote: "Prices up to $20.00.",
    diningStyles: ["quick", "takeout"],
    menuUrl: "https://chatime.ca/menu-category/trending-8/",
    websiteUrl: "https://www.chatime.ca",
    mapsUrl: buildDirectionsUrl("Chatime, 169 Enterprise Boulevard, Unit L106, Markham, ON"),
    image: "assets/images/1.chatime-225x300.webp",
  },
  {
    id: "demetres",
    name: "Demetres Desserts",
    categories: ["drinks"],
    areaNote: "Downtown Markham",
    description: "Waffles, crepes, ice cream and other desserts.",
    address: "180 Enterprise Boulevard, Markham, ON",
    exampleItems: [
      { name: "Crepes & Waffles", price: null, note: "See the Crepes & Waffles section of the menu", isSnack: false }
    ],
    priceSource: "No prices shown on the official menu page",
    priceNote: "Pricing around $20.00.",
    diningStyles: ["sitdown", "takeout"],
    menuUrl: "https://demetres.com/menu",
    websiteUrl: "https://demetres.com/locations/downtown-markham",
    mapsUrl: buildDirectionsUrl("Demetres, 180 Enterprise Boulevard, Markham, ON"),
    image: "assets/images/demetres-downtown-markham.webp",
  }
];
