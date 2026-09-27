export const FOOD_GROUPS = ["japanese", "pakistani", "german", "american", "fruits", "vegetables", "basics"] as const;

export type FoodGroup = (typeof FOOD_GROUPS)[number];
export type PortionSize = "small" | "regular" | "large";
export type PortionVessel = "bowl" | "piece" | "serving" | "glass" | "slice" | "spoon";

export type FoodPortion = {
  size: PortionSize;
  grams: number;
  vessel: PortionVessel;
};

export type Food = {
  id: string;
  name: string;
  aliases: string[];
  groups: FoodGroup[];
  kind: "plain" | "prepared";
  kcalPer100g: number;
  portions: FoodPortion[];
};

const sizes: PortionSize[] = ["small", "regular", "large"];

function food(
  id: string,
  name: string,
  groups: FoodGroup[],
  kcalPer100g: number,
  grams: [number, number, number],
  vessel: PortionVessel,
  kind: "plain" | "prepared" = "plain",
  aliases: string[] = [],
): Food {
  return {
    id,
    name,
    aliases,
    groups,
    kind,
    kcalPer100g,
    portions: grams.map((amount, index) => ({ size: sizes[index]!, grams: amount, vessel })),
  };
}

const prepared = (
  id: string,
  name: string,
  groups: FoodGroup[],
  kcalPer100g: number,
  grams: [number, number, number],
  vessel: PortionVessel,
  aliases: string[] = [],
): Food => food(id, name, groups, kcalPer100g, grams, vessel, "prepared", aliases);

/** Approximate typical values for common foods. Prepared dishes vary by recipe. */
export const FOODS: Food[] = [
  prepared("chicken-biryani", "Chicken biryani", ["pakistani"], 160, [220, 340, 470], "bowl", ["biryani", "rice"]),
  prepared("beef-biryani", "Beef biryani", ["pakistani"], 170, [220, 340, 470], "bowl", ["biryani"]),
  prepared("chicken-karahi", "Chicken karahi", ["pakistani"], 150, [250, 360, 480], "bowl", ["karahi", "kadai"]),
  prepared("daal", "Daal", ["pakistani", "basics"], 110, [200, 280, 400], "bowl", ["dal", "lentils"]),
  food("roti", "Roti", ["pakistani", "basics"], 280, [40, 70, 100], "piece", "plain", ["chapati"]),
  food("naan", "Naan", ["pakistani"], 290, [60, 100, 150], "piece"),
  prepared("pulao", "Pulao", ["pakistani"], 150, [200, 320, 450], "bowl", ["pilaf", "rice"]),
  prepared("nihari", "Nihari", ["pakistani"], 140, [250, 360, 500], "bowl"),
  prepared("haleem", "Haleem", ["pakistani"], 150, [200, 300, 420], "bowl"),
  prepared("seekh-kebab", "Seekh kebab", ["pakistani"], 220, [80, 140, 200], "piece", ["kebab"]),
  prepared("chicken-tikka", "Chicken tikka", ["pakistani"], 170, [100, 160, 240], "serving", ["tikka"]),
  food("raita", "Raita", ["pakistani"], 60, [80, 120, 180], "bowl", "plain", ["yogurt"]),
  prepared("samosa", "Samosa", ["pakistani"], 260, [40, 80, 120], "piece"),
  prepared("paratha", "Paratha", ["pakistani"], 320, [50, 90, 130], "piece"),
  prepared("chapati", "Chapati", ["pakistani"], 270, [35, 60, 90], "piece"),
  prepared("aloo-gosht", "Aloo gosht", ["pakistani"], 140, [250, 360, 500], "bowl", ["potato meat"]),
  prepared("chicken-handi", "Chicken handi", ["pakistani"], 160, [250, 360, 480], "bowl"),
  food("chai", "Chai", ["pakistani"], 45, [150, 200, 280], "glass", "plain", ["tea", "milk tea"]),

  prepared("ramen", "Ramen", ["japanese"], 90, [350, 520, 700], "bowl"),
  prepared("sushi-nigiri", "Sushi nigiri", ["japanese"], 140, [80, 140, 210], "piece", ["sushi"]),
  food("onigiri", "Onigiri", ["japanese"], 160, [80, 110, 160], "piece", "plain", ["rice ball"]),
  food("miso-soup", "Miso soup", ["japanese"], 35, [180, 250, 340], "bowl", "plain", ["miso"]),
  prepared("japanese-curry", "Japanese curry", ["japanese"], 120, [300, 420, 560], "bowl", ["curry rice", "kare"]),
  prepared("udon", "Udon", ["japanese"], 85, [300, 450, 620], "bowl"),
  prepared("soba", "Soba", ["japanese"], 110, [220, 340, 480], "bowl"),
  prepared("tempura", "Tempura", ["japanese"], 230, [80, 140, 210], "serving"),
  prepared("gyoza", "Gyoza", ["japanese"], 220, [60, 110, 170], "piece", ["dumpling"]),
  prepared("chicken-teriyaki", "Chicken teriyaki", ["japanese"], 160, [120, 190, 270], "serving", ["teriyaki"]),
  food("tamagoyaki", "Tamagoyaki", ["japanese"], 150, [60, 100, 150], "piece", "plain", ["egg"]),
  prepared("tonkatsu", "Tonkatsu", ["japanese"], 230, [120, 190, 270], "serving", ["katsu"]),
  prepared("yakitori", "Yakitori", ["japanese"], 180, [70, 120, 180], "piece"),
  food("edamame", "Edamame", ["japanese"], 120, [60, 100, 150], "bowl"),
  prepared("donburi", "Donburi", ["japanese"], 155, [280, 400, 540], "bowl", ["rice bowl"]),

  prepared("schnitzel", "Schnitzel", ["german"], 220, [120, 190, 270], "serving"),
  prepared("bratwurst", "Bratwurst", ["german"], 290, [70, 120, 180], "piece", ["sausage"]),
  food("pretzel", "Pretzel", ["german"], 280, [50, 85, 130], "piece", "plain", ["brezel"]),
  food("sauerkraut", "Sauerkraut", ["german"], 20, [80, 140, 220], "bowl", "plain", ["cabbage"]),
  prepared("german-potato-salad", "Potato salad", ["german"], 140, [140, 220, 320], "bowl"),
  food("rye-bread", "Rye bread", ["german", "basics"], 220, [35, 60, 90], "slice", "plain", ["bread"]),
  prepared("currywurst", "Currywurst", ["german"], 210, [150, 230, 320], "serving"),
  prepared("spaetzle", "Spätzle", ["german"], 160, [150, 230, 330], "bowl", ["spaetzle"]),
  prepared("pork-knuckle", "Pork knuckle", ["german"], 240, [180, 280, 400], "serving", ["eisbein"]),
  prepared("kartoffelsuppe", "Potato soup", ["german"], 70, [250, 360, 500], "bowl"),
  prepared("apfelstrudel", "Apple strudel", ["german"], 240, [80, 130, 190], "slice", ["strudel"]),
  prepared("sauerbraten", "Sauerbraten", ["german"], 180, [180, 260, 370], "serving"),

  prepared("cheeseburger", "Cheeseburger", ["american"], 250, [110, 180, 280], "serving", ["burger"]),
  prepared("fries", "Fries", ["american"], 290, [70, 120, 180], "serving", ["chips", "french fries"]),
  prepared("pizza", "Pizza", ["american"], 260, [80, 130, 200], "slice"),
  food("grilled-chicken", "Grilled chicken", ["american", "basics"], 165, [110, 170, 250], "serving", "plain", ["chicken"]),
  prepared("caesar-salad", "Caesar salad", ["american"], 90, [150, 230, 330], "bowl", ["salad"]),
  prepared("pancake", "Pancake", ["american"], 220, [50, 90, 140], "piece"),
  prepared("bacon", "Bacon", ["american"], 420, [20, 40, 70], "serving"),
  prepared("mac-and-cheese", "Mac and cheese", ["american"], 180, [200, 300, 420], "bowl", ["pasta"]),
  prepared("hot-dog", "Hot dog", ["american"], 250, [90, 150, 210], "piece"),
  prepared("burrito", "Burrito", ["american"], 190, [250, 360, 500], "serving"),
  prepared("chicken-wings", "Chicken wings", ["american"], 250, [90, 160, 250], "serving", ["wings"]),
  prepared("steak", "Steak", ["american"], 200, [140, 220, 340], "serving", ["beef"]),
  prepared("mashed-potato", "Mashed potato", ["american", "vegetables"], 90, [150, 230, 330], "bowl", ["potato"]),
  prepared("turkey-sandwich", "Turkey sandwich", ["american"], 190, [120, 190, 270], "serving", ["sandwich"]),
  food("bagel", "Bagel", ["american"], 260, [70, 105, 150], "piece"),
  food("soda", "Soda", ["american"], 42, [250, 355, 500], "glass", "plain", ["soft drink"]),

  food("banana", "Banana", ["fruits"], 89, [90, 118, 140], "piece"),
  food("apple", "Apple", ["fruits"], 52, [120, 180, 230], "piece"),
  food("orange", "Orange", ["fruits"], 47, [130, 180, 240], "piece"),
  food("mango", "Mango", ["fruits"], 60, [150, 200, 300], "piece"),
  food("grapes", "Grapes", ["fruits"], 69, [80, 150, 240], "bowl"),
  food("watermelon", "Watermelon", ["fruits"], 30, [150, 250, 400], "bowl"),
  food("strawberries", "Strawberries", ["fruits"], 32, [100, 150, 240], "bowl", "plain", ["berries"]),
  food("pear", "Pear", ["fruits"], 57, [120, 180, 230], "piece"),
  food("peach", "Peach", ["fruits"], 39, [120, 160, 210], "piece"),
  food("pineapple", "Pineapple", ["fruits"], 50, [80, 150, 240], "bowl"),
  food("dates", "Dates", ["fruits"], 277, [20, 40, 70], "piece"),
  food("avocado", "Avocado", ["fruits"], 160, [50, 100, 160], "piece"),

  food("mixed-salad", "Mixed salad", ["vegetables"], 20, [80, 150, 250], "bowl", "plain", ["salad", "greens"]),
  food("broccoli", "Broccoli", ["vegetables"], 34, [80, 150, 230], "serving"),
  food("spinach", "Spinach", ["vegetables"], 23, [50, 100, 160], "bowl"),
  food("tomato", "Tomato", ["vegetables"], 18, [80, 130, 190], "piece"),
  food("cucumber", "Cucumber", ["vegetables"], 15, [80, 150, 230], "piece"),
  food("carrot", "Carrot", ["vegetables"], 41, [60, 100, 160], "piece"),
  food("boiled-potato", "Boiled potato", ["vegetables", "basics", "german"], 87, [100, 170, 250], "piece", "plain", ["potato"]),
  food("lettuce", "Lettuce", ["vegetables"], 15, [40, 80, 140], "bowl"),
  food("onion", "Onion", ["vegetables"], 40, [40, 80, 130], "piece"),
  food("peas", "Peas", ["vegetables"], 81, [80, 120, 180], "bowl"),
  food("corn", "Corn", ["vegetables", "american"], 86, [80, 150, 230], "serving"),

  food("white-rice", "White rice", ["basics", "japanese", "pakistani", "american"], 130, [100, 160, 250], "bowl", "plain", ["rice", "chawal"]),
  food("brown-rice", "Brown rice", ["basics"], 123, [100, 160, 250], "bowl", "plain", ["rice"]),
  food("oats", "Oats", ["basics"], 380, [30, 50, 80], "bowl", "plain", ["oatmeal"]),
  food("pasta", "Pasta", ["basics", "american"], 131, [120, 200, 300], "bowl"),
  food("white-bread", "White bread", ["basics", "american"], 265, [25, 40, 65], "slice", "plain", ["bread"]),
  food("whole-bread", "Whole wheat bread", ["basics"], 247, [30, 45, 70], "slice", "plain", ["bread"]),
  food("boiled-egg", "Boiled egg", ["basics"], 155, [50, 60, 80], "piece", "plain", ["egg"]),
  food("fried-egg", "Fried egg", ["basics"], 196, [50, 70, 100], "piece", "plain", ["egg"]),
  food("chicken-breast", "Chicken breast", ["basics"], 165, [100, 160, 240], "serving", "plain", ["chicken"]),
  food("ground-beef", "Ground beef", ["basics", "american"], 250, [80, 130, 200], "serving", "plain", ["beef", "mince"]),
  food("salmon", "Salmon", ["basics", "japanese"], 208, [90, 150, 220], "serving", "plain", ["fish"]),
  food("white-fish", "White fish", ["basics"], 90, [120, 180, 260], "serving", "plain", ["fish", "cod"]),
  food("milk", "Milk", ["basics", "german", "pakistani"], 60, [150, 240, 350], "glass"),
  food("yogurt", "Yogurt", ["basics", "pakistani", "german"], 61, [100, 170, 250], "bowl", "plain", ["yoghurt", "dahi"]),
  food("cheddar", "Cheddar", ["basics", "american"], 403, [20, 30, 50], "slice", "plain", ["cheese"]),
  food("almonds", "Almonds", ["basics"], 579, [15, 30, 45], "serving", "plain", ["nuts"]),
  food("peanuts", "Peanuts", ["basics"], 567, [15, 30, 50], "serving", "plain", ["nuts"]),
  food("peanut-butter", "Peanut butter", ["basics", "american"], 588, [16, 20, 32], "spoon"),
  food("olive-oil", "Olive oil", ["basics"], 884, [5, 10, 15], "spoon", "plain", ["oil"]),
  food("butter", "Butter", ["basics", "german"], 717, [5, 10, 15], "spoon"),
  food("cooked-lentils", "Cooked lentils", ["basics", "pakistani"], 116, [150, 200, 280], "bowl", "plain", ["lentils", "daal"]),
  food("chickpeas", "Chickpeas", ["basics", "pakistani"], 164, [80, 140, 210], "bowl", "plain", ["chana"]),
  food("tofu", "Tofu", ["basics", "japanese"], 76, [80, 130, 200], "serving"),
  food("hummus", "Hummus", ["basics"], 166, [30, 60, 100], "serving"),
  food("cottage-cheese", "Cottage cheese", ["basics"], 98, [80, 120, 180], "bowl", "plain", ["cheese"]),
  food("honey", "Honey", ["basics"], 304, [10, 21, 32], "spoon"),
  food("sugar", "Sugar", ["basics"], 387, [5, 10, 15], "spoon"),
  food("chocolate", "Milk chocolate", ["basics", "german", "american"], 535, [20, 40, 60], "piece", "plain", ["chocolate"]),
];
