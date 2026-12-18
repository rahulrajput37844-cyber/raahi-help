# RAAHI HELP — production starter

A mobile-first PWA codebase for a community roadside-help network. Includes Firebase phone OTP sign-in, Firestore help requests, location sharing, nearby request sorting, helper acceptance, profile, notification-token registration, and a Razorpay ₹1 annual membership flow.

## Important status
This is a deployable starter, not a live production service. Real OTP, shared live data, push notifications, and payments require your own Firebase and Razorpay accounts, credentials, project setup, deployment, security review, and testing. Do not advertise guaranteed emergency response. Nearby member availability is not guaranteed.

## Requirements
- Node.js 20+
- Firebase project with Authentication > Phone enabled, Firestore enabled, and Cloud Messaging configured
- Razorpay account with payment access
- HTTPS hosting and a domain for production
- For Android Play Store distribution, package the PWA with a trusted wrapper or build a native client and complete Play Console verification.

## Run the frontend
1. Copy `.env.example` to `.env`.
2. Fill the Firebase web app configuration and VAPID key.
3. `npm install`
4. `npm run dev`

## Run payment API
1. `cd server && npm install`
2. Copy `server/.env.example` to `server/.env`.
3. Set Razorpay Key ID/Secret and Firebase Admin service account JSON.
4. Set `APP_ORIGIN` to the exact frontend origin.
5. `npm start`

The frontend expects `VITE_API_BASE_URL` to point to this API. The server creates a ₹1 INR order and verifies the checkout signature before activating the annual membership. Configure Razorpay webhooks as an additional payment confirmation path.

## Firebase setup
1. Create a Firebase project and register a Web App.
2. Enable Phone Authentication and configure authorized domains.
3. Create Firestore database.
4. Deploy `firestore.rules` using Firebase CLI.
5. Enable Cloud Messaging and create a Web Push certificate (VAPID key).
6. Add the Firebase service account JSON to the server environment (never commit it).
7. Add Firebase config values to `.env`.

## Security and launch checklist
- Have a developer review Firestore rules and test with Firebase Emulator Suite before launch.
- Current starter rules allow authenticated members to read open requests; add a callable server endpoint/Cloud Function to verify membership expiry on every privileged action. Do not rely only on client-side membership state.
- Add rate limits, abuse reporting, moderation, request expiry, audit logs, and server-side location radius filtering.
- Add a trusted push-notification backend (FCM Admin) triggered on new requests; client token registration alone does not send alerts.
- Add admin role custom claims and a protected moderation dashboard.
- Verify Razorpay webhooks and reconcile payments/refunds; test ₹1 transactions and gateway fees before setting the price live.
- Add consent, privacy policy, terms, data retention/deletion, grievance contact, and location-sharing controls.
- Fuel assistance must not encourage carrying petrol in unsafe/unapproved containers. Route users to authorized fuel delivery or a nearby fuel station. No towing/repair work should be performed without appropriate skill and safety.
- For immediate danger, direct users to local emergency services; this app is not an emergency-response service.
- Add monitoring, backups, crash reporting, accessibility testing, and Play Store compliance.

## Current features
- Phone OTP authentication UI using Firebase
- Help categories: fuel, puncture, battery, push/tow, other
- Explicit location sharing using browser geolocation
- Firestore create/read/accept/complete request flow
- Distance sorting and Google Maps directions link
- Annual ₹1 Razorpay checkout integration scaffold
- FCM permission/token registration scaffold
- Installable PWA manifest and service worker
- Responsive mobile-first UI

## Not yet complete
- Automated push delivery (requires server-side FCM trigger)
- Real-time continuous location tracking and in-app chat/call masking
- Full admin console and custom-claim provisioning
- Membership expiry enforcement via server-side authorization
- Native Android/iOS packages and store publication
- Production hosting, domain, legal documents, and support operations
