# MobiPlus client website

React + Vite + Tailwind CSS client site for the MobiPlus repair service.

## Included pages

- `/` — landing page with custom service identity and calls to action.
- `/status` — order lookup by order number and the phone linked to the client. Uses `POST /publicApi/orderStatus`.
- `/prices` — device type → brand → model → repair prices. Uses `GET /publicApi/equipmentTypes`, `/priceBrands`, `/priceModels`, `/priceDetails`.
- `/accessories` — accessory catalog with branch filters, search, price and stock quantity. The page UI is implemented, but the current `PublicApiController.php` does not expose a stock endpoint yet. See **Accessories API contract** below.
- `/booking` — online repair booking. Loads equipment types and branches, then submits to `POST /publicApi/createBooking`.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

The Vite development server prints the local URL after startup.

## Build

```bash
npm run build
npm run preview
```

The production build is written to `dist/`.

## API configuration

The default API base is:

```env
VITE_API_BASE_URL=https://service.mobiplyus.ru/publicApi
```

Use `.env` to override it for staging or local development. The Yii controller already sets CORS headers for external browser requests. Keep the public API origin restricted to the intended client website when changing server-side CORS policy.

### Methods used by the site

| Purpose | Request | Payload / query | Response used by the UI |
|---|---|---|---|
| Equipment types | `GET /equipmentTypes` | — | `{ success, items: [{ id, name, group }] }` |
| Branches | `GET /filials` | — | `{ success, items: [{ id, name, address, phone, open, close }] }` |
| Price brands | `GET /priceBrands` | `equipment_type` | `{ success, items: [{ id, name }] }` |
| Price models | `GET /priceModels` | `equipment_type`, `brand_id` | `{ success, items: [{ id, name }] }` |
| Price details | `GET /priceDetails` | `model_id` | `{ success, item: { brand, model, prices: [{ service, key, price }] } }` |
| Order status | `POST /orderStatus` | `{ order_number, phone }` | `{ success, order: { number, status, equipment_type, equipment, filial, created_at } }` |
| Repair booking | `POST /createBooking` | `{ name, surname, phone, filial_id, equipment_type, device_model, fault, info, coming_date, website }` | `{ success, booking: { id, status, filial, coming_date } }` |

`coming_date` is sent in `YYYY-MM-DDTHH:mm` format. The existing PHP method parses it in the `Asia/Novosibirsk` timezone. The site labels the booking time as Novosibirsk time.

## Accessories API contract

The current copy of `protected/controllers/PublicApiController.php` does **not** contain an accessories/stock action. The frontend calls the configurable path `VITE_ACCESSORIES_API_PATH` (default `/accessories`), which resolves to:

```text
GET https://service.mobiplyus.ru/publicApi/accessories
Optional query: filial_id, q
```

Expected JSON response:

```json
{
  "success": true,
  "items": [
    {
      "id": 101,
      "name": "USB-C cable",
      "brand": "MobiPlus",
      "category": "Кабели",
      "price": 690,
      "stock": 7,
      "filial_id": 2,
      "filial": "Название филиала",
      "address": "Адрес филиала",
      "color": "Чёрный"
    }
  ]
}
```

The backend should return only active items that are actually available for sale and compute stock per filial from the existing accessory warehouse/inventory logic. Do not derive remaining stock from purchase totals alone if sales, reservations, write-offs, transfers, or order-part usage also affect the balance. The response should not expose purchase cost, supplier data, staff data, or other internal fields.

Until that action is added, the page displays clearly labelled sample cards after an API 404/network failure. These are illustrative only and are not represented as real stock. To turn on preview data intentionally in a local demo, set:

```env
VITE_DEMO_DATA=true
```

Leave it `false` in production.

## Deployment notes

1. Build the site with `npm run build`.
2. Upload the contents of `dist/` to the chosen public web root (not the Vite source folder).
3. Configure the web server to serve `index.html` for unknown frontend routes (`/status`, `/prices`, `/accessories`, `/booking`) so React Router can resolve them.
4. Keep `.env` values at build time; Vite embeds `VITE_*` variables into the generated client bundle.
5. Test the API from the deployed domain, including CORS preflight and the Yii routes. Order status has a deliberately low rate limit; do not poll it automatically.

## Notes

- No CRM credentials or direct database access are used in the browser.
- The site submits order number and phone in the request body, not the URL.
- No automatic retry is performed for booking or status checks, to avoid duplicate writes or consuming the API's rate limit.
- User-facing text is Russian. Source comments are kept in English or omitted.
