import type { Category, Difficulty, Question } from "@/lib/types";

/**
 * Third batch of questions (added 2026-12-07), each checked against the linked source.
 * Builder: id, category, difficulty, question, answer, unit, fact, source name, source url, approximate, prefix
 */
function t(
  id: string, category: Category, difficulty: Difficulty, question: string, answer: number, unit: string,
  fact: string, sourceName: string, sourceUrl: string, approximate = false, prefix?: string,
): Question {
  return { id, category, difficulty, question, answer, unit, fact, source: { name: sourceName, url: sourceUrl }, approximate, ...(prefix ? { prefix } : {}) };
}

const P = "Population", A = "Animals", H = "Human body", S = "Science", G = "Geography", L = "Landmarks",
  F = "Food & drink", SP = "Sports", E = "Entertainment", T = "Technology", M = "Money & business", EV = "Everyday life";

const UNP = ["UN World Population Prospects (via StatisticsTimes)", "https://statisticstimes.com/demographics/countries-by-past-and-projected-population.php"] as const;
const WIKI = (title: string) => [`Wikipedia: ${title.replace(/_/g, " ")}`, `https://en.wikipedia.org/wiki/${title}`] as const;

export const EXTRA_QUESTIONS: Question[] = [
  // ───────────── Population ─────────────
  t("pop-china", P, "easy", "About how many million people live in China?", 1413, "million", "India overtook China as the world's most populous country in 2023.", ...UNP, true),
  t("pop-brazil", P, "medium", "About how many million people live in Brazil?", 214, "million", "Brazil is home to more Portuguese speakers than Portugal by a factor of about 20.", ...UNP, true),
  t("pop-mexico", P, "medium", "About how many million people live in Mexico?", 133, "million", "Mexico has the largest Spanish-speaking population of any country.", ...UNP, true),
  t("pop-germany", P, "medium", "About how many million people live in Germany?", 84, "million", "It's the most populous country entirely within the European Union.", ...UNP, true),
  t("pop-uk", P, "medium", "About how many million people live in the United Kingdom?", 70, "million", "About 84% of them live in England.", ...UNP, true),
  t("pop-indonesia", P, "medium", "About how many million people live in Indonesia?", 288, "million", "It's the world's fourth most populous country, spread across thousands of islands.", ...UNP, true),
  t("pop-russia", P, "medium", "About how many million people live in Russia?", 143, "million", "Russia is the largest country by area, but most Russians live west of the Ural Mountains.", ...UNP, true),
  t("pop-egypt", P, "hard", "About how many million people live in Egypt?", 120, "million", "About 95% of Egyptians live along the Nile valley and delta.", ...UNP, true),
  t("pop-pakistan", P, "hard", "About how many million people live in Pakistan?", 259, "million", "Pakistan is the world's fifth most populous country.", ...UNP, true),
  t("pop-ireland", P, "medium", "About how many million people live in the Republic of Ireland?", 5.4, "million", "It's still below the roughly 6.5 million who lived in the same area before the famine of the 1840s.", ...UNP, true),
  t("pop-new-zealand", P, "medium", "About how many million people live in New Zealand?", 5.3, "million", "There are more than four sheep for every person in New Zealand.", ...UNP, true),
  t("pop-norway", P, "medium", "About how many million people live in Norway?", 5.7, "million", "Norway has more than 1,000 fjords along its coast.", ...UNP, true),
  t("pop-ethiopia", P, "hard", "About how many million people live in Ethiopia?", 139, "million", "It's the most populous landlocked country in the world.", ...UNP, true),
  t("pop-south-korea", P, "medium", "About how many million people live in South Korea?", 52, "million", "About half of South Koreans live in the Seoul metropolitan area.", ...UNP, true),
  t("pop-vietnam", P, "hard", "About how many million people live in Vietnam?", 102, "million", "Vietnam is more than 1,000 miles long but only 31 miles wide at its narrowest.", ...UNP, true),
  t("pop-philippines", P, "medium", "About how many million people live in the Philippines?", 118, "million", "Manila is one of the most densely populated cities on Earth.", ...UNP, true),
  t("pop-vatican", P, "medium", "About how many people live in Vatican City, the world's smallest country?", 882, "people", "The whole country covers only about 109 acres.", ...WIKI("Vatican_City"), true),
  t("pop-tokyo", P, "medium", "About how many million people live in the city of Tokyo (Tokyo Metropolis)?", 14, "million", "Counting its suburbs, Greater Tokyo is home to well over 30 million people.", ...WIKI("Tokyo"), true),
  t("pop-eurozone", P, "hard", "About how many million people live in the euro area, the countries that use the euro?", 358, "million", "Bulgaria became the 21st country to adopt the euro on 1 January 2026.", "European Central Bank", "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html", true),

  // ───────────── Animals ─────────────
  t("an-cheetah-speed", A, "easy", "Up to how many miles per hour can a cheetah run?", 70, "mph", "It can reach highway speeds in just a few strides.", "San Diego Zoo", "https://animals.sandiegozoo.org/animals/cheetah", true),
  t("an-panda-cub", A, "medium", "About how many ounces does a newborn giant panda cub weigh?", 4, "ounces", "That's about 1/900th of its mother's weight, one of the smallest newborns relative to its mother.", "Smithsonian's National Zoo", "https://nationalzoo.si.edu/animals/news/50-panda-facts-celebrate-50-years-giant-pandas-smithsonians-national-zoo", true),
  t("an-panda-bamboo", A, "medium", "Up to how many pounds of bamboo can a giant panda eat in one day?", 100, "pounds", "Bamboo is so low in nutrients that pandas spend most of the day eating.", "Smithsonian's National Zoo", "https://nationalzoo.si.edu/animals/news/50-panda-facts-celebrate-50-years-giant-pandas-smithsonians-national-zoo", true),
  t("an-wild-pandas", A, "hard", "About how many giant pandas live in the wild?", 1864, "pandas", "About 600 more live in zoos and breeding centers around the world.", "Smithsonian's National Zoo", "https://nationalzoo.si.edu/animals/news/50-panda-facts-celebrate-50-years-giant-pandas-smithsonians-national-zoo", true),
  t("an-koala-sleep", A, "medium", "Up to how many hours a day can a koala sleep?", 20, "hours", "Their eucalyptus diet gives them very little energy.", ...WIKI("Koala"), true),
  t("an-octopus-hearts", A, "easy", "How many hearts does an octopus have?", 3, "hearts", "Two pump blood through the gills, and one pumps it around the body.", ...WIKI("Octopus")),
  t("an-octopus-neurons", A, "hard", "About how many million neurons does an octopus have?", 500, "million", "That's roughly as many as a dog, and most of them are in its arms.", ...WIKI("Octopus"), true),
  t("an-elephant-trunk", A, "hard", "Up to how many muscle bundles (fascicles) are in an elephant's trunk?", 150000, "fascicles", "The trunk has no bones at all.", ...WIKI("Elephant"), true),
  t("an-elephant-food", A, "medium", "Up to how many pounds of food can an elephant eat in a day?", 660, "pounds", "Elephants sleep only about 3 to 4 hours a day.", ...WIKI("Elephant"), true),
  t("an-ostrich-speed", A, "medium", "In short bursts, up to how many miles per hour can an ostrich run?", 43, "mph", "It's the fastest bird on land and can keep up about 34 mph for a long time.", ...WIKI("Common_ostrich"), true),
  t("an-ostrich-eye", A, "hard", "About how many millimeters across is an ostrich's eye, the largest of any land animal?", 50, "mm", "Each eye is bigger than its brain.", "Cleveland Clinic", "https://health.clevelandclinic.org/eye-facts", true),
  t("an-monarch-migration", A, "medium", "Up to how many miles do monarch butterflies fly one way on their migration to Mexico?", 3000, "miles", "The butterflies that fly south are the great-grandchildren of the ones that left the year before.", ...WIKI("Monarch_butterfly_migration"), true),
  t("an-giraffe-neck", A, "medium", "How many vertebrae are in a giraffe's neck?", 7, "vertebrae", "That's the same number as in a human neck. Each one is just much longer.", ...WIKI("Giraffe")),
  t("an-starfish-arms", A, "easy", "How many arms does a typical sea star (starfish) have?", 5, "arms", "Some species have 40 or more, and most can regrow a lost arm.", ...WIKI("Starfish")),
  t("an-spider-legs", A, "easy", "How many legs does a spider have?", 8, "legs", "Insects have six legs, so spiders aren't insects.", ...WIKI("Spider")),

  // ───────────── Human body ─────────────
  t("hb-adult-teeth", H, "easy", "How many teeth does a typical adult have, including wisdom teeth?", 32, "teeth", "Many people have their four wisdom teeth removed, leaving 28.", "Cleveland Clinic", "https://my.clevelandclinic.org/health/body/24655-teeth"),
  t("hb-blinks", H, "medium", "About how many times does a person blink in a day?", 15000, "blinks", "Each blink lasts about a tenth of a second.", "Cleveland Clinic", "https://health.clevelandclinic.org/eye-facts", true),
  t("hb-colors", H, "hard", "About how many million colors can the human eye tell apart?", 10, "million", "It does it with just three kinds of color-sensing cone cells.", "Cleveland Clinic", "https://health.clevelandclinic.org/eye-facts", true),
  t("hb-eye-muscles", H, "medium", "How many muscles move each human eye?", 6, "muscles", "They're the fastest-moving muscles in the body.", "Cleveland Clinic", "https://health.clevelandclinic.org/eye-facts"),
  t("hb-cone-cells", H, "hard", "About how many million cone cells are in the human retina?", 7, "million", "There are over 100 million rod cells too, which handle dim light.", "Cleveland Clinic", "https://health.clevelandclinic.org/eye-facts", true),
  t("hb-taste-renew", H, "medium", "About how many days does a taste bud last before it's replaced?", 10, "days", "That's why a burnt tongue recovers so quickly.", "Cleveland Clinic", "https://my.clevelandclinic.org/health/body/24684-taste-buds", true),
  t("hb-heart-weight", H, "medium", "About how many ounces does an adult human heart weigh?", 10, "ounces", "It's roughly the size of your fist.", "Cleveland Clinic", "https://my.clevelandclinic.org/health/body/21704-heart", true),
  t("hb-liver-functions", H, "hard", "The liver does more than how many different jobs in the body?", 500, "functions", "It's one of the only organs that can regrow itself.", "Cleveland Clinic", "https://my.clevelandclinic.org/health/body/21481-liver", true),
  t("hb-body-temp", H, "easy", "What's the classic 'normal' human body temperature, in °F?", 98.6, "°F", "Recent studies suggest the average today is a bit lower.", ...WIKI("Human_body_temperature")),

  // ───────────── Science & space ─────────────
  t("sci-jupiter-day", S, "medium", "About how many hours long is a day on Jupiter?", 9.9, "hours", "It's the shortest day of any planet in the solar system.", "NASA", "https://science.nasa.gov/jupiter/jupiter-facts/", true),
  t("sci-jupiter-moons", S, "hard", "How many moons of Jupiter are officially recognized?", 115, "moons", "Ganymede, the largest, is bigger than the planet Mercury.", "NASA", "https://science.nasa.gov/jupiter/jupiter-facts/", true),
  t("sci-jupiter-year", S, "medium", "About how many Earth years does Jupiter take to orbit the Sun?", 12, "years", "The Great Red Spot, a giant storm, is about twice as wide as Earth.", "NASA", "https://science.nasa.gov/jupiter/jupiter-facts/", true),
  t("sci-saturn-moons", S, "hard", "How many confirmed moons did Saturn have as of 2025?", 274, "moons", "Saturn has more known moons than every other planet combined.", "NASA", "https://science.nasa.gov/saturn/facts/", false),
  t("sci-saturn-day", S, "medium", "About how many hours long is a day on Saturn?", 10.7, "hours", "Saturn is so light for its size that it could float in a big enough bathtub.", "NASA", "https://science.nasa.gov/saturn/facts/", true),
  t("sci-saturn-rings", S, "hard", "Up to how many miles from the planet do Saturn's rings extend?", 175000, "miles", "Yet the main rings are typically only about 30 feet thick.", "NASA", "https://science.nasa.gov/saturn/facts/", true),
  t("sci-saturn-year", S, "medium", "About how many Earth years does Saturn take to orbit the Sun?", 29.4, "years", "Saturn is about 886 million miles from the Sun on average.", "NASA", "https://science.nasa.gov/saturn/facts/", true),
  t("sci-mercury-year", S, "easy", "How many Earth days does Mercury take to orbit the Sun?", 88, "days", "Yet one sunrise-to-sunrise day on Mercury lasts 176 Earth days.", "NASA", "https://science.nasa.gov/mercury/facts/"),
  t("sci-mercury-temp", S, "medium", "About how hot does it get during the day on Mercury, in °F?", 800, "°F", "At night it plunges to about -290°F, because there's almost no air to hold the heat.", "NASA", "https://science.nasa.gov/mercury/facts/", true),
  t("sci-neptune-year", S, "medium", "About how many Earth years does Neptune take to orbit the Sun?", 165, "years", "It finished its first full orbit since its discovery in 2011.", "NASA", "https://science.nasa.gov/neptune/neptune-facts/", true),
  t("sci-neptune-wind", S, "hard", "Winds on Neptune can blow faster than how many miles per hour?", 1200, "mph", "That's the fastest wind in the solar system.", "NASA", "https://science.nasa.gov/neptune/neptune-facts/", true),
  t("sci-earth-tilt", S, "medium", "By how many degrees is Earth's axis tilted?", 23.4, "degrees", "That tilt, not our distance from the Sun, is what causes the seasons.", "NASA", "https://science.nasa.gov/earth/facts/", true),
  t("sci-ocean-percent", S, "easy", "What percentage of Earth's surface is covered by ocean?", 71, "%", "The oceans hold about 96.5% of all the water on Earth.", "NASA", "https://science.nasa.gov/earth/facts/", true),
  t("sci-nitrogen", S, "medium", "What percentage of the air near Earth's surface is nitrogen?", 78, "%", "Oxygen makes up about 21%.", "NASA", "https://science.nasa.gov/earth/facts/", true),
  t("sci-iss-mass", S, "hard", "About how many pounds does the International Space Station weigh on Earth?", 925000, "pounds", "That's about as much as 320 cars.", "NASA", "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/", true),
  t("sci-iss-length", S, "medium", "How many feet long is the International Space Station, end to end?", 356, "feet", "That's just one yard short of a full American football field.", "NASA", "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/"),
  t("sci-iss-orbits", S, "medium", "How many times does the International Space Station orbit Earth each day?", 16, "orbits", "So the crew sees 16 sunrises and 16 sunsets every day.", "NASA", "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/"),
  t("sci-iss-visitors", S, "hard", "The International Space Station has hosted over how many people?", 290, "people", "They have come from 26 countries.", "NASA", "https://www.nasa.gov/reference/international-space-station/", true),
  t("sci-capsaicin", S, "hard", "Pure capsaicin, the chemical that makes chilies hot, rates how many million Scoville heat units?", 16, "million SHU", "A jalapeño rates only about 2,500 to 10,000.", ...WIKI("Scoville_scale"), true),

  // ───────────── Geography ─────────────
  t("geo-k2", G, "hard", "How many feet tall is K2, the world's second-highest mountain?", 28251, "feet", "Climbers consider it far more dangerous than Everest.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-kilimanjaro", G, "medium", "How many feet tall is Mount Kilimanjaro, the highest mountain in Africa?", 19341, "feet", "Snow sits on its summit even though it's close to the equator.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-fuji", G, "medium", "How many feet tall is Mount Fuji?", 12388, "feet", "It's an active volcano that last erupted in 1707.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-matterhorn", G, "hard", "How many feet tall is the Matterhorn in the Alps?", 14692, "feet", "Its outline inspired the mountain on the Toblerone logo.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-aconcagua", G, "hard", "How many feet tall is Aconcagua, the highest mountain outside Asia?", 22838, "feet", "It stands in Argentina, near the border with Chile.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-whitney", G, "hard", "How many feet tall is Mount Whitney, the highest peak in the lower 48 U.S. states?", 14505, "feet", "It's less than 85 miles from Badwater Basin, the lowest point in North America.", ...WIKI("List_of_mountains_by_elevation")),
  t("geo-death-valley", G, "medium", "How many feet below sea level is Badwater Basin in Death Valley?", 282, "feet", "It's the lowest point in North America.", "National Park Service", "https://www.nps.gov/places/badwater-basin.htm"),
  t("geo-grand-canyon-length", G, "medium", "How many river miles long is the Grand Canyon?", 278, "miles", "On average it's 10 miles from rim to rim.", "National Park Service", "https://www.nps.gov/grca/learn/management/statistics.htm"),
  t("geo-appalachian-trail", G, "medium", "How many miles long is the Appalachian Trail (2026 official length)?", 2197.9, "miles", "The length changes slightly every year as sections are rerouted.", "Appalachian Trail Conservancy", "https://appalachiantrail.org/news-stories/2026-official-mileage/"),
  t("geo-victoria-falls", G, "hard", "How many feet tall is Victoria Falls?", 354, "feet", "Its spray can be seen from about 30 miles away.", ...WIKI("Victoria_Falls"), true),
  t("geo-barrier-reef", G, "medium", "About how many miles long is the Great Barrier Reef?", 1400, "miles", "It's made up of more than 2,900 separate reefs.", ...WIKI("Great_Barrier_Reef"), true),
  t("geo-japan-islands", G, "hard", "How many islands does Japan have, according to its 2023 recount?", 14125, "islands", "That's more than double the old count of 6,852.", "Nippon.com", "https://www.nippon.com/en/japan-data/h01615"),
  t("geo-vatican-area", G, "hard", "About how many acres does Vatican City cover?", 109, "acres", "You could fit it inside New York's Central Park about eight times.", ...WIKI("Vatican_City"), true),
  t("geo-yellowstone-geysers", G, "medium", "Yellowstone has more than how many geysers?", 500, "geysers", "That's about half of all the geysers in the world.", "National Park Service", "https://www.nps.gov/yell/learn/nature/hydrothermal-features.htm", true),
  t("geo-old-faithful", G, "medium", "On average, about how many feet high does Old Faithful erupt?", 130, "feet", "Eruptions can reach more than 180 feet.", "National Park Service", "https://www.nps.gov/yell/planyourvisit/exploreoldfaithful.htm", true),
  t("geo-euro-countries", G, "medium", "How many EU countries use the euro as of 2026?", 21, "countries", "Bulgaria was the newest to join, on 1 January 2026.", "European Central Bank", "https://www.ecb.europa.eu/press/pr/date/2026/html/ecb.pr260101~c830245e42.en.html"),

  // ───────────── Landmarks ─────────────
  t("lm-great-wall", L, "medium", "About how many miles long is the Great Wall of China, counting all its branches?", 13171, "miles", "A 2012 Chinese survey found it was more than twice as long as earlier estimates.", "Live Science", "https://livescience.com/20840-great-wall-china-long-thought.html", true),
  t("lm-liberty-steps", L, "medium", "How many steps does it take to climb from the ground to the Statue of Liberty's crown?", 377, "steps", "The statue alone weighs about 560,000 pounds.", "National Park Service", "https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm"),
  t("lm-washington-steps", L, "medium", "How many steps lead to the top of the Washington Monument?", 896, "steps", "The stairs have been closed to the public since 1976, so visitors take the elevator.", "National Park Service", "https://www.nps.gov/wamo/faqs.htm"),
  t("lm-washington-stones", L, "hard", "Over how many stones make up the Washington Monument?", 36000, "stones", "With its foundation, it weighs about 100,000 tons.", "National Park Service", "https://www.nps.gov/wamo/faqs.htm", true),
  t("lm-white-house-rooms", L, "medium", "How many rooms does the White House have?", 132, "rooms", "It also has 35 bathrooms.", "White House Historical Association", "https://www.whitehousehistory.org/press-room/press-backgrounders/white-house-dimensions"),
  t("lm-white-house-paint", L, "hard", "About how many gallons of white paint does it take to cover the outside of the White House's main building?", 570, "gallons", "That's just the central residence, not the East and West Wings.", "White House Historical Association", "https://www.whitehousehistory.org/press-room/press-backgrounders/white-house-dimensions", true),
  t("lm-eiffel-rivets", L, "hard", "About how many rivets hold the Eiffel Tower together?", 2500000, "rivets", "It has 18,038 separate iron parts.", "La tour Eiffel (official)", "https://www.toureiffel.paris/en/the-monument/key-figures", true),
  t("lm-eiffel-weight", L, "hard", "About how many tons does the Eiffel Tower weigh in total?", 10100, "tons", "The iron frame alone accounts for 7,300 tons.", "La tour Eiffel (official)", "https://www.toureiffel.paris/en/the-monument/key-figures", true),
  t("lm-golden-gate-total", L, "hard", "How many feet long is the whole Golden Gate Bridge, including its approaches?", 8981, "feet", "Each main cable contains 27,572 separate wires.", "Golden Gate Bridge District", "https://www.goldengate.org/exhibits/facts-and-figures-about-the-bridge/"),
  t("lm-golden-gate-towers", L, "medium", "How many feet above the water do the Golden Gate Bridge's towers rise?", 746, "feet", "About 40 million vehicles cross the bridge every year.", "Golden Gate Bridge District", "https://www.goldengate.org/exhibits/facts-and-figures-about-the-bridge/"),
  t("lm-sagrada-familia", L, "medium", "How many meters tall is Barcelona's Sagrada Família, now the world's tallest church?", 172.5, "meters", "Its final cross was put in place in 2026, about 144 years after the first stone was laid.", "Catalan News", "https://www.catalannews.com/society-science/item/sagrada-familia-reaches-1725-metres"),
  t("lm-london-eye", L, "medium", "How many meters tall is the London Eye?", 135, "meters", "One full turn takes about 30 minutes.", ...WIKI("London_Eye")),
  t("lm-london-eye-capsules", L, "medium", "How many passenger capsules does the London Eye have?", 32, "capsules", "They're numbered 1 to 33, skipping unlucky 13.", ...WIKI("London_Eye")),
  t("lm-brooklyn-bridge", L, "hard", "How many feet long is the main span of the Brooklyn Bridge?", 1595.5, "feet", "When it opened in 1883, it was the longest suspension bridge in the world.", ...WIKI("Brooklyn_Bridge")),
  t("lm-shanghai-tower", L, "hard", "How many meters tall is the Shanghai Tower?", 632, "meters", "It's the tallest building in China and has 128 floors.", ...WIKI("List_of_tallest_buildings")),
  t("lm-one-wtc", L, "medium", "How many feet tall is One World Trade Center in New York?", 1776, "feet", "The height was chosen to honor the year of the Declaration of Independence.", ...WIKI("List_of_tallest_buildings")),
  t("lm-merdeka-118", L, "hard", "How many floors does Merdeka 118 in Kuala Lumpur, the world's second-tallest building, have?", 118, "floors", "At about 679 meters, it's second only to the Burj Khalifa.", ...WIKI("List_of_tallest_buildings")),
  t("lm-willis-tower", L, "hard", "How many floors does Chicago's Willis Tower (formerly the Sears Tower) have?", 108, "floors", "It was the world's tallest building from 1973 to 1998.", ...WIKI("List_of_tallest_buildings")),

  // ───────────── Food & drink ─────────────
  t("fd-big-mac", F, "medium", "How many calories are in a McDonald's Big Mac in the U.S.?", 580, "calories", "It has two beef patties and three pieces of bun.", "McDonald's", "https://www.mcdonalds.com/us/en-us/product/big-mac.html"),
  t("fd-coke-sugar", F, "medium", "How many grams of sugar are in a 12 oz can of Coca-Cola?", 39, "grams", "That's nearly 10 teaspoons of sugar.", "Coca-Cola", "https://www.coca-cola.com/us/en/about-us/faq/how-much-sugar-is-in-coca-cola"),
  t("fd-coke-servings", F, "hard", "About how many billion servings of Coca-Cola company drinks are enjoyed each day?", 2.2, "billion", "The company's drinks are sold in more than 200 countries.", "The Coca-Cola Company", "https://www.coca-colacompany.com/about-us/coca-cola-system", true),
  t("fd-oreos-year", F, "hard", "About how many billion Oreo cookies are made each year?", 40, "billion", "Stacked up, a year's worth would circle the Earth about five times.", "Mondelēz International", "https://mondelezinternational.com/news/oreo-little-known-facts", true),
  t("fd-watermelon-water", F, "easy", "What percentage of a watermelon is water?", 91, "%", "The heaviest watermelon on record weighed 351 pounds.", ...WIKI("Watermelon"), true),
  t("fd-watermelon-record", F, "hard", "How many pounds did the heaviest watermelon on record weigh?", 351, "pounds", "It was grown in Tennessee in 2013.", ...WIKI("Watermelon")),
  t("fd-egg-calories", F, "easy", "About how many calories are in one large chicken egg?", 70, "calories", "It also packs about 6 grams of protein.", ...WIKI("Egg_as_food"), true),
  t("fd-jalapeno", F, "hard", "At its hottest, about how many Scoville heat units can a jalapeño reach?", 10000, "SHU", "Pepper X, one of the hottest peppers ever bred, is rated at about 2.7 million.", ...WIKI("Scoville_scale"), true),

  // ───────────── Sports ─────────────
  t("sp-nhl-rink", SP, "medium", "How many feet long is an NHL hockey rink?", 200, "feet", "It's 85 feet wide.", ...WIKI("Ice_hockey_rink")),
  t("sp-ironman", SP, "medium", "How many miles does an Ironman triathlon cover in total?", 140.6, "miles", "That's a 2.4-mile swim, a 112-mile bike ride and a full marathon.", ...WIKI("Ironman_Triathlon")),
  t("sp-golf-ball", SP, "hard", "What's the smallest a regulation golf ball can be across, in inches?", 1.68, "inches", "It also can't weigh more than 1.62 ounces.", ...WIKI("Golf_ball")),
  t("sp-shuttlecock", SP, "medium", "How many feathers are on a regulation badminton shuttlecock?", 16, "feathers", "Shuttles can leave the racket at more than 300 mph.", ...WIKI("Shuttlecock")),
  t("sp-marathon-sub2", SP, "hard", "In 2026, Sabastian Sawe ran the first official sub-two-hour marathon. By how many seconds did he beat two hours?", 30, "seconds", "His time at the London Marathon was 1:59:30.", "World Athletics", "https://worldathletics.org/news/report/sawe-two-hour-assefa-world-record-london-marathon"),
  t("sp-cricket-pitch", SP, "medium", "How many yards long is a cricket pitch between the stumps?", 22, "yards", "That length, one 'chain', is an old English surveying unit.", ...WIKI("Cricket_pitch")),
  t("sp-brady-super-bowls", SP, "easy", "How many Super Bowls did Tom Brady win?", 7, "Super Bowls", "He played in a record 10 of them.", ...WIKI("Tom_Brady")),
  t("sp-brady-touchdowns", SP, "hard", "How many career touchdown passes did Tom Brady throw in the NFL regular season?", 649, "touchdowns", "He also threw for 89,214 yards.", ...WIKI("Tom_Brady")),
  t("sp-serena-slams", SP, "medium", "How many Grand Slam singles titles did Serena Williams win?", 23, "titles", "She was ranked world No. 1 for 319 weeks.", ...WIKI("Serena_Williams")),
  t("sp-jordan-titles", SP, "easy", "How many NBA scoring titles did Michael Jordan win?", 10, "scoring titles", "He retired with the highest scoring average in NBA history, 30.1 points per game.", "NBA", "https://www.nba.com/news/history-nba-legend-michael-jordan"),
  t("sp-mlb-season", SP, "medium", "How many games does each MLB team play in a regular season?", 162, "games", "That's about six months of nearly daily baseball.", ...WIKI("Major_League_Baseball_schedule")),

  // ───────────── Entertainment ─────────────
  t("en-jenga", E, "easy", "How many blocks come in a standard Jenga set?", 54, "blocks", "The tower starts 18 levels high, three blocks per level.", ...WIKI("Jenga")),
  t("en-rubiks-combos", E, "hard", "About how many quintillion ways can a Rubik's Cube be scrambled?", 43, "quintillion", "Yet any of them can be solved in 20 moves or fewer.", ...WIKI("Rubik%27s_Cube"), true),
  t("en-gods-number", E, "hard", "What's the most moves ever needed to solve any scrambled Rubik's Cube?", 20, "moves", "Mathematicians call this 'God's number'. It was proven in 2010.", ...WIKI("Rubik%27s_Cube")),
  t("en-rubiks-record", E, "hard", "How many seconds is the official world record for solving a Rubik's Cube (as of 2026)?", 2.76, "seconds", "Teodor Zajder of Poland set it in February 2026.", ...WIKI("Rubik%27s_Cube")),
  t("en-rubiks-sold", E, "hard", "About how many million Rubik's Cubes have been sold?", 500, "million", "It's often called the best-selling puzzle toy ever.", ...WIKI("Rubik%27s_Cube"), true),
  t("en-sonnets", E, "medium", "How many sonnets did Shakespeare publish in his 1609 collection?", 154, "sonnets", "The most famous begins 'Shall I compare thee to a summer's day?'", ...WIKI("Shakespeare%27s_sonnets")),
  t("en-pokemon-gen1", E, "medium", "How many Pokémon were in the original Red and Blue games?", 151, "Pokémon", "There are now more than 1,000 species.", ...WIKI("List_of_Pok%C3%A9mon")),
  t("en-pokemon-total", E, "hard", "How many Pokémon species existed through Generation IX?", 1025, "species", "The original games had just 151.", ...WIKI("List_of_Pok%C3%A9mon")),
  t("en-monopoly-houses", E, "medium", "How many little green houses come in a standard Monopoly set?", 32, "houses", "There are also 12 hotels, and running out of houses is part of the strategy.", ...WIKI("Monopoly_(game)")),
  t("en-monopoly-money", E, "hard", "How much play money comes in a modern U.S. Monopoly set?", 20580, "", "Before 2008, sets came with $15,140.", ...WIKI("Monopoly_(game)"), false, "$"),
  t("en-monopoly-cards", E, "medium", "How many Chance cards are in a Monopoly set?", 16, "cards", "There are 16 Community Chest cards too.", ...WIKI("Monopoly_(game)")),
  t("en-mozart-symphonies", E, "hard", "Mozart's symphonies are traditionally numbered up to what?", 41, "symphonies", "No. 41 is nicknamed the 'Jupiter' Symphony.", ...WIKI("List_of_symphonies_by_Wolfgang_Amadeus_Mozart")),
  t("en-youtube-first", E, "medium", "How many seconds long is 'Me at the zoo', the first video uploaded to YouTube?", 19, "seconds", "It was uploaded on April 23, 2005, and has over 400 million views.", ...WIKI("Me_at_the_zoo"), true),

  // ───────────── Technology ─────────────
  t("tech-iphone-screen", T, "medium", "How many inches across was the original 2007 iPhone screen?", 3.5, "inches", "Its camera had just 2 megapixels.", ...WIKI("IPhone_(1st_generation)")),
  t("tech-iphone-sales", T, "hard", "About how many million original iPhones were sold before it was discontinued?", 6.1, "million", "It was on sale for barely a year, until July 2008.", ...WIKI("IPhone_(1st_generation)"), true),
  t("tech-cd-minutes", T, "medium", "How many minutes of audio did a standard CD originally hold?", 74, "minutes", "Discs were later stretched to 80 minutes.", ...WIKI("Compact_disc")),
  t("tech-cd-diameter", T, "medium", "How many millimeters across is a standard CD?", 120, "mm", "A single-layer DVD is the same size but holds 4.7 GB.", ...WIKI("Compact_disc")),
  t("tech-dvd-capacity", T, "medium", "How many gigabytes does a single-layer DVD hold?", 4.7, "GB", "A dual-layer DVD holds 8.5 GB.", ...WIKI("DVD")),
  t("tech-4k-pixels", T, "hard", "About how many million pixels are on a 4K Ultra HD screen?", 8.3, "million", "That's four times as many as a 1080p HD screen.", ...WIKI("4K_resolution"), true),
  t("tech-atari-sales", T, "hard", "About how many million Atari 2600 consoles were sold?", 30, "million", "It stayed on sale until 1992.", ...WIKI("Atari_2600"), true),

  // ───────────── Money & business ─────────────
  t("mb-powerball-odds", M, "hard", "The odds of winning the Powerball jackpot are 1 in about how many million?", 292.2, "million", "The odds of winning any prize at all are about 1 in 25.", "Powerball", "https://www.powerball.com/powerball-prize-chart", true),
  t("mb-penny-cost", M, "medium", "How many cents did it cost the U.S. Mint to make one penny in 2024?", 3.69, "cents", "Losing money on every penny helped end penny production in 2025.", "CoinNews", "https://www.coinnews.net/2025/02/10/penny-costs-3-69-cents-to-make-in-2024/"),
  t("mb-nickel-cost", M, "hard", "How many cents did it cost the U.S. Mint to make one nickel in 2024?", 13.78, "cents", "That's almost three times what a nickel is worth.", "CoinNews", "https://www.coinnews.net/2025/02/10/penny-costs-3-69-cents-to-make-in-2024/"),
  t("mb-nickel-weight", M, "medium", "How many grams does a U.S. nickel weigh?", 5, "grams", "A quarter weighs 5.67 grams and a dime just 2.268 grams.", "U.S. Mint", "https://www.usmint.gov/learn/coins-and-medals/circulating-coins/coin-specifications"),
  t("mb-dime-reeds", M, "hard", "How many ridges (reeds) are on the edge of a U.S. dime?", 118, "reeds", "A quarter has 119, and a half dollar has 150.", "U.S. Mint", "https://www.usmint.gov/learn/coins-and-medals/circulating-coins/coin-specifications"),
  t("mb-half-dollar-reeds", M, "hard", "How many ridges (reeds) are on the edge of a U.S. half dollar?", 150, "reeds", "Reeded edges were first added to stop people shaving off silver.", "U.S. Mint", "https://www.usmint.gov/learn/coins-and-medals/circulating-coins/coin-specifications"),
  t("mb-liberty-copper", M, "hard", "About how many pounds of copper went into the Statue of Liberty?", 179200, "pounds", "Its copper skin slowly turned green over its first few decades.", "National Park Service", "https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm", true),

  // ───────────── Everyday life ─────────────
  t("ev-hours-year", EV, "easy", "How many hours are in a (non-leap) year?", 8760, "hours", "A leap year adds 24 more.", ...WIKI("Year")),
  t("ev-minutes-week", EV, "medium", "How many minutes are in one week?", 10080, "minutes", "That's 604,800 seconds.", ...WIKI("Week")),
  t("ev-feet-mile", EV, "easy", "How many feet are in a mile?", 5280, "feet", "The odd number comes from the old English furlong: 8 furlongs of 660 feet.", ...WIKI("Mile")),
  t("ev-liters-gallon", EV, "medium", "How many liters are in one U.S. gallon?", 3.785, "liters", "A British imperial gallon is bigger, about 4.546 liters.", "NIST", "https://www.nist.gov/pml/owm/approximate-conversions-us-customary-measures-metric", true),
  t("ev-deck-cards", EV, "easy", "How many cards are in a standard deck, not counting jokers?", 52, "cards", "Add up every card's value (Jack = 11, Queen = 12, King = 13) and you get 364.", ...WIKI("Standard_52-card_deck")),
  t("ev-toilet-flush", EV, "hard", "What's the most water, in gallons, a new U.S. toilet is allowed to use per flush?", 1.6, "gallons", "Older toilets could use 3.5 gallons or more per flush.", "U.S. EPA WaterSense", "https://www.epa.gov/system/files/documents/2024-05/ws-products-factsheet-tank-type-toilets.pdf"),
];
