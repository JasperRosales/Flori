import type { Flower } from "./types"
import { numericLanguage, roseQuantityLanguage } from "./quantity"

export const romanceFlowers: Flower[] = [
  {
    slug: "rose",
    name: "Rose",
    scientificName: "Rosa",
    family: "Rosaceae",
    alsoKnownAs: ["Queen of Flowers"],
    emoji: "🌹",
    category: "romance",
    bloomSeason: ["Late spring", "Summer", "Early autumn"],
    description:
      "The rose is the undisputed sovereign of the flower garden and the most famous flower in the world. With over 300 species and thousands of cultivars, no bloom carries more meaning: every color and every stem count speaks its own complete sentence in the language of flowers.",
    meanings: [
      {
        term: "Love & passion",
        detail:
          "Above all else, the rose is the universal emblem of romantic love — a symbol so enduring that a single bloom can declare what words cannot.",
      },
      {
        term: "Beauty & perfection",
        detail:
          "From the ancient Greeks who saw it as the perfect flower to the poets who used it as shorthand for beauty, the rose has always stood for loveliness made visible.",
      },
      {
        term: "Secrecy & confidentiality",
        detail:
          "A rose hung above a table, or carved into a ceiling, meant that what was said beneath it must never leave — the origin of the phrase “sub rosa,” literally “under the rose.”",
      },
    ],
    colorMeanings: [
      {
        color: "Red",
        hex: "#c1121f",
        meaning: "Deep, passionate love",
        detail:
          "The classic romantic rose. A red rose confesses love in its fullest, most passionate form — desire, respect, and courage all in one bloom.",
      },
      {
        color: "White",
        hex: "#f5f5f0",
        meaning: "Purity, innocence & new beginnings",
        detail:
          "White roses mean purity and virtue. They open the door to a new love, grace a wedding aisle, and also honor a quiet farewell — a flower of beginnings and gentle goodbyes.",
      },
      {
        color: "Yellow",
        hex: "#ffd166",
        meaning: "Friendship, joy & warm care",
        detail:
          "Yellow roses celebrate friendship, cheer, and new happiness. In the strict Victorian code they once signaled jealousy or fading love, but today they are pure sunshine.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Admiration, grace & gratitude",
        detail:
          "Pink roses soften the heart. Deep pink says “thank you” and honors appreciation; light pink carries gentleness, grace, and admiration.",
      },
      {
        color: "Orange",
        hex: "#f77f00",
        meaning: "Enthusiasm, desire & fascination",
        detail:
          "Orange roses blaze with energy and fascination. They speak of pride, passion, and a desire so bright it cannot be ignored.",
      },
      {
        color: "Lavender / purple",
        hex: "#9d4edd",
        meaning: "Enchantment & love at first sight",
        detail:
          "Purple and lavender roses cast a spell. They mean enchantment, wonder, and the dizzying magic of falling in love at first glance.",
      },
      {
        color: "Peach",
        hex: "#f4acb7",
        meaning: "Sincerity, gratitude & closeness",
        detail:
          "Peach roses say thank you with warmth and closeness — modesty, sincerity, and the sweetness of a genuine connection.",
      },
      {
        color: "Burgundy",
        hex: "#6a040f",
        meaning: "Unconscious beauty & devotion",
        detail:
          "Deep burgundy roses are the flowers of a love so profound it is felt before it is understood — devotion that goes deeper than words.",
      },
      {
        color: "Blue",
        hex: "#4895ef",
        meaning: "Mystery & the unattainable",
        detail:
          "True blue roses do not exist in nature, which is precisely the point: they represent the mysterious, the rare, and the unattainable.",
      },
      {
        color: "Black",
        hex: "#22223b",
        meaning: "Farewell & rebirth",
        detail:
          "Almost-black roses mark the end of something — grief, an ending, or a bold new beginning — and the solemn beauty found in both.",
      },
    ],
    quantityMeanings: roseQuantityLanguage,
    symbolism:
      "The rose has symbolized love since antiquity — the Greeks linked it to Aphrodite, the Romans to Venus, and later Christian tradition to the Virgin Mary, the “rose without thorns.” A fully open rose means love returned; a bud means a heart too young or too shy to fully open.",
    folklore:
      "According to Greek myth, the first red rose grew where drops of Adonis's blood fell after Aphrodite rushed to save him. In another telling, Aphrodite pricked her foot on a white rose's thorn, and her blood dyed the petals red forever. Napoleon's wife Joséphine kept the famous rose garden at Malmaison — her 'emperor of roses' still shapes gardens today.",
    caution:
      "Rose petals are edible, but the hips contain tiny hairs; only use varieties grown without pesticides for food or tea.",
  },
  {
    slug: "gerbera-daisy",
    name: "Gerbera Daisy",
    scientificName: "Gerbera jamesonii",
    family: "Asteraceae",
    alsoKnownAs: ["Transvaal daisy", "Barberton daisy"],
    emoji: "🌸",
    category: "romance",
    bloomSeason: ["Spring", "Summer", "Autumn"],
    description:
      "The gerbera is one of the cheeriest flowers in the world, with enormous daisy-like heads in almost every color imaginable. It has its own complete language: each hue carries a distinct meaning, and the number of stems you give changes the entire message.",
    meanings: [
      {
        term: "Cheerfulness & happiness",
        detail:
          "The gerbera is the flower of pure, radiant happiness. Its bright face seems to smile, which is why it is the go-to flower for celebrations, birthdays, and good news.",
      },
      {
        term: "Innocence & purity",
        detail:
          "Especially in white, the gerbera represents the simple, trusting innocence of a heart that is still young and open.",
      },
      {
        term: "Sunshine & optimism",
        detail:
          "Like a miniature sun, the gerbera lifts moods and promises brighter days — a natural antidepressant in bloom.",
      },
    ],
    colorMeanings: [
      {
        color: "Red",
        hex: "#d00000",
        meaning: "Deep love & “unconscious in love”",
        detail:
          "A red gerbera says love that runs deep — passion that has moved past the surface and taken hold without even being noticed at first.",
      },
      {
        color: "Pink",
        hex: "#f484b8",
        meaning: "Adoration & admiration",
        detail:
          "Pink gerberas are a softer confession — admiration, affection, and grateful appreciation for someone dear.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Purity & innocence",
        detail:
          "White gerberas mean innocence, purity, and sincerity. They say “I am honest with you and trust you completely.”",
      },
      {
        color: "Yellow",
        hex: "#ffca3a",
        meaning: "Cheerfulness, warmth & happiness",
        detail:
          "Yellow gerberas are bottled sunshine — joy, warmth, and the kind of everyday happiness that brightens a whole room.",
      },
      {
        color: "Orange",
        hex: "#fb8500",
        meaning: "Warmth, sunshine & enthusiasm",
        detail:
          "Orange gerberas radiate energy and enthusiasm, carrying the warmth of a golden afternoon and a bright, eager spirit.",
      },
      {
        color: "Purple / violet",
        hex: "#7b2cbf",
        meaning: "Respect & royalty",
        detail:
          "Purple gerberas offer respect and admiration of a more serious kind — honor, dignity, and a touch of royal charm.",
      },
      {
        color: "Green",
        hex: "#2a9d8f",
        meaning: "Youth, renewal & growth",
        detail:
          "Green gerberas celebrate fresh starts, growing friendships, and the renewal that comes with each new season.",
      },
      {
        color: "Blue",
        hex: "#4cc9f0",
        meaning: "Rarity & mystery",
        detail:
          "Because true blue gerberas are created rather than grown, they stand for the rare, the mysterious, and the hard-to-find.",
      },
    ],
    quantityMeanings: numericLanguage,
    symbolism:
      "The gerbera is the fifth most popular flower in the world and the classic answer to “the flower that means happiness.” A single gerbera given to a partner is a bright, uncomplicated declaration of cheer and love; three stems turn that joy into the unmistakable words “I love you.”",
    folklore:
      "The gerbera was discovered in South Africa in the late 1800s and named for Traugott Gerber, a German botanist who traveled Africa in the 18th century. In the Victorian language of flowers it was considered too bold and too common for the drawing room, but modern givers adore its sincerity — what it lacks in shy subtlety it makes up for in honest joy.",
  },
  {
    slug: "carnation",
    name: "Carnation",
    scientificName: "Dianthus caryophyllus",
    family: "Caryophyllaceae",
    alsoKnownAs: ["Dianthus", "Clove pink"],
    emoji: "💐",
    category: "romance",
    bloomSeason: ["Spring", "Summer"],
    description:
      "The carnation is one of the oldest cultivated flowers in the world, prized for its ruffled petals, spicy-sweet clove scent, and a meaning that changes completely with its color. It is the flower of fascination and of a mother's enduring love.",
    meanings: [
      {
        term: "Fascination & distinction",
        detail:
          "Carnations have long meant fascination — the spell another person casts on you — and the distinct, unmissable charm of the bloom itself.",
      },
      {
        term: "Mother's love",
        detail:
          "In the modern West, the pink carnation has become the symbol of motherhood and the emblem of Mother's Day.",
      },
      {
        term: "Love & devotion",
        detail:
          "Whichever color is chosen, the carnation carries warmth and devotion — an honest, dependable kind of love.",
      },
    ],
    colorMeanings: [
      {
        color: "Red",
        hex: "#c1121f",
        meaning: "Admiration & “my heart aches for you”",
        detail:
          "A red carnation says your heart aches with love and admiration. It is a passionate declaration in ruffled petals.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Pure & sweet love",
        detail:
          "White carnations mean pure love, sweet innocence, and good luck — a favorite in wedding bouquets.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "“I'll never forget you”",
        detail:
          "Pink carnations carry the heartfelt promise of remembrance — “I will never forget you” — and a mother's abiding affection.",
      },
      {
        color: "Yellow",
        hex: "#ffd166",
        meaning: "Disappointment & rejection",
        detail:
          "In Victorian floriography, yellow carnations meant disappointment, disdain, or a gentle “no.” (In some cultures they simply mean cheer — read the room.)",
      },
      {
        color: "Purple",
        hex: "#9d4edd",
        meaning: "Capriciousness",
        detail:
          "Purple carnations hinted at a fickle heart — changeable, unpredictable moods in a lover.",
      },
      {
        color: "Green",
        hex: "#2a9d8f",
        meaning: "Nature, health & renewal",
        detail:
          "Green carnations (naturally produced since the 20th century) celebrate nature, vitality, and St. Patrick's Day cheer.",
      },
    ],
    symbolism:
      "The name Dianthus comes from the Greek for “flower of the gods” (dios anthos). Carnations have crowned heroes, decorated festivals, and comforted mourners for over two thousand years. In Korea they are the flower of love and of parents; in many Western countries they are the flower of the mother.",
    folklore:
      "Christian legend says carnations first bloomed from the Virgin Mary's tears as she wept on the road to Calvary — which is why pink carnations came to represent a mother's sorrow and love. In another tale, carnations were used by English dukes and common folk alike as the token of a secret romance, tucked into a pocket or a lapel.",
  },
  {
    slug: "tulip",
    name: "Tulip",
    scientificName: "Tulipa",
    family: "Liliaceae",
    alsoKnownAs: ["The Sultan of Flowers"],
    emoji: "🌷",
    category: "romance",
    bloomSeason: ["Spring"],
    description:
      "The tulip is the flower of perfect, enduring love — a bloom that became so beloved it once crashed a national economy. Its clean cup shape and rainbow of colors make it a garden essential and a full dictionary of its own.",
    meanings: [
      {
        term: "Perfect, enduring love",
        detail:
          "The tulip is the classic gift to say “my love for you is perfect, deep, and everlasting.”",
      },
      {
        term: "Declaration of love",
        detail:
          "Giving tulips is a straightforward confession — a heart offered openly, without games.",
      },
      {
        term: "Fame & elegance",
        detail:
          "In the Ottoman Empire the tulip was a symbol of paradise on earth, grace, and the glory of the sultan's court.",
      },
    ],
    colorMeanings: [
      {
        color: "Red",
        hex: "#c1121f",
        meaning: "True love",
        detail:
          "Red tulips declare true, consuming love — the most romantic of all the tulips.",
      },
      {
        color: "Yellow",
        hex: "#ffca3a",
        meaning: "Cheerful sunshine",
        detail:
          "Yellow tulips bring sunshine and cheer into someone's life; in the strict Victorian code they could also mean “hopeless love.”",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Forgiveness & worthiness",
        detail:
          "White tulips ask for forgiveness, offer purity, and acknowledge that someone is worthy of love.",
      },
      {
        color: "Pink",
        hex: "#f484b8",
        meaning: "Affection & caring",
        detail:
          "Pink tulips mean affection, good wishes, and a caring heart — love that is warm rather than consuming.",
      },
      {
        color: "Purple",
        hex: "#7b2cbf",
        meaning: "Royalty & nobility",
        detail:
          "Purple tulips speak of royalty, nobility, and an admiration that borders on reverence.",
      },
    ],
    symbolism:
      "The tulip was brought to Europe from the Ottoman Empire in the 16th century and sparked “Tulip Mania” in 1630s Holland, when single bulbs sold for more than a house. The broken, flame-streaked petals of the most prized bulbs are actually the result of a virus — a reminder that the most beautiful things are often the most fragile.",
    folklore:
      "A Persian legend tells of Prince Farhad, who loved a maiden named Shirin. Told she had died, he flung himself from a cliff in grief, and red tulips grew from each drop of his blood — making the tulip forever the flower of perfect, undying love.",
  },
  {
    slug: "lily",
    name: "Lily",
    scientificName: "Lilium",
    family: "Liliaceae",
    alsoKnownAs: ["The Madonna flower"],
    emoji: "🌺",
    category: "romance",
    bloomSeason: ["Summer"],
    description:
      "The lily is a flower of grandeur and grace, its trumpet-shaped blossoms among the most regal in any garden. It is the symbol of purity, majesty, and a soul refined by love.",
    meanings: [
      {
        term: "Purity & virtue",
        detail:
          "The white lily is the age-old symbol of purity, chastity, and virtue — the flower most associated with the Virgin Mary.",
      },
      {
        term: "Majesty & dignity",
        detail:
          "With its towering stem and dramatic blooms, the lily carries the majesty of royalty and a commanding, elegant dignity.",
      },
      {
        term: "Motherhood",
        detail:
          "Lilies have become symbols of motherhood and feminine grace, often placed beside new mothers and in Mother's Day arrangements.",
      },
    ],
    colorMeanings: [
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Purity, chastity & virtue",
        detail:
          "White lilies are the flowers of innocence and refinement — the classic lily of purity.",
      },
      {
        color: "Yellow",
        hex: "#ffca3a",
        meaning: "Gratitude & joy",
        detail:
          "Yellow lilies celebrate gratitude, joy, and the warmth of a sunny day shared with someone you love.",
      },
      {
        color: "Orange",
        hex: "#fb8500",
        meaning: "Passion & confidence",
        detail:
          "Orange lilies burn with passion, pride, and confidence — a bold, self-assured bloom.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Prosperity & abundance",
        detail:
          "Pink lilies carry wishes for prosperity, good fortune, and an abundant life.",
      },
      {
        color: "Red",
        hex: "#c1121f",
        meaning: "Passionate love",
        detail:
          "Red lilies are flames of passionate love — desire made visible in petals.",
      },
    ],
    symbolism:
      "The stargazer lily, with its upward-facing, star-shaped bloom, symbolizes ambition, success, and wealth — a flower for someone reaching for the top. The Easter lily signals resurrection and hope, which is why it fills churches each spring.",
    folklore:
      "Greek myth says the lily sprang from the milk of Hera as it spilled across the heavens to form the Milky Way. In Christian art the archangel Gabriel is shown presenting the Madonna lily to Mary at the Annunciation. Its trumpet shape has long been read as the voice of hope calling across the garden.",
    caution:
      "Lilies are highly toxic to cats — even a small nibble of petal or pollen can cause kidney failure. Keep them far from feline companions.",
  },
  {
    slug: "calla-lily",
    name: "Calla Lily",
    scientificName: "Zantedeschia aethiopica",
    family: "Araceae",
    alsoKnownAs: ["Arum lily"],
    emoji: "🪷",
    category: "romance",
    bloomSeason: ["Late spring", "Summer"],
    description:
      "The calla lily is a study in sculptural elegance — a single, sweeping petal wrapped around a golden spadix. It represents purity, faithfulness, and the majestic beauty of restraint.",
    meanings: [
      {
        term: "Purity & innocence",
        detail:
          "The calla lily's clean white trumpet has long stood for purity, innocence, and a heart untouched by compromise.",
      },
      {
        term: "Faithfulness",
        detail:
          "Because it returns every year, the calla lily has come to mean constancy and faithfulness — love that endures and returns.",
      },
      {
        term: "Resurrection & rebirth",
        detail:
          "In Christian tradition, calla lilies at Easter represent the resurrection — renewal after darkness.",
      },
    ],
    colorMeanings: [
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Purity & innocence",
        detail:
          "White calla lilies are the purest of the pure — innocence, honesty, and elegant grace.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Admiration & appreciation",
        detail:
          "Pink callas offer admiration and heartfelt appreciation — a beautiful way to say thank you.",
      },
      {
        color: "Purple",
        hex: "#7b2cbf",
        meaning: "Passion & royalty",
        detail:
          "Purple callas fuse passion with royalty — intense feeling carried with regal dignity.",
      },
      {
        color: "Black",
        hex: "#2b2d42",
        meaning: "Mystery & elegance",
        detail:
          "The famous black calla lily is a flower of mystery, sophistication, and striking, dramatic elegance.",
      },
    ],
    symbolism:
      "The calla lily is the wedding flower of choice for couples who value modern elegance. In Greek art it was depicted as the cup of the gods; in 20th-century art it became Georgia O'Keeffe's most celebrated subject — a flower read as both purity and desire.",
    folklore:
      "The name honors the Italian botanist Francesco Zantedeschi. In Christian iconography the calla lily appears at the Annunciation, its trumpet shape said to echo the golden horn of abundance — a flower that pours blessings rather than speaking them.",
    caution:
      "All parts of the calla lily are toxic if eaten; keep out of reach of pets and children.",
  },
  {
    slug: "orchid",
    name: "Orchid",
    scientificName: "Orchidaceae",
    family: "Orchidaceae",
    alsoKnownAs: ["The exotic queen"],
    emoji: "🦋",
    category: "romance",
    bloomSeason: ["Varies by species"],
    description:
      "With over 25,000 species, the orchid family is one of the largest and most varied on Earth. It is the flower of beauty, luxury, and refined love — an exotic bloom that captivates with its symmetry and its patience, since some orchids wait years to flower.",
    meanings: [
      {
        term: "Beauty & refinement",
        detail:
          "The orchid represents rare, refined beauty — elegance that is both exotic and precise.",
      },
      {
        term: "Luxury & strength",
        detail:
          "Historically a flower of the wealthy, the orchid also embodies strength and virility; in ancient Greece it was believed the flower's roots shaped a child's future.",
      },
      {
        term: "Love & fertility",
        detail:
          "In Chinese tradition the orchid is the flower of friendship, love, and fertility — a symbol of refined human connection.",
      },
    ],
    colorMeanings: [
      {
        color: "Purple",
        hex: "#7b2cbf",
        meaning: "Royalty & admiration",
        detail:
          "Purple orchids express admiration, respect, and royal dignity.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Purity & elegance",
        detail:
          "White orchids carry purity, innocence, and understated luxury — a favorite for weddings.",
      },
      {
        color: "Pink",
        hex: "#f484b8",
        meaning: "Affection & grace",
        detail:
          "Pink orchids say “I care for you” with grace and gentle, sweet affection.",
      },
      {
        color: "Yellow",
        hex: "#ffca3a",
        meaning: "Friendship & new beginnings",
        detail:
          "Yellow orchids celebrate friendship, joy, and bright new beginnings.",
      },
    ],
    symbolism:
      "In Victorian England, gifting an exotic orchid was the grandest of gestures — a message of rare and refined passion. The phalaenopsis, or moth orchid, has become the modern favorite; its long arching stem of blooms says “I love you” with patience and elegance.",
    folklore:
      "In Greek myth, Orchis was the son of a satyr and a nymph who tore apart a sacrificial bull in a frenzy; the gods turned him into the flower that bears his name. In 19th-century Europe, “orchid fever” sent plant hunters to distant jungles — many died hunting flowers so prized that a single bloom could fund an expedition.",
  },
  {
    slug: "hydrangea",
    name: "Hydrangea",
    scientificName: "Hydrangea macrophylla",
    family: "Hydrangeaceae",
    alsoKnownAs: ["Hortensia"],
    emoji: "💜",
    category: "romance",
    bloomSeason: ["Summer", "Early autumn"],
    description:
      "The hydrangea is a cloud of small blossoms that shifts color with the acidity of its soil — a flower that literally changes meaning with its environment. It is the flower of heartfelt emotion, gratitude, and honest feeling.",
    meanings: [
      {
        term: "Gratitude & heartfelt emotion",
        detail:
          "Hydrangeas are given to say thank you for understanding — a bloom that acknowledges emotion felt deeply and sincerely.",
      },
      {
        term: "Grace & beauty",
        detail:
          "With its lush, abundant head of petals, the hydrangea symbolizes grace, beauty, and generosity of spirit.",
      },
      {
        term: "Boastfulness (historically)",
        detail:
          "In the strict Victorian code, a hydrangea could signal vanity or boastfulness — a warning that too many petals can mean too much pride.",
      },
    ],
    colorMeanings: [
      {
        color: "Blue",
        hex: "#4cc9f0",
        meaning: "Understanding & forgiveness",
        detail:
          "Blue hydrangeas say “I understand you” and offer forgiveness — calm, clear, and honest.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Heartfelt love",
        detail:
          "Pink hydrangeas carry sincere, heartfelt emotion — genuine romantic feeling offered openly.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Vanity (historically) or purity",
        detail:
          "White hydrangeas were once a caution about vanity; today they are loved for purity, grace, and devotion.",
      },
      {
        color: "Purple",
        hex: "#7b2cbf",
        meaning: "“I want to know you”",
        detail:
          "Purple hydrangeas express a wish to understand someone more deeply — curiosity and desire for connection.",
      },
    ],
    symbolism:
      "The hydrangea is a flower of mixed reputation: beloved today as a wedding and anniversary bloom, it was once viewed with suspicion in Victorian England, where its meaning of “boastfulness” could be a subtle insult. Its name comes from the Greek hydor (water) and angeion (vessel), a nod to its thirsty, cup-shaped blooms.",
    folklore:
      "In Japan, hydrangeas are given during the rainy season and associated with gratitude and apology. A Japanese legend tells of an emperor who sent hydrangeas to the family of a girl he had wronged — its petals a plea for forgiveness in a language that needed no words.",
  },
  {
    slug: "peony",
    name: "Peony",
    scientificName: "Paeonia",
    family: "Paeoniaceae",
    alsoKnownAs: ["The King of Flowers"],
    emoji: "🌼",
    category: "romance",
    bloomSeason: ["Late spring"],
    description:
      "The peony is a massive, fragrant puff of petals and the reigning flower of the late-spring garden. In China it is the “King of Flowers,” emblem of romance, prosperity, and good fortune.",
    meanings: [
      {
        term: "Romance & a happy marriage",
        detail:
          "Peonies symbolize a blissful, prosperous marriage — which is why they fill so many wedding bouquets.",
      },
      {
        term: "Prosperity & good fortune",
        detail:
          "In Chinese culture the peony means riches, honor, and the good fortune that crowns a life well lived.",
      },
      {
        term: "Bashfulness",
        detail:
          "In Victorian floriography the peony could also mean shame or bashfulness — a blushing bloom that hides its center in layers of petals.",
      },
    ],
    colorMeanings: [
      {
        color: "Red",
        hex: "#d00000",
        meaning: "Love, honor & respect",
        detail:
          "Red peonies are the ultimate wish for love and honor — passionate romance with dignity.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Romance & happiness",
        detail:
          "Pink peonies are the flower of happy marriages and gentle, blossoming romance.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Elegance & bashfulness",
        detail:
          "White peonies mean elegance, shamefaced modesty, and a shy, beautiful soul.",
      },
    ],
    symbolism:
      "The peony's dense, layered bloom made it a symbol of wealth and nobility in imperial China and of a full, prosperous life in Japan. In the West it became the flower of a happy marriage — its very fullness a promise of abundance.",
    folklore:
      "The flower is named for Paeon, a physician in Greek myth who healed the gods and was saved from a jealous teacher's wrath by being turned into the flower that bears his name. In China, legend holds that the Empress Wu was the only ruler the peony would bow to — when she commanded all flowers to bloom in winter, only the peony refused, and she exiled it for its pride.",
  },
  {
    slug: "ranunculus",
    name: "Ranunculus",
    scientificName: "Ranunculus asiaticus",
    family: "Ranunculaceae",
    alsoKnownAs: ["Persian buttercup", "Coyote's eyes"],
    emoji: "🌹",
    category: "romance",
    bloomSeason: ["Spring", "Early summer"],
    description:
      "The ranunculus is a rose-like bloom built from dozens of paper-thin layers of petals, available in a palette that rivals the rose. It is the flower of charm, radiance, and being dazzlingly attractive.",
    meanings: [
      {
        term: "Charm & radiance",
        detail:
          "Ranunculus means you are utterly charming and radiant — a person whose presence lights up the room.",
      },
      {
        term: "Attraction",
        detail:
          "The ranunculus says “I am dazzled by your charms,” a compliment wrapped in countless silken petals.",
      },
      {
        term: "Reconciliation",
        detail:
          "Because it is a flower of pure beauty without dark history, ranunculus is often used to say “let's start again.”",
      },
    ],
    symbolism:
      "The ranunculus has become the modern flower of choice for weddings and proposals because it carries the romance of a rose with none of the heavier symbolic baggage. Its name comes from the Latin rana (frog) — the wild species grows in damp, frog-filled meadows.",
    folklore:
      "A Native American tale says the wild ranunculus was once a shy young man watching over his people; he was turned into the gleaming flower so he could continue to watch the stars — which is why the flower's center still glistens like a small golden eye.",
  },
  {
    slug: "sweet-pea",
    name: "Sweet Pea",
    scientificName: "Lathyrus odoratus",
    family: "Fabaceae",
    alsoKnownAs: ["Lathyrus"],
    emoji: "🦋",
    category: "romance",
    bloomSeason: ["Spring", "Early summer"],
    description:
      "The sweet pea is a fragrant, winged bloom that clings and climbs, beloved for its scent and its soft, pastel colors. It is the flower of blissful pleasure, gratitude, and fond goodbyes.",
    meanings: [
      {
        term: "Blissful pleasure",
        detail:
          "The sweet pea represents delicate, blissful pleasure — the simple joy of a beautiful moment shared.",
      },
      {
        term: "Gratitude",
        detail:
          "Giving sweet peas says thank you for a kindness received, offered with genuine warmth.",
      },
      {
        term: "Goodbye & farewell",
        detail:
          "In the language of flowers, sweet peas say “thank you for a lovely time” and “goodbye for now” — a bittersweet flower of partings.",
      },
    ],
    symbolism:
      "The sweet pea became enormously popular in the Victorian era, its sweet scent making it a favorite in the garden and the parlor alike. It is also the state flower of New Hampshire and a favorite of the British royal gardens.",
    folklore:
      "The modern sweet pea descends from seeds a Sicilian monk sent to an English schoolmaster, Henry Eckford, who spent decades breeding ever-more-beautiful varieties. It is said that a garden of sweet peas carries a love that lingers even after the season ends — a gentle promise to remember each other.",
  },
  {
    slug: "gardenia",
    name: "Gardenia",
    scientificName: "Gardenia jasminoides",
    family: "Rubiaceae",
    alsoKnownAs: ["Cape jasmine"],
    emoji: "🤍",
    category: "romance",
    bloomSeason: ["Summer"],
    description:
      "The gardenia is a waxy white bloom of intoxicating scent, carried in the hair or pinned to a lapel. It is the flower of secret love, purity, and a refinement so total it needs no ornament.",
    meanings: [
      {
        term: "Secret love",
        detail:
          "The gardenia whispers of a love kept hidden — feelings too precious to speak aloud.",
      },
      {
        term: "Purity & sweetness",
        detail:
          "Its flawless white petals stand for purity, sweetness, and a heart without pretense.",
      },
      {
        term: "“You are lovely”",
        detail:
          "A gardenia given to someone is a graceful way of saying “you are lovely, inside and out.”",
      },
    ],
    symbolism:
      "In the South, the gardenia is a garden icon and a symbol of refinement and grace. Worn in the hair, it traditionally said “I am yours” — a flower that speaks through scent as much as sight.",
    folklore:
      "Named for the Scottish-American botanist Alexander Garden, the gardenia has been a favorite of singers and romantics for a century. In the Victorian era it was worn by both men and women as the ultimate symbol of secret admiration — a flower so fragrant it needed no confession.",
  },
  {
    slug: "jasmine",
    name: "Jasmine",
    scientificName: "Jasminum",
    family: "Oleaceae",
    alsoKnownAs: ["Jessi", "Yasmin"],
    emoji: "🌿",
    category: "romance",
    bloomSeason: ["Summer", "Autumn"],
    description:
      "Jasmine's tiny white or yellow flowers release one of the most beloved scents on Earth, especially potent at night. It is the flower of sensuality, love, and divine grace.",
    meanings: [
      {
        term: "Sensuality & love",
        detail:
          "Jasmine means sensual, romantic love — a flower whose scent is practically a courtship in itself.",
      },
      {
        term: "Grace & elegance",
        detail:
          "Delicate and white, jasmine carries grace, elegance, and a dignified beauty.",
      },
      {
        term: "“Gift from God”",
        detail:
          "In several traditions the name itself means “gift from God,” and the flower is offered to the divine in temples across Asia.",
      },
    ],
    symbolism:
      "Jasmine is sacred in India, where garlands of it adorn brides and altars; in Indonesia and the Philippines it represents purity and fidelity. It is also a popular wedding flower across cultures because its scent is said to deepen a couple's love.",
    folklore:
      "In the tale of the Arabian Nights, Scheherazade wove stories through the night with jasmine-scented air around her. In Indian legend, jasmine was brought from paradise so that mortals might know the scent of the divine — a flower that reveals itself fully only after the sun has gone down.",
  },
  {
    slug: "lilac",
    name: "Lilac",
    scientificName: "Syringa",
    family: "Oleaceae",
    alsoKnownAs: ["Syringa"],
    emoji: "🪻",
    category: "romance",
    bloomSeason: ["Spring"],
    description:
      "The lilac is a cone of fragrant blooms that announces spring from hedgerows and dooryards. It is the flower of first love and youthful innocence, sweet with the ache of a memory.",
    meanings: [
      {
        term: "First love",
        detail:
          "Purple lilacs are the flower of first love — the tenderness of the very first heart to hold yours.",
      },
      {
        term: "Youthful innocence",
        detail:
          "White lilacs mean youthful innocence and purity — a heart that has not yet learned to be guarded.",
      },
      {
        term: "Remembrance",
        detail:
          "Lilacs carry the bittersweet memory of loves gone by — which is why they crowd so many grandfathers' gardens.",
      },
    ],
    colorMeanings: [
      {
        color: "Purple",
        hex: "#9d4edd",
        meaning: "First love",
        detail:
          "Purple lilacs celebrate the heady rush of first love — the first bloom of a first heart.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Youthful innocence",
        detail:
          "White lilacs mean purity, modesty, and the innocence of a young heart.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "A tender, lasting love",
        detail:
          "Pink lilacs carry the softer shades of love — tender affection meant to last.",
      },
    ],
    symbolism:
      "In the Victorian language of flowers the lilac was a flower of restraint: purple said “do you still love me?” while white said “let's love again, innocently.” It has been a symbol of the Easter season and of renewal, its scent marking the very start of spring.",
    folklore:
      "Greek myth tells of Pan, the goat-god, who loved the nymph Syrinx; she fled and was turned into reeds. The lilac bush (Syringa) was said to have grown from those reeds — a flower born of a love that could not be caught.",
  },
  {
    slug: "hyacinth",
    name: "Hyacinth",
    scientificName: "Hyacinthus orientalis",
    family: "Asparagaceae",
    alsoKnownAs: ["Garden hyacinth"],
    emoji: "💠",
    category: "romance",
    bloomSeason: ["Spring"],
    description:
      "The hyacinth is a dense, fragrant spike of star-shaped flowers, among the first to bloom after winter. It is a flower of sincerity, playfulness, and constancy — with a color for nearly every feeling.",
    meanings: [
      {
        term: "Sincerity",
        detail:
          "The hyacinth means “I am sincere” — a flower of honest, open-hearted feeling.",
      },
      {
        term: "Playfulness & sport",
        detail:
          "In the Victorian code, the hyacinth was also the flower of play and games — a light, joyful bloom.",
      },
      {
        term: "Constancy",
        detail:
          "Blue hyacinths represent constancy — a steady, unwavering heart.",
      },
    ],
    colorMeanings: [
      {
        color: "Blue",
        hex: "#4895ef",
        meaning: "Constancy & sincerity",
        detail:
          "Blue hyacinths are the flower of constancy — honest, steady, sincere devotion.",
      },
      {
        color: "Purple",
        hex: "#7b2cbf",
        meaning: "Sorrow & forgiveness",
        detail:
          "Purple hyacinths say “I am sorry, please forgive me” — a humble request wrapped in petals.",
      },
      {
        color: "Pink",
        hex: "#f4978e",
        meaning: "Playfulness",
        detail:
          "Pink hyacinths mean play and sport — lighthearted, joyful affection.",
      },
      {
        color: "White",
        hex: "#f8f9fa",
        meaning: "Loveliness & prayers",
        detail:
          "White hyacinths are flowers of loveliness, purity, and quiet prayer.",
      },
      {
        color: "Red",
        hex: "#d00000",
        meaning: "“I'm sorry”",
        detail:
          "Red hyacinths are another apology — a request for forgiveness, offered in crimson.",
      },
    ],
    symbolism:
      "In Persia, hyacinths are the flowers of spring and of Nowruz, the new year. Their bell-shaped florets were said to spell out the word for truth — a flower that speaks honestly.",
    folklore:
      "The hyacinth is named for Hyacinthus, a beautiful youth loved by Apollo. When the wind god Zephyrus, jealous of the love Apollo bore him, killed the boy with a discus, Apollo caused a flower to grow from his spilled blood — its petals marked with the sound of grief. Modern hyacinths still bear the flecked pattern of that ancient sorrow.",
  },
  {
    slug: "baby-s-breath",
    name: "Baby's Breath",
    scientificName: "Gypsophila paniculata",
    family: "Caryophyllaceae",
    alsoKnownAs: ["Gypsophila"],
    emoji: "☁️",
    category: "romance",
    bloomSeason: ["Summer"],
    description:
      "Baby's breath is a frothy cloud of tiny white blooms that frames every grand arrangement. It is the flower of innocence, purity, and everlasting love — the soft breath that carries all other flowers.",
    meanings: [
      {
        term: "Innocence & purity",
        detail:
          "Its delicate white blossoms symbolize innocence, purity, and a gentle, untouched heart.",
      },
      {
        term: "Everlasting love",
        detail:
          "Because it dries beautifully and lasts, baby's breath has come to mean enduring, everlasting love.",
      },
      {
        term: "New beginnings",
        detail:
          "It is a staple of wedding bouquets, symbolizing the pure, hopeful start of a shared life.",
      },
    ],
    symbolism:
      "Though it is the quiet filler of the flower world, baby's breath carries its own message: faithfulness and forever. Its name in Greek, Gypsophila, means “lover of chalk,” a tribute to the poor, rocky soil it thrives in — a flower that makes beauty out of hardship.",
    folklore:
      "Baby's breath earned its name because the tiny blossoms resemble the soft, sweet breath of a newborn — and, some say, the promise of new life they bring to every bouquet they grace.",
  },
]
