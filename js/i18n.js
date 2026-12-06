/* Interface strings in three languages. Kazakh is the default.
   t("key", { n: 3 }) returns the string in the current language
   and replaces {n} with the value. */

window.I18N = (function () {
  const S = {
    // Onboarding
    tagline:        { kz: "Кезексіз түскі ас", ru: "Обед без очереди", en: "Lunch without the queue" },
    chooseLang:     { kz: "Тілді таңдаңыз", ru: "Выберите язык", en: "Choose your language" },
    continue:       { kz: "Жалғастыру", ru: "Продолжить", en: "Continue" },
    signIn:         { kz: "Кіру", ru: "Вход", en: "Sign in" },
    signInSub:      { kz: "Университет ID арқылы кіріңіз", ru: "Войдите с ID университета", en: "Sign in with your university ID" },
    uniId:          { kz: "Университет ID", ru: "ID университета", en: "University ID" },
    uniIdHint:      { kz: "Студенттік билеттегі 6 сан", ru: "6 цифр со студенческого билета", en: "6 digits from your student card" },
    sendCode:       { kz: "SMS-код жіберу", ru: "Отправить SMS-код", en: "Send SMS code" },
    smsCode:        { kz: "SMS-код", ru: "SMS-код", en: "SMS code" },
    smsHint:        { kz: "Демо: кез келген 4 сан", ru: "Демо: любые 4 цифры", en: "Demo: any 4 digits" },
    errId:          { kz: "6 сан енгізіңіз", ru: "Введите 6 цифр", en: "Enter 6 digits" },
    errCode:        { kz: "4 сан енгізіңіз", ru: "Введите 4 цифры", en: "Enter 4 digits" },
    dietTitle:      { kz: "Аллергендер", ru: "Аллергены", en: "Allergens" },
    dietSub:        { kz: "Белгіленген аллергені бар тағамдарды жасырамыз. Профильде өзгертуге болады.", ru: "Скроем блюда с отмеченными аллергенами. Это можно изменить в профиле.", en: "We'll hide dishes that contain the allergens you tick. You can change this in Profile." },
    skip:           { kz: "Өткізіп жіберу", ru: "Пропустить", en: "Skip" },
    save:           { kz: "Сақтау", ru: "Сохранить", en: "Save" },
    saved:          { kz: "Сақталды", ru: "Сохранено", en: "Saved" },

    // Tabs
    tabMenu:        { kz: "Мәзір", ru: "Меню", en: "Menu" },
    tabOrders:      { kz: "Тапсырыстар", ru: "Заказы", en: "Orders" },
    tabFav:         { kz: "Таңдаулы", ru: "Избранное", en: "Favourites" },
    tabProfile:     { kz: "Профиль", ru: "Профиль", en: "Profile" },

    // Menu
    todayMenu:      { kz: "Бүгінгі мәзір", ru: "Меню на сегодня", en: "Today's menu" },
    hello:          { kz: "Сәлем! Не жейміз?", ru: "Привет! Что будем есть?", en: "Hi! What are we eating?" },
    search:         { kz: "Тағам іздеу", ru: "Поиск блюд", en: "Search dishes" },
    all:            { kz: "Барлығы", ru: "Все", en: "All" },
    soldOut:        { kz: "Таусылды", ru: "Нет в наличии", en: "Sold out" },
    left:           { kz: "{n} қалды", ru: "Осталось {n}", en: "{n} left" },
    halal:          { kz: "халал", ru: "халяль", en: "halal" },
    veg:            { kz: "вегетариандық", ru: "вегетарианское", en: "vegetarian" },
    add:            { kz: "Қосу", ru: "Добавить", en: "Add" },
    addNamed:       { kz: "{name} қосу", ru: "Добавить: {name}", en: "Add {name}" },
    addToCart:      { kz: "Себетке қосу · {sum}", ru: "В корзину · {sum}", en: "Add to cart · {sum}" },
    added:          { kz: "Себетке қосылды", ru: "Добавлено в корзину", en: "Added to cart" },
    contains:       { kz: "Құрамында", ru: "Содержит", en: "Contains" },
    noAllergens:    { kz: "Негізгі аллергендер жоқ", ru: "Основных аллергенов нет", en: "No major allergens" },
    kcal:           { kz: "ккал", ru: "ккал", en: "kcal" },
    protein:        { kz: "ақуыз", ru: "белок", en: "protein" },
    hidden:         { kz: "{n} тағам аллерген сүзгісімен жасырылды", ru: "Скрыто фильтром аллергенов: {n}", en: "{n} dishes hidden by your allergen filter" },
    edit:           { kz: "Өзгерту", ru: "Изменить", en: "Edit" },
    nothingFound:   { kz: "Ештеңе табылмады", ru: "Ничего не найдено", en: "Nothing found" },
    decrease:       { kz: "Азайту", ru: "Уменьшить", en: "Decrease" },
    increase:       { kz: "Көбейту", ru: "Увеличить", en: "Increase" },
    quantity:       { kz: "Саны", ru: "Количество", en: "Quantity" },
    close:          { kz: "Жабу", ru: "Закрыть", en: "Close" },
    back:           { kz: "Артқа", ru: "Назад", en: "Back" },
    addFav:         { kz: "Таңдаулыға қосу", ru: "В избранное", en: "Add to favourites" },
    removeFav:      { kz: "Таңдаулыдан алу", ru: "Убрать из избранного", en: "Remove from favourites" },

    // Cart
    cart:           { kz: "Себет", ru: "Корзина", en: "Cart" },
    items:          { kz: "{n} тағам", ru: "{n} поз.", en: "{n} items" },
    cartEmpty:      { kz: "Себет бос", ru: "Корзина пуста", en: "Your cart is empty" },
    cartEmptySub:   { kz: "Мәзірден тағам таңдаңыз", ru: "Выберите блюда в меню", en: "Pick something from the menu" },
    toMenu:         { kz: "Мәзірге өту", ru: "Перейти в меню", en: "Go to menu" },
    total:          { kz: "Барлығы", ru: "Итого", en: "Total" },
    chooseSlot:     { kz: "Алу уақытын таңдау", ru: "Выбрать время получения", en: "Choose pickup time" },
    removeSoldOut:  { kz: "Жалғастыру үшін таусылған тағамдарды алып тастаңыз", ru: "Уберите блюда, которых нет в наличии", en: "Remove sold-out dishes to continue" },
    remove:         { kz: "Алып тастау", ru: "Удалить", en: "Remove" },

    // Slots
    slotTitle:      { kz: "Қашан аласыз?", ru: "Когда заберёте?", en: "When will you pick up?" },
    slotSub:        { kz: "Тағам осы уақытқа дайын болады. Әр слот 10 минут.", ru: "Еда будет готова к этому времени. Каждый слот — 10 минут.", en: "Your food will be ready at this time. Each slot is 10 minutes." },
    slotFull:       { kz: "Орын жоқ", ru: "Мест нет", en: "Full" },
    slotLeft:       { kz: "{n} орын бар", ru: "Свободно: {n}", en: "{n} spots left" },
    toPayment:      { kz: "Төлемге өту", ru: "К оплате", en: "Continue to payment" },
    pickSlotFirst:  { kz: "Алдымен уақыт таңдаңыз", ru: "Сначала выберите время", en: "Choose a time first" },

    // Payment
    payTitle:       { kz: "Төлем", ru: "Оплата", en: "Payment" },
    payMethod:      { kz: "Төлем тәсілі", ru: "Способ оплаты", en: "Payment method" },
    kaspi:          { kz: "Kaspi Pay", ru: "Kaspi Pay", en: "Kaspi Pay" },
    card:           { kz: "Банк картасы •• 4417", ru: "Банковская карта •• 4417", en: "Bank card •• 4417" },
    pickupAt:       { kz: "Алу уақыты", ru: "Время получения", en: "Pickup time" },
    pay:            { kz: "{sum} төлеу", ru: "Оплатить {sum}", en: "Pay {sum}" },
    paying:         { kz: "Төленуде…", ru: "Идёт оплата…", en: "Paying…" },
    demoPay:        { kz: "Демо: төлем симуляцияланады, ақша алынбайды.", ru: "Демо: оплата имитируется, деньги не списываются.", en: "Demo: payment is simulated, no money is charged." },
    yourOrder:      { kz: "Тапсырыс", ru: "Ваш заказ", en: "Your order" },

    // Ticket & status
    ticketTitle:    { kz: "Тапсырыс төленді", ru: "Заказ оплачен", en: "Order paid" },
    pickupCode:     { kz: "Алу коды", ru: "Код получения", en: "Pickup code" },
    showCode:       { kz: "Беру орнында осы кодты немесе QR көрсетіңіз", ru: "Покажите код или QR на раздаче", en: "Show this code or QR at the counter" },
    stPaid:         { kz: "Төленді", ru: "Оплачен", en: "Paid" },
    stCooking:      { kz: "Дайындалуда", ru: "Готовится", en: "Cooking" },
    stReady:        { kz: "Дайын", ru: "Готов", en: "Ready" },
    stDone:         { kz: "Берілді", ru: "Выдан", en: "Picked up" },
    readyToast:     { kz: "Ас дайын! {code} кодымен алыңыз.", ru: "Заказ готов! Код {code}.", en: "Order ready! Pick up with code {code}." },
    statusNow:      { kz: "Қазіргі күйі: {s}", ru: "Текущий статус: {s}", en: "Current status: {s}" },
    openStaff:      { kz: "Персонал панелін ашу (демо)", ru: "Открыть панель персонала (демо)", en: "Open staff panel (demo)" },

    // Orders
    activeOrders:   { kz: "Белсенді", ru: "Активные", en: "Active" },
    history:        { kz: "Тарих", ru: "История", en: "History" },
    noOrders:       { kz: "Әзірге тапсырыс жоқ", ru: "Заказов пока нет", en: "No orders yet" },
    noOrdersSub:    { kz: "Алғашқы тапсырысты мәзірден беріңіз", ru: "Сделайте первый заказ в меню", en: "Place your first order from the menu" },
    repeat:         { kz: "Қайталау", ru: "Повторить", en: "Repeat" },
    repeatSkipped:  { kz: "{n} тағам таусылған, қосылмады", ru: "Нет в наличии, не добавлено: {n}", en: "{n} sold-out items were skipped" },
    orderAt:        { kz: "{slot} алу", ru: "Получение в {slot}", en: "Pickup at {slot}" },

    // Favourites
    favEmpty:       { kz: "Таңдаулы тағам жоқ", ru: "В избранном пусто", en: "No favourites yet" },
    favEmptySub:    { kz: "Тағам бетіндегі жүрекшені басып сақтаңыз", ru: "Нажмите на сердечко в карточке блюда", en: "Tap the heart on a dish to save it" },

    // Profile
    student:        { kz: "Студент", ru: "Студент", en: "Student" },
    language:       { kz: "Тіл", ru: "Язык", en: "Language" },
    darkTheme:      { kz: "Қараңғы тақырып", ru: "Тёмная тема", en: "Dark theme" },
    notifications:  { kz: "Хабарламалар", ru: "Уведомления", en: "Notifications" },
    notifReady:     { kz: "Тапсырыс дайын болғанда хабарлау", ru: "Сообщать, когда заказ готов", en: "Tell me when my order is ready" },
    signOut:        { kz: "Шығу", ru: "Выйти", en: "Sign out" },
    help:           { kz: "Көмек", ru: "Помощь", en: "Help" },
    helpText:       { kz: "Сұрақ болса: асхана әкімшісі, 1-қабат, 104-бөлме.", ru: "Вопросы: администратор столовой, 1 этаж, каб. 104.", en: "Questions: canteen administrator, 1st floor, room 104." },
    staffPanel:     { kz: "Асхана персоналы панелі", ru: "Панель персонала столовой", en: "Canteen staff panel" },
    resetDemo:      { kz: "Демо деректерді тазалау", ru: "Сбросить демо-данные", en: "Reset demo data" },
    allergensNone:  { kz: "Таңдалмаған", ru: "Не выбраны", en: "None selected" },

    // Staff dashboard
    staffTitle:     { kz: "Tabaq · Персонал", ru: "Tabaq · Персонал", en: "Tabaq · Staff" },
    staffPin:       { kz: "Персонал PIN-коды", ru: "PIN-код сотрудника", en: "Staff PIN" },
    staffPinHint:   { kz: "Демо PIN: 1234", ru: "Демо PIN: 1234", en: "Demo PIN: 1234" },
    staffPinErr:    { kz: "PIN қате. Қайталап көріңіз.", ru: "Неверный PIN. Попробуйте ещё раз.", en: "Wrong PIN. Try again." },
    queue:          { kz: "Кезек", ru: "Очередь", en: "Queue" },
    stock:          { kz: "Мәзір және қалдық", ru: "Меню и остатки", en: "Menu & stock" },
    newOrders:      { kz: "Жаңа", ru: "Новые", en: "New" },
    startCooking:   { kz: "Дайындауды бастау", ru: "Начать готовить", en: "Start cooking" },
    markReady:      { kz: "Дайын деп белгілеу", ru: "Отметить готовым", en: "Mark ready" },
    handOver:       { kz: "Берілді", ru: "Выдан", en: "Handed over" },
    queueEmpty:     { kz: "Әзірге тапсырыс жоқ", ru: "Пока заказов нет", en: "No orders yet" },
    queueEmptySub:  { kz: "Студент қосымшасында тапсырыс беріңіз, ол осында бірден шығады.", ru: "Оформите заказ в приложении студента — он сразу появится здесь.", en: "Place an order in the student app and it appears here instantly." },
    slotLabel:      { kz: "Слот {slot}", ru: "Слот {slot}", en: "Slot {slot}" },
    dish:           { kz: "Тағам", ru: "Блюдо", en: "Dish" },
    price:          { kz: "Бағасы", ru: "Цена", en: "Price" },
    portionsLeft:   { kz: "Қалдық", ru: "Остаток", en: "Portions left" },
    markSoldOut:    { kz: "Таусылды", ru: "Нет в наличии", en: "Sold out" },
    restock:        { kz: "+10 қосу", ru: "+10 порций", en: "Add 10" },
    available:      { kz: "Бар", ru: "В наличии", en: "Available" },
    logout:         { kz: "Шығу", ru: "Выйти", en: "Log out" },
    liveNote:       { kz: "Өзгерістер студент қосымшасында бірден көрінеді", ru: "Изменения сразу видны в приложении студента", en: "Changes show in the student app instantly" }
  };

  let lang = "kz";

  function t(key, vars) {
    const entry = S[key];
    if (!entry) return key;
    let str = entry[lang] || entry.en;
    if (vars) Object.keys(vars).forEach(k => { str = str.split("{" + k + "}").join(vars[k]); });
    return str;
  }

  // Pick the right language field from a data object ({ kz, ru, en })
  function pick(obj) { return obj[lang] || obj.en; }

  return {
    t, pick,
    setLang(l) { lang = l; document.documentElement.lang = l === "kz" ? "kk" : l; },
    getLang() { return lang; },
    LANGS: [
      { id: "kz", short: "ҚАЗ", label: "Қазақша" },
      { id: "ru", short: "РУС", label: "Русский" },
      { id: "en", short: "ENG", label: "English" }
    ]
  };
})();
