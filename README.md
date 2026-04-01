# Savings Accounts App

A React Native app built with Expo that fetches and displays savings account data from a live API. Automatically adapts its layout — card carousel on phones, data table on tablets.

---

## Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or newer)
- [npm](https://www.npmjs.com/) (comes with Node.js)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
  ```bash
  npm install -g expo-cli
  ```
- [Expo Go](https://expo.dev/go) app installed on your phone (iOS or Android)

---

## Step-by-Step Setup

### 1. Clone the repository

```bash
git clone https://github.com/vishnutej000/Savings-app.git
cd Savings-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm start
```

This launches the Expo dev server and shows a QR code in your terminal.

### 4. Open the app on your device

- **Physical phone:** Open the **Expo Go** app and scan the QR code shown in the terminal.
- **Android emulator:** Press `a` in the terminal (requires Android Studio + emulator running).
- **iOS simulator:** Press `i` in the terminal (macOS + Xcode required).
- **Web browser:** Press `w` in the terminal.

---

## Project Structure

```
savings-app/
├── App.js          # Main app — fetches API data, renders table or card view
├── app.json        # Expo app configuration
├── index.js        # Entry point
├── assets/         # Icons and splash screen images
├── package.json    # Dependencies and scripts
└── eas.json        # EAS Build configuration
```

---

## How It Works

- On launch, the app fetches savings account data from a remote API.
- **Phone (< 768px wide):** Displays a swipeable card carousel — one account per card with prev/next navigation and dot indicators.
- **Tablet (≥ 768px wide):** Displays a full scrollable data table with all accounts and columns.
- Column headers and field names are derived dynamically from the API response, so the UI adapts automatically if new fields are added.

---

## Available Scripts

| Command           | Description                        |
|-------------------|------------------------------------|
| `npm start`       | Start the Expo dev server          |
| `npm run android` | Open on Android emulator/device    |
| `npm run ios`     | Open on iOS simulator/device       |
| `npm run web`     | Open in web browser                |

---

## Built With

- [React Native](https://reactnative.dev/) 0.81.5
- [Expo](https://expo.dev/) ~54.0.33
- [React](https://react.dev/) 19.1.0
