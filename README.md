# PharmCare

PharmCare is a React + Vite frontend for customers, pharmacy partners, and administrators. It uses local demo data; no backend or payment processing is configured.

## Run locally

```sh
npm install
npm run dev
```

Run `npm run build` for a production bundle and `npm run lint` for source checks.

## Routes

The public website includes `/`, `/about-us`, `/services`, `/how-it-works`, `/contact-us`, `/signup`, `/login`, and `/forgot-password`. Medicine comparison is available at `/compare-prices`.

The customer workspace is available at `/customer`, with medicine browsing, search results, medicine details, comparison, pharmacies, profile, cart, and demo checkout routes. Pharmacy routes include `/pharmacy/dashboard`, `/pharmacy/profile`, `/pharmacy/verification`, and `/pharmacy/inventory`. Admin routes include `/admin` and `/admin/dashboard`, `/admin/requests`, `/admin/pharmacies`, `/admin/users`, and `/admin/reports`.

Portal and account data use browser-local demo state. Checkout does not process payment or create a backend order. The public login and signup forms validate input; `src/services/authApi.js` is an unconnected backend adapter.
