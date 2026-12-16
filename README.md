# Owen

**A pet health and care tracker for iOS and Android.**

Owen keeps a household's pet records in one place: profiles, vet records and documents, medications, and recurring care reminders. It was live on the App Store and Google Play from 2025 to 2026.

Designed and built by Mandy Hartman.

## Screenshots

Shown with demo data (fictional pets; photo credits in [docs/screenshots](docs/screenshots/PHOTO-CREDITS.md)).

| Pets | Pet profile | Pet details |
| --- | --- | --- |
| ![Pets list](docs/screenshots/pets.png) | ![Pet profile](docs/screenshots/pet-profile.png) | ![Pet details](docs/screenshots/pet-details.png) |

| Vet records | Reminders | Settings |
| --- | --- | --- |
| ![Vet records](docs/screenshots/vet-records.png) | ![Reminders](docs/screenshots/reminders.png) | ![Profile and settings](docs/screenshots/profile.png) |

## What it does

- **Pet profiles** with photos, medical history, and insurance details, for multiple pets per household.
- **Vet records**: store and view medical documents and PDFs alongside each pet's treatment history.
- **Reminders** for medications, vet visits, grooming, and vaccinations, with recurring schedules and local notifications.
- **Sign in with Apple or Google**, or email.
- **Localized** in English, Spanish, French, Italian, and Chinese.
- **Subscriptions** through the App Store and Google Play.

## Architecture

| Layer | Technology |
| --- | --- |
| App | React Native, Expo (New Architecture), TypeScript, React Navigation, Zustand |
| Data | Expo SQLite on device, Cloud Firestore and Cloud Storage in the cloud |
| Auth | Firebase Auth with Apple and Google sign-in |
| Notifications | expo-notifications, user-configurable badges and preferences |
| Payments | RevenueCat, react-native-iap, Firebase Cloud Functions for receipt validation |
| i18n | react-native-localize with per-user language preference |

```
src/
├── screens/       auth, pets, reminders, subscription
├── components/    pet form, pet profile, vet records
├── services/      data, reminders, notifications, subscriptions
│   └── dao/       data-access objects per entity
├── store/         Zustand stores
└── i18n/          translations
functions/         Cloud Functions: receipt validation and store webhooks
```

## Design notes

### One data layer, two storage backends

Owen started as an offline-first app with all data in SQLite on the device, then moved to Firestore so data could follow a user across devices. Rather than rewrite every screen, the app talks to a single `DataService` that can run against SQLite, Firestore, or both, with a data-access object per entity (`src/services/dao`). A migration service moves existing users' local photo files up to Firebase Storage.

### Reminders that keep themselves going

Completing a recurring reminder creates its next occurrence and schedules the matching local notification, so a monthly flea treatment never needs to be re-entered. A cleanup service runs daily and clears reminders completed more than 30 days ago.

### Store-ready from day one

Owen shipped with App Store and Google Play compliance in place: Sign in with Apple, account deletion, in-app support email, review prompts, and separate Android build variants for Google Play and the Amazon Appstore.

## Running locally

```bash
npm install
cp .env.example .env    # add your own RevenueCat keys
# add your own google-services.json (Android) and GoogleService-Info.plist (iOS)
npm run ios             # or: npm run android
```

More detail on configuration and project structure is in [docs/developer-guide.md](docs/developer-guide.md).

## Status

Owen was built to learn production mobile development end to end, from first screen to store release, and was retired from the app stores in 2026. The code is published as a portfolio project.

## License

Copyright © 2025–2026 Mandy Hartman. All rights reserved. The code is public for viewing; please don't reuse it without permission.
