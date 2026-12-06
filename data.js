/* Demo data for Tabaq: today's menu, allergens and pickup slots.
   In a real product this would come from the canteen's server (API). */

window.TABAQ_DATA = (function () {
  // The 14 standard allergens (EU list), shown as text, never only as icons.
  const ALLERGENS = [
    { id: "gluten",      kz: "Глютен",            ru: "Глютен",          en: "Gluten" },
    { id: "crustaceans", kz: "Шаянтәрізділер",    ru: "Ракообразные",    en: "Crustaceans" },
    { id: "eggs",        kz: "Жұмыртқа",          ru: "Яйца",            en: "Eggs" },
    { id: "fish",        kz: "Балық",             ru: "Рыба",            en: "Fish" },
    { id: "peanuts",     kz: "Жержаңғақ",         ru: "Арахис",          en: "Peanuts" },
    { id: "soy",         kz: "Соя",               ru: "Соя",             en: "Soy" },
    { id: "milk",        kz: "Сүт",               ru: "Молоко",          en: "Milk" },
    { id: "nuts",        kz: "Жаңғақтар",         ru: "Орехи",           en: "Tree nuts" },
    { id: "celery",      kz: "Балдыркөк",         ru: "Сельдерей",       en: "Celery" },
    { id: "mustard",     kz: "Қыша",              ru: "Горчица",         en: "Mustard" },
    { id: "sesame",      kz: "Күнжіт",            ru: "Кунжут",          en: "Sesame" },
    { id: "sulphites",   kz: "Сульфиттер",        ru: "Сульфиты",        en: "Sulphites" },
    { id: "lupin",       kz: "Люпин",             ru: "Люпин",           en: "Lupin" },
    { id: "molluscs",    kz: "Моллюскалар",       ru: "Моллюски",        en: "Molluscs" }
  ];

  const CATEGORIES = [
    { id: "hot",    kz: "Ыстық тағамдар", ru: "Горячее",  en: "Hot dishes", hue: "#C9763E" },
    { id: "soup",   kz: "Сорпалар",       ru: "Супы",     en: "Soups",      hue: "#B4492F" },
    { id: "salad",  kz: "Салаттар",       ru: "Салаты",   en: "Salads",     hue: "#5E8C3A" },
    { id: "bakery", kz: "Тоқаштар",       ru: "Выпечка",  en: "Bakery",     hue: "#D69A3C" },
    { id: "drinks", kz: "Сусындар",       ru: "Напитки",  en: "Drinks",     hue: "#7A5A3A" }
  ];

  // stock = portions left today; 0 means "sold out"
  const DISHES = [
    { id: "plov",    cat: "hot",    price: 1200, portion: "350 g", kcal: 620, protein: 24, allergens: [], veg: false, stock: 12,
      kz: "Сиыр етімен палау", ru: "Плов с говядиной", en: "Plov with beef" },
    { id: "manti",   cat: "hot",    price: 1100, portion: "4 × 80 g", kcal: 540, protein: 26, allergens: ["gluten"], veg: false, stock: 20,
      kz: "Манты", ru: "Манты", en: "Manti" },
    { id: "lagman",  cat: "hot",    price: 1150, portion: "400 g", kcal: 580, protein: 22, allergens: ["gluten", "celery"], veg: false, stock: 0,
      kz: "Лағман", ru: "Лагман", en: "Lagman" },
    { id: "cutlet",  cat: "hot",    price: 950,  portion: "300 g", kcal: 480, protein: 32, allergens: ["eggs", "gluten"], veg: false, stock: 25,
      kz: "Тауық котлеті, қарақұмық", ru: "Куриная котлета с гречкой", en: "Chicken cutlet with buckwheat" },
    { id: "borsch",  cat: "soup",   price: 600,  portion: "300 ml", kcal: 210, protein: 9, allergens: ["celery"], veg: false, stock: 30,
      kz: "Борщ", ru: "Борщ", en: "Borsch" },
    { id: "lentil",  cat: "soup",   price: 550,  portion: "300 ml", kcal: 230, protein: 12, allergens: ["celery"], veg: true, stock: 18,
      kz: "Жасымық сорпасы", ru: "Чечевичный суп", en: "Lentil soup" },
    { id: "olivier", cat: "salad",  price: 500,  portion: "150 g", kcal: 290, protein: 8, allergens: ["eggs", "mustard"], veg: false, stock: 15,
      kz: "Оливье", ru: "Оливье", en: "Olivier salad" },
    { id: "veggie",  cat: "salad",  price: 450,  portion: "150 g", kcal: 90, protein: 2, allergens: [], veg: true, stock: 22,
      kz: "Көкөніс салаты", ru: "Овощной салат", en: "Fresh vegetable salad" },
    { id: "samsa",   cat: "bakery", price: 350,  portion: "1 pc", kcal: 380, protein: 14, allergens: ["gluten", "sesame"], veg: false, stock: 40,
      kz: "Тандыр самса", ru: "Самса тандырная", en: "Tandoor samsa" },
    { id: "baursak", cat: "bakery", price: 200,  portion: "5 pcs", kcal: 260, protein: 6, allergens: ["gluten", "milk", "eggs"], veg: true, stock: 50,
      kz: "Бауырсақ", ru: "Баурсаки", en: "Baursaks" },
    { id: "tea",     cat: "drinks", price: 100,  portion: "250 ml", kcal: 2, protein: 0, allergens: [], veg: true, stock: 99,
      kz: "Қара шай", ru: "Чёрный чай", en: "Black tea" },
    { id: "kompot",  cat: "drinks", price: 200,  portion: "250 ml", kcal: 110, protein: 0, allergens: [], veg: true, stock: 60,
      kz: "Компот", ru: "Компот", en: "Fruit kompot" },
    { id: "ayran",   cat: "drinks", price: 250,  portion: "250 ml", kcal: 90, protein: 7, allergens: ["milk"], veg: true, stock: 35,
      kz: "Айран", ru: "Айран", en: "Ayran" }
  ];

  // 10-minute pickup slots; `taken` = orders already booked by other students
  const SLOTS = [
    { id: "11:50", capacity: 30, taken: 18 },
    { id: "12:00", capacity: 30, taken: 30 },
    { id: "12:10", capacity: 30, taken: 26 },
    { id: "12:20", capacity: 30, taken: 12 },
    { id: "12:30", capacity: 30, taken: 5 },
    { id: "12:40", capacity: 30, taken: 0 },
    { id: "12:50", capacity: 30, taken: 2 }
  ];

  return { ALLERGENS, CATEGORIES, DISHES, SLOTS };
})();
