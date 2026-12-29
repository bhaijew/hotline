export interface PresetFoodImage {
  id: string;
  label: string;
  group: "Pizzas" | "Burgers" | "Sides" | "Drinks" | "Deals";
  url: string;
}

export const PRESET_FOOD_IMAGES: PresetFoodImage[] = [
  { id: "tikka", label: "Chicken Tikka Pizza", group: "Pizzas", url: "/menu-presets/tikka-pizza.webp" },
  { id: "fajita", label: "Chicken Fajita Pizza", group: "Pizzas", url: "/menu-presets/fajita-pizza.webp" },
  { id: "pepperoni", label: "Pepperoni Pizza", group: "Pizzas", url: "/menu-presets/pepperoni-pizza.webp" },
  { id: "crown", label: "Crown Crust Pizza", group: "Pizzas", url: "/menu-presets/crown-crust-pizza.webp" },
  { id: "malai", label: "Malai Boti Pizza", group: "Pizzas", url: "/menu-presets/malai-boti-pizza.webp" },
  { id: "cheese", label: "Cheese Margherita", group: "Pizzas", url: "/menu-presets/cheese-pizza.webp" },
  { id: "zinger", label: "Zinger Burger", group: "Burgers", url: "/menu-presets/zinger-burger.webp" },
  { id: "beef", label: "Double Beef Burger", group: "Burgers", url: "/menu-presets/beef-burger.webp" },
  { id: "sides", label: "Garlic Bread & Fries", group: "Sides", url: "/menu-presets/sides-garlic-fries.webp" },
  { id: "pasta", label: "Alfredo & Crunchy Pasta", group: "Sides", url: "/menu-presets/pasta.webp" },
  { id: "wings", label: "Hot & Baked Wings", group: "Sides", url: "/menu-presets/wings.webp" },
  { id: "shawarma", label: "Arabic & Zinger Shawarma", group: "Sides", url: "/menu-presets/shawarma.webp" },
  { id: "paratha", label: "Chicken Paratha Roll", group: "Sides", url: "/menu-presets/paratha-roll.webp" },
  { id: "bbq", label: "Tikka & Malai Boti BBQ", group: "Sides", url: "/menu-presets/bbq.webp" },
  { id: "blaster", label: "Cheese Sticks, Nuggets & Loaded Fries", group: "Sides", url: "/menu-presets/blaster-sides.webp" },
  { id: "pepsi", label: "Cold Drink / Cola", group: "Drinks", url: "/menu-presets/cold-drink.webp" },
  { id: "water", label: "Mineral Water", group: "Drinks", url: "/menu-presets/mineral-water.webp" },
  { id: "deal", label: "Pizza Combo Deal", group: "Deals", url: "/menu-presets/family-deal.webp" },
];
