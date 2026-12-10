# Моби+ client website

React + TypeScript + Vite + Tailwind CSS client site for the Моби+ repair service.

## Included pages

- `/` — landing page with custom service identity and calls to action.
- `/status` — order lookup by order number and the phone linked to the client. Uses `POST /publicApi/orderStatus`.
- `/prices` — device type → brand → model → repair prices. Uses `GET /publicApi/equipmentTypes`, `/priceBrands`, `/priceModels`, `/priceDetails`.
- `/accessories` — accessory availability by branch, with search and category filters. Spare parts are excluded. Uses `GET /publicApi/accessories`.
- `/parts` — separate spare-parts catalog. Uses `GET /publicApi/catalogParts` to show available stock, sale prices, branch details and product photos from the CRM; supports branch filtering, search and pagination.
- `/booking` — online repair booking, including prefilled repair model and service from the price list.
- `/branches` — current filial addresses, phone numbers, hours and route links from the CRM. Loads equipment types and branches, then submits to `POST /publicApi/createBooking`.

## Visual system

The interface uses a standard system sans-serif stack, a conventional horizontal top navigation, clear buttons and readable form labels. On narrow screens the navigation collapses into a mobile menu. Small decorative technical captions are intentionally omitted.

Theme mode starts in **system** mode and follows the browser/device `prefers-color-scheme` setting. The theme control cycles through system, light, and dark modes. A manual selection is saved in `localStorage` under `mobiplus-theme-mode`.

## TypeScript

All React pages, shared components, API functions, and utilities are written in TypeScript. Shared CRM response models live in `src/lib/types.ts`. Strict checking runs before every production build:

```bash
npm run typecheck
npm run build
```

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
| Accessories stock | `GET /accessories` | Optional `filial_id`, `q` | `{ success, items: [{ id, name, brand, category, color, material, price, stock, filial_id, filial, address }], count }` |
| Spare-parts stock | `GET /catalogParts` | Optional `filial_id`, `q`, `limit`, `offset` | `{ success, items: [{ id, name, brand, category, model, price, stock, filial_id, filial, address, images }], count, has_more, next_offset }` |

`coming_date` is sent in `YYYY-MM-DDTHH:mm` format. The existing PHP method parses it in the `Asia/Novosibirsk` timezone. The site labels the booking time as Novosibirsk time.

## Spare-parts API

The public endpoint is:

```text
GET /publicApi/catalogParts
Optional query: filial_id, q, limit, offset
```

It reads active spare-part nomenclature from the CRM and calculates available quantity from active filial warehouses after subtracting reserved stock. It returns the retail sale price, branch and address, product attributes and attached photos. Internal and excluded warehouses/branches, inactive items and items without available stock are not shown. The endpoint is read-only and does not expose purchase costs.

## Accessories API

The public endpoint is:

```text
GET /publicApi/accessories
Optional query: filial_id, q
```

It reads the current warehouse balance from `service_accessory_stock`, joins active accessory nomenclature and active filial warehouses, and groups stock by accessory and filial. The returned `stock` is the available quantity: physical quantity minus reserved quantity. Rows with no available stock, inactive accessories, spare-part section items, central warehouses, and filial ID 777 are excluded.

The public response includes only customer-facing fields. Purchase costs, wholesale prices, supplier details, barcodes, employee data, and internal warehouse IDs are not returned. The public `price` is the accessory's `default_sale_price`.

Example response:

```json
{
  "success": true,
  "items": [
    {
      "id": 101,
      "name": "USB-C cable",
      "brand": "MobiPlus",
      "category": "Кабели",
      "color": "Чёрный",
      "material": "",
      "accessory_type": "Type-C",
      "price": 690,
      "stock": 7,
      "filial_id": 2,
      "filial": "Название филиала",
      "address": "Адрес филиала"
    }
  ],
  "count": 1
}
```

The page uses real API data by default. Local preview cards are shown only when `VITE_DEMO_DATA=true`; keep it `false` in production. A network error or missing endpoint is shown as an error instead of being silently replaced with sample stock.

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


## Website analytics

The site sends first-party page views and allowlisted button events to `POST /publicApi/track` only after a visitor accepts the optional analytics notice. A random browser identifier is stored in localStorage and a session identifier in sessionStorage. The analytics payload excludes IP addresses, phone numbers, order numbers and form contents. The CRM analytics dashboard is available to administrators and supervisors after the analytics SQL table has been created.
