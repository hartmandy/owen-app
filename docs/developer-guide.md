# Owen Mobile 🐾

A comprehensive pet management app built with React Native and Expo. Track your pets' health records, schedule reminders, manage vet appointments, and keep all important pet information in one place.

## ✨ Features

- **Pet Profiles**: Complete pet information including photos, medical history, and insurance details
- **Smart Reminders**: Medication schedules, vet appointments, grooming, vaccinations, and custom reminders
- **Veterinary Records**: Store and organize medical documents, test results, and treatment history
- **Local Notifications**: Customizable notification preferences with badge counts
- **Multi-Pet Support**: Manage multiple pets with individual profiles and reminders
- **Offline-First**: All data stored locally with SQLite database
- **Cross-Platform**: Runs on iOS, Android, and Web

## 🛠 Tech Stack

### Core Framework

- **React Native 0.79.3** with **React 19.0.0**
- **Expo SDK 53** with New Architecture enabled
- **TypeScript** for type safety

### Navigation & State

- **React Navigation 6** for stack and tab navigation
- **Zustand** for state management
- Authentication-aware routing with protected screens

### Database & Storage

- **Expo SQLite** for local database
- **Expo File System** for document and photo storage
- **Expo Secure Store** for sensitive token storage
- **AsyncStorage** for user preferences

### Notifications

- **Expo Notifications** for local and push notifications
- Smart badge management with user preferences
- Recurring reminder logic with snooze functionality

### UI & Design

- **React Native Reanimated v3** for smooth animations
- **Expo Image** for optimized image loading
- **Expo Blur** for iOS blur effects
- **@expo/vector-icons** (Ionicons) for consistent iconography
- Custom design system with light/dark theme support

### Forms & Validation

- Multi-step form components for pet creation
- Phone number validation and formatting
- Date/time pickers with proper validation

### Developer Experience

- **ESLint** for code quality
- Path alias (`@/*`) for clean imports
- Comprehensive TypeScript configuration

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd paw-profile-mobile
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   # or
   npx expo start
   ```

4. **Run on your platform of choice**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Press `w` for Web
   - Scan QR code with Expo Go app on your device

### Available Scripts

- `npm start` - Start Expo development server
- `npm run ios` - Start on iOS simulator
- `npm run android` - Start on Android emulator
- `npm run web` - Start on web browser
- `npm run lint` - Run ESLint to check code quality
- `npm run reset-project` - Reset project to blank state

## 📱 App Architecture

### Navigation Structure

```
App.tsx (Root Navigation)
├── AuthNavigator (Unauthenticated)
│   ├── WelcomeScreen
│   ├── LoginScreen
│   ├── SignUpScreen
│   └── ForgotPasswordScreen
└── MainTabs (Authenticated)
    ├── RemindersNavigator
    │   ├── RemindersScreen
    │   ├── AddEditReminderScreen
    │   └── ViewReminderScreen
    ├── PetsNavigator
    │   ├── PetsScreen
    │   ├── AddEditPetScreen
    │   ├── PetProfileScreen
    │   ├── VeterinaryRecordsScreen
    │   ├── CreateVetRecordScreen
    │   └── ViewRecordScreen
    └── ProfileScreen
```

### Database Schema

- **users**: User profiles and authentication
- **pets**: Pet information and details
- **reminders**: All reminder types with recurring logic
- **reminder_history**: Action audit trail
- **vet_records**: Medical documents and records
- **vet_documents**: File attachments for records

### Services Architecture

- **DatabaseService**: SQLite database management
- **AuthService**: User authentication (email/password, Google, Apple)
- **ReminderService**: Reminder creation and notification scheduling
- **NotificationService**: Push notification management
- **FileStorageService**: Document and photo storage
- **DAOs**: Data Access Objects for each entity

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=your_google_places_api_key
```

### App Configuration

The app is configured in `app.json`:

- Bundle identifiers for iOS (`com.pawprofileapp`)
- Package name for Android (`com.pawprofileapp`)
- New Architecture enabled
- Edge-to-edge UI on Android

## 🔔 Push Notifications Setup

The app supports both local reminders and promotional push notifications:

1. **Local Notifications**: Automatic for reminders
2. **Push Notifications**: Requires backend setup (see `PUSH_NOTIFICATIONS_GUIDE.md`)

Push tokens are automatically registered when users sign in and can be used to send promotional content from your backend.

## 🎨 Design System

### Colors

- Primary: `#37393B` (dark gray)
- Secondary: `#6B7280` (medium gray)
- Accent: `#b5cfd6` (light blue)
- Success, warning, and error variants

### Typography

Clean, minimal styling with proper contrast ratios and accessibility considerations.

### Components

Reusable components with consistent styling:

- `Button` - Primary and secondary variants
- `Input` - Text inputs with validation
- `Accordion` - Collapsible content sections
- `ReminderCard` - Smart reminder display with actions

## 📂 Project Structure

```
src/
├── components/          # Reusable UI components
├── screens/            # Screen components
├── navigation/         # Navigation configuration
├── services/           # Business logic and data services
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── hooks/              # Custom React hooks
├── constants/          # App constants (colors, etc.)
└── config/             # Configuration files
```

## 🚨 Troubleshooting

### Common Issues

1. **Metro bundler issues**: Clear cache with `npx expo start --clear`
2. **iOS simulator not opening**: Ensure Xcode is installed and simulator is available
3. **Android emulator issues**: Check Android Studio setup and emulator configuration
4. **Database errors**: Check `CLAUDE.md` for database reset instructions

### Development Tips

- Use `npm run lint` to catch code quality issues
- Check `CLAUDE.md` for detailed development guidance
- Monitor console for initialization logs and errors
- Use Expo DevTools for debugging and performance monitoring

## 📄 Additional Documentation

- `CLAUDE.md` - Detailed development guidelines and architecture
- `PUSH_NOTIFICATIONS_GUIDE.md` - Backend setup for promotional notifications
- `GOOGLE_PLACES_SETUP.md` - Google Places API configuration
