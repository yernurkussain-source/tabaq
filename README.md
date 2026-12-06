# Tabaq: lunch without the queue

**Live demo:** https://yernurkussain-source.github.io/tabaq/

Figma: https://www.figma.com/design/4CE6KZ1mcVsMwNNaZpaVTh

Design-to-code implementation for the UI/UX final project (group SE-2301).
Team: **Kussain Yernur** (UX research) and **Zhanassyl Zhakyp** (UI design).

Tabaq is a pre-order app for the university canteen. A student orders and pays between classes, picks a 10-minute pickup slot and collects the meal with a code, without queuing. Canteen staff see the orders by slot on a tablet and mark them ready.

## What is implemented

**Student app** (`index.html`, mobile-first, 360–430 px)
- Onboarding: language (KZ / RU / EN), sign-in with university ID and SMS code (simulated), allergen filter
- Menu: categories, search, live "sold out" and "N left", allergen filter, sticky cart bar
- Dish detail sheet: portion, kcal, protein, allergens as text, quantity, favourites
- Cart → pickup slot (full slots disabled with a reason) → payment (Kaspi Pay / card, simulated) → pickup code + QR → status tracker Paid → Cooking → Ready
- Orders (active and history, one-tap Repeat), Favourites, Profile (language, allergens, dark theme, notifications, help)

**Staff dashboard** (`staff.html`, tablet 1024 px+ / desktop)
- PIN sign-in (demo PIN `1234`)
- Live order queue grouped by slot: Start cooking → Mark ready → Handed over
- Menu & stock: change portions left, mark a dish sold out (the student app updates instantly)

## Demo scenario (US-1 + US-5)

1. Open `index.html` and place an order.
2. On the pickup-code screen press **Open staff panel (demo)**. The staff dashboard opens in a new tab.
3. Sign in with `1234`, press **Start cooking**, then **Mark ready**.
4. Go back to the student tab: the status changes to **Ready** and the "Order ready" notification appears.

Both tabs share data through `localStorage`; the `storage` event delivers changes to the other tab. In a real product this would be a server with WebSockets or push notifications.

## Run locally

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Deploy: GitHub → Settings → Pages → Source: `main` branch, `/ (root)`.

## Project structure

```
index.html        student app
staff.html        staff dashboard
css/tokens.css    design tokens = Figma Variables (colours, type, spacing, radius, shadows, light/dark)
css/app.css       components: buttons, inputs, cards, chips, tab bar, sheet, slots, tracker...
css/staff.css     dashboard layout
js/data.js        demo menu, 14 allergens, pickup slots
js/i18n.js        all interface text in Kazakh, Russian and English
js/store.js       localStorage helpers, price format, icons
js/app.js         student app: state, routing, screens, events
js/staff.js       staff dashboard
js/vendor/qrcode.js  QR code generator (qrcode-generator 1.4.4, MIT)
```

## How the code matches the Figma file

| Figma | Code |
|---|---|
| Color variables (Light / Dark modes) | CSS custom properties in `tokens.css`, `[data-theme="dark"]` |
| Text styles H1 28 / H2 22 / H3 18 / Body 16 / Label 14 / Caption 13 | `--fs-*` tokens, `.h1` `.h2` `.h3` classes |
| Spacing 4/8/12/16/24/32/48, radius 8/12/16/24 | `--space-*`, `--radius-*` |
| Component variants: default / hover / pressed / disabled / error | `:hover`, `:active`, `:disabled`, `.has-error` |
| Prototype variable `cartCount`, `cartTotal` | `cartCount()`, `cartTotal()` in `app.js` |
| `selectedSlot` | `state.selectedSlot` |
| `language` | `state.prefs.lang` |
| `orderStatus` (paid / cooking / ready) | `order.status` |
| `showDishModal` | `state.dishOpen` |
| `isLoggedIn` | `state.prefs.signedIn` |
| Conditional: `cartCount == 0` → Checkout disabled | cart CTA is shown only when the cart has items |

## Accessibility (WCAG 2.2 AA)

- Text contrast ≥ 4.5:1, UI borders ≥ 3:1 (palette from the brief)
- Touch targets 44×44 px
- Status and allergens always shown as text, never by colour alone
- Visible focus, keyboard navigation, Esc closes the dish sheet, focus stays inside it
- SMS field uses `autocomplete="one-time-code"` (paste/autofill allowed)
- Respects `prefers-reduced-motion`; layouts allow longer Kazakh/Russian strings

## Limitations

- Payment, university ID and SMS are simulated
- Data lives in the browser (`localStorage`), so the student app and the staff panel must be opened in the same browser
- Dish pictures are placeholder illustrations; replace them with real top-down photos of canteen dishes

## Acknowledgements

- Font: Inter (SIL Open Font License), via Google Fonts
- QR codes: qrcode-generator by Kazuhiko Arase (MIT)
- AI assistance: the code was drafted with Claude (Anthropic) from the team's project brief and design tokens, then reviewed and tested by the team.
