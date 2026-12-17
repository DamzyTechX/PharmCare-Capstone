# PharmCare

## Public website

The public pages are available at `/`, `/about-us`, `/services`, `/how-it-works`, `/contact-us`, `/signup`, `/login` and `/forgot-password`. The existing medicine comparison remains at `/compare-prices`; the admin dashboard is available at `/admin`.

Login, registration and password-recovery forms are interactive and validate input. Their UI calls the separate adapter in `src/services/authApi.js`, which currently returns an explicit “not connected” error: there is no authentication backend or agreed API contract in this checkout, and no credentials are sent or stored. The adapter receives these UI data shapes for the backend team to map: login `{ identifier, password, rememberMe }`; registration `{ fullName, email, phoneNumber, residentialAddress, country: { name, isoCode, callingCode }, password, confirmPassword }`; recovery `{ email }`. Phone numbers are normalized to E.164. Replace the adapter implementations only when the backend contract is available.

In development (`npm run dev`) only, submitting the login form with a non-empty identifier and password opens the customer workspace at `/customer`. This is an unauthenticated frontend preview: no API request or session is created, and the password is cleared without being stored. The portal displays a preview banner and a return-to-login link. In production, the restored customer, pharmacy, and secondary admin routes redirect to `/login`; the `/preview` route is also excluded.

## Customer, pharmacy and admin workspaces

The public marketing homepage remains at `/`. The customer workspace is available at `/customer`, with medicine browsing at `/medicines`, search results at `/search-results`, medicine details at `/medicines/:id`, price comparison at `/price-comparison`, pharmacy discovery/details at `/pharmacies` and `/pharmacies/:id`, and customer profile, cart, and demo checkout at `/profile`, `/cart`, and `/checkout`. Product search, filters, comparisons, favourites, cart updates, and checkout form interactions use local demonstration data; checkout does not process a payment or create a backend order. Cart contents, favourites, recently viewed medicines, profile preferences, and clearly labelled demo order history persist in browser local storage. Demo order records contain product IDs, quantities, and totals only; delivery details are not saved.

The pharmacy workspace includes `/pharmacy/dashboard`, `/pharmacy/profile`, `/pharmacy/verification`, and `/pharmacy/inventory`. The restored admin workspace is available at `/admin/dashboard`, `/admin/requests`, `/admin/pharmacies`, `/admin/users`, and `/admin/reports`; the existing `/admin` dashboard remains unchanged. Workspace inventory and admin edits use browser-local demo data and are not connected to a backend.

To enable the contact form, set `VITE_PHARMCARE_CONTACT_EMAIL` to the team's monitored email address. The form then opens the visitor's email application with the completed message.

## Compare medicine prices

The customer comparison page is available at `/compare-prices`. It uses clearly labelled local demo fixtures when no API base URL is configured. Demo offers are not tied to registered pharmacies and cannot be added to a cart.

Set `VITE_PHARMACY_API_BASE_URL` to enable the live API adapter. It expects:

- `GET /medicines?search=<query>` → `{ "medicines": [{ "id", "name", "brand", "genericName", "strength", "dosageForm", "packSize", "imageUrl" }] }`
- `GET /medicines/:medicineId/offers` → `{ "offers": [{ "id", "medicineId", "price", "currency", "inStock", "stockStatus", "updatedAt", "verified", "pharmacy": { "id", "name", "logoUrl", "address", "location", "latitude", "longitude", "distanceKm", "verified", "phone" } }] }`

The API must return only offers matching the selected medicine's exact brand/name, dosage form, strength, and pack size. The cheapest badge is limited to verified, in-stock offers. Add to Cart emits a `pharmcare:add-to-cart` browser event containing `{ offer, medicine }` for the cart service to consume; a cart service is not present in this project yet. Pharmacy map links appear only when coordinates are supplied.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
