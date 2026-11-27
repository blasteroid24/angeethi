/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SINGLE SOURCE OF TRUTH FOR CONTENT
 *  Reskin the whole site for a new client by editing this file only.
 *  Everything here is fictional placeholder content.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type DishKind =
  | "galouti"
  | "tikka"
  | "curry"
  | "raan"
  | "dal"
  | "naan"
  | "dessert"
  | "mocktail";

export interface Course {
  id: string;
  name: string;
  description: string;
  price: number;
  veg: boolean;
  /** Which procedural dish the 3D table renders for this course. */
  kind: DishKind;
  /** Accent colours used by the procedural dish shader. */
  palette: { base: string; accent: string };
}

export interface TastingCourse {
  name: string;
  note: string;
  wine: string;
  mocktail: string;
}

export interface Review {
  quote: string;
  name: string;
  context: string;
}

export interface DiningTable {
  id: string;
  label: string;
  seats: number;
  kind: "two" | "four" | "six" | "counter";
  /** Position on the 3D floor plan (metres, plan-local x/z). */
  position: [number, number];
  /** Y-rotation in radians. */
  rotation?: number;
  note: string;
}

export interface DayHours {
  /** 0 = Sunday … 6 = Saturday (JS Date#getDay) */
  day: number;
  label: string;
  open: string | null;
  close: string | null;
}

export const site = {
  name: "ANGEETHI",
  fullName: "ANGEETHI Fire Kitchen",
  tagline: "Everything tastes better with a little fire.",
  description:
    "A modern Indian kitchen built around live fire. Charcoal, clay and copper — an eight-course journey along one long table.",
  url: "https://angeethi.example",
  cuisine: ["Indian", "Modern Indian", "Grill"],
  priceRange: "₹₹₹",

  contact: {
    address: "22 Civil Lines, Your City",
    streetAddress: "22 Civil Lines",
    locality: "Your City",
    country: "IN",
    phone: "+91 98000 00000",
    phoneHref: "tel:+919800000000",
    email: "hello@angeethi.example",
    directionsHref: "https://www.google.com/maps/search/?api=1&query=22+Civil+Lines",
    instagram: "@angeethi.firekitchen",
  },

  hours: [
    { day: 1, label: "Monday", open: null, close: null },
    { day: 2, label: "Tuesday", open: "19:00", close: "23:30" },
    { day: 3, label: "Wednesday", open: "19:00", close: "23:30" },
    { day: 4, label: "Thursday", open: "19:00", close: "23:30" },
    { day: 5, label: "Friday", open: "19:00", close: "23:30" },
    { day: 6, label: "Saturday", open: "19:00", close: "23:30" },
    { day: 0, label: "Sunday", open: "19:00", close: "23:30" },
  ] satisfies DayHours[],
  hoursSummary: "Tue – Sun · 7:00 PM – 11:30 PM",
  closedNote: "Closed on Mondays",

  currency: "₹",

  /** The long-table tracking shot. Order = order along the table. */
  courses: [
    {
      id: "galouti",
      name: "Smoked Beetroot Galouti",
      description: "Melting beetroot patties, clove smoke, a whisper of rose.",
      price: 520,
      veg: true,
      kind: "galouti",
      palette: { base: "#6e1630", accent: "#7fa35a" },
    },
    {
      id: "paneer-tikka",
      name: "Angeethi Paneer Tikka",
      description: "Hung-curd marinade, blistered over coals, charred pepper.",
      price: 580,
      veg: true,
      kind: "tikka",
      palette: { base: "#e7b265", accent: "#4f7a2c" },
    },
    {
      id: "butter-chicken",
      name: "Coal-Fired Butter Chicken",
      description: "Tandoor-kissed chicken in smoked tomato makhani.",
      price: 740,
      veg: false,
      kind: "curry",
      palette: { base: "#c4501b", accent: "#f6e4c6" },
    },
    {
      id: "slow-raan",
      name: "Slow Raan",
      description: "Leg of lamb, twelve hours in clay, finished on open flame.",
      price: 1450,
      veg: false,
      kind: "raan",
      palette: { base: "#5a2412", accent: "#d9a441" },
    },
    {
      id: "black-dal",
      name: "Black Dal (18 hours)",
      description: "Whole urad simmered overnight on dying embers. Butter. Patience.",
      price: 560,
      veg: true,
      kind: "dal",
      palette: { base: "#2e160c", accent: "#f3e3c8" },
    },
    {
      id: "tandoor-kulcha",
      name: "Tandoor Kulcha",
      description: "Slapped onto clay walls, blistered, brushed with ghee.",
      price: 240,
      veg: true,
      kind: "naan",
      palette: { base: "#e8c48b", accent: "#3b2414" },
    },
    {
      id: "jalebi-rabri",
      name: "Smoked Jalebi & Rabri",
      description: "Crisp saffron spirals over cardamom-smoked reduced milk.",
      price: 420,
      veg: true,
      kind: "dessert",
      palette: { base: "#f08a1c", accent: "#f4e6c8" },
    },
    {
      id: "jaljeera",
      name: "Smoked Jaljeera",
      description: "Roasted cumin, black salt, tamarind — under a cloud of smoke.",
      price: 320,
      veg: true,
      kind: "mocktail",
      palette: { base: "#6f6a23", accent: "#9ccf6a" },
    },
  ] satisfies Course[],

  tasting: {
    title: "The Chef’s Fire",
    pricePerHead: 3800,
    winePairing: 2600,
    mocktailPairing: 1400,
    note: "Seven courses. Around two and a half hours. Dietary changes with 24 hours’ notice.",
    courses: [
      {
        name: "Ember Amuse",
        note: "Coal-roasted makhana, smoked salt, curry-leaf ash.",
        wine: "Brut sparkling, chilled hard",
        mocktail: "Kokum & tonic",
      },
      {
        name: "Beetroot Galouti",
        note: "Clove smoke, rose, crisp lotus root.",
        wine: "Dry rosé",
        mocktail: "Hibiscus shrub",
      },
      {
        name: "Paneer, Pepper & Char",
        note: "Hung curd, blistered peppers, mint ash.",
        wine: "Aromatic white",
        mocktail: "Green mango panna",
      },
      {
        name: "Tandoor Prawn",
        note: "Ajwain butter, burnt lime.",
        wine: "Mineral white",
        mocktail: "Smoked lemon soda",
      },
      {
        name: "Slow Raan",
        note: "Twelve hours in clay, bone-marrow jus.",
        wine: "Spiced red",
        mocktail: "Charred plum & star anise",
      },
      {
        name: "Dal, Kulcha, Butter",
        note: "Eighteen hours. The heart of the kitchen.",
        wine: "Light red, slightly chilled",
        mocktail: "Masala chaas",
      },
      {
        name: "Jalebi & Rabri",
        note: "Saffron spirals, cardamom smoke.",
        wine: "Late-harvest sweet white",
        mocktail: "Smoked jaljeera",
      },
    ] satisfies TastingCourse[],
  },

  /** Pinned callouts in “The Fire”. Numbers are illustrative only. */
  fireCallouts: [
    { value: "4 hrs", label: "Charcoal lit hours before service", target: "coals" },
    { value: "480°C", label: "Inside the tandoor at full roar", target: "tandoor" },
    { value: "90 sec", label: "On the skewer, turned by hand", target: "skewers" },
  ],

  statement: "Fire is the first ingredient. Everything else is a conversation with it.",

  ambience: [
    "Low brass light. Long shadows.",
    "One long table. Strangers become guests.",
    "The kitchen has no door. Only heat.",
  ],

  reviews: [
    {
      quote: "The smoke arrives before the food does — and somehow it’s the best part.",
      name: "Fictional Diner",
      context: "First visit",
    },
    {
      quote: "Eighteen hours of dal. I understood every one of them.",
      name: "Imaginary Food Writer",
      context: "Weekend column",
    },
    {
      quote: "Dinner as theatre, without a single false note. Book the counter.",
      name: "A Made-up Regular",
      context: "Eleventh visit",
    },
  ] satisfies Review[],

  /** Pick-your-table floor plan. Coordinates are plan-local metres. */
  tables: [
    { id: "t2-a", label: "Window Two", seats: 2, kind: "two", position: [-3.6, -2.2], note: "Quiet corner by the window." },
    { id: "t2-b", label: "Lamp Two", seats: 2, kind: "two", position: [-3.6, 0.2], note: "Under the brass pendant." },
    { id: "t4-a", label: "Ember Four", seats: 4, kind: "four", position: [-1.2, -2.0], note: "Clear view of the tandoor." },
    { id: "t4-b", label: "Copper Four", seats: 4, kind: "four", position: [-1.2, 0.6], note: "Centre of the room." },
    { id: "t6-a", label: "The Long Six", seats: 6, kind: "six", position: [1.9, -1.6], rotation: 0, note: "For gatherings." },
    { id: "t6-b", label: "Garden Six", seats: 6, kind: "six", position: [1.9, 0.9], rotation: 0, note: "Beside the herb wall." },
    { id: "counter", label: "Chef’s Counter", seats: 6, kind: "counter", position: [0, 2.9], note: "Front row to the fire." },
  ] satisfies DiningTable[],

  reservation: {
    times: ["19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"],
    maxGuests: 8,
  },

  nav: [
    { id: "hero", label: "Fire" },
    { id: "statement", label: "First Ingredient" },
    { id: "the-fire", label: "The Fire" },
    { id: "the-table", label: "The Table" },
    { id: "doneness", label: "Doneness" },
    { id: "tasting", label: "Tasting Menu" },
    { id: "reserve", label: "Pick Your Table" },
    { id: "the-room", label: "The Room" },
    { id: "visit", label: "Visit" },
    { id: "finale", label: "Embers" },
  ],
};

export type Site = typeof site;

export const formatPrice = (n: number) => `${site.currency}${n.toLocaleString("en-IN")}`;

export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${m.toString().padStart(2, "0")} ${suffix}`;
};
