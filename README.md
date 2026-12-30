# Virestis Mobile - E-Commerce App (React Native + Expo)

**Student name:** Naceri Rim Serine

## Application description
Mobile version of the Virestis e-commerce application from Labs 2-4. It reuses the same
Node.js / Express / MongoDB backend (in `backend/`). Users register and log in, browse the
products stored in MongoDB, open a product page, fill a cart and place an order.

## Technologies used
- **Mobile:** React Native, Expo (Expo Router), NativeWind, TanStack Query, Axios, expo-secure-store, AsyncStorage
- **Backend (Lab 3):** Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs, express-rate-limit

## API used
Base URL: `http://<host>:5000/api` (token format: `Authorization: Bearer <JWT_TOKEN>`)

| Method | Endpoint | Access | Used by the app for |
|--------|----------|--------|---------------------|
| POST | /auth/register | Public | Registration |
| POST | /auth/login | Public (5 / 15 min) | Login |
| GET | /products | Public | Product list |
| GET | /products/:id | Public | Product details |
| POST | /orders | JWT | Place an order |
| GET | /orders/mine | JWT | Order history |
| PUT | /account/password | JWT | Change password |
| DELETE | /account | JWT | Delete account |

The last two endpoints are the only additions made to the Lab 3 backend (new files
`accountController.js` and `accountRoutes.js`, plus one line in `app.js`).
Product create / update / delete (`POST`, `PUT`, `DELETE /products`) already exist in the backend and need a JWT.

## Main features
- Register and log in with JWT (token kept in secure storage, sent on protected requests, automatic sign-out when it expires)
- Product list with search, category filter and pull-to-refresh
- Product details with stock information and quantity selector
- Shopping cart (add, change quantity, remove, total) and checkout (`POST /orders`)
- Order history
- Wishlist (heart button on products and a Wishlist screen; saved on the phone for each user with AsyncStorage)
- Change password and delete account
- Loading indicators and error handling (network errors, API errors)

## Run the application

### 1. Backend
```
cd backend
npm install
cp .env.example .env      # then edit .env (already filled in if you received it with the project)
npm run seed              # adds the sample products (run once)
npm start
```
`.env` values: `MONGODB_URI` (MongoDB Atlas or local MongoDB), `JWT_SECRET` (any long random text), `PORT=5000`.
You should see "MongoDB connected" and "Server running on http://localhost:5000".

### 2. Mobile app
```
cd mobile
npm install
cp .env.example .env      # set EXPO_PUBLIC_API_URL to http://YOUR_PC_IP:5000/api
npx expo start -c
```
Scan the QR code with Expo Go (phone and PC on the same Wi-Fi), or press `a` for the Android emulator
(use `http://10.0.2.2:5000/api` on the emulator).

Never commit the real `.env` files (they are in `.gitignore`).
