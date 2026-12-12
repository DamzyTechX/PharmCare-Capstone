# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:


## React Compiler

# PharmCare

PharmCare is a responsive React frontend for customers, pharmacy partners, and administrators. It uses React Router and sample data; there is no backend integration.

## Run locally

```sh
npm install
npm run dev
```

`npm run build` creates the production bundle. `npm run lint` checks the source with ESLint.

## Workspaces

- Customer: `/`, `/medicines`, `/price-comparison`, `/pharmacies`, `/profile`
- Pharmacy: `/pharmacy/dashboard`, `/pharmacy/inventory`, `/pharmacy/profile`, `/pharmacy/verification`
- Admin: `/admin/dashboard`, `/admin/requests`, `/admin/pharmacies`, `/admin/users`, `/admin/reports`
- Onboarding and account forms: `/splash`, `/welcome`, `/signup`, `/login`, `/forgot-password`, `/verify-otp`

## Mock data boundary

Static demo medicines, pharmacies, offers, and accounts live in `src/data/mockData.js`. Browser-only mutations such as inventory changes, verification decisions, account status, and listing visibility are isolated in `src/services/mockApi.js` and stored in localStorage. They are not sent to a server and are not suitable for real pharmacy, health, or account operations.

No payments, checkout, delivery tracking, or online consultations are implemented.
