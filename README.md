# 📱 movilnet-app 🚀

This is the official mobile application for Movilnet, built with **Expo**, **React Native**, and **TypeScript**.

---

## 🛠️ Tech Stack & Requirements

- **Framework:** `Expo v54.0.x` & `React Native v0.81.x`
- **Language:** `TypeScript`
- **Package Manager:** `pnpm v10.x` (or newer)
- **Node.js:** `>=18.0.0` (Node 20+ recommended)

---

## 🔒 Security Policy: Package Release Age Guard

To mitigate supply chain attacks (such as malicious package takeovers or zero-day vulnerabilities in newly published packages), this repository enforces a maturity cooldown window for all dependencies:
- **Rule:** Packages or package versions released less than **10 days ago** (14,400 minutes) are blocked from being installed.
- **Configured in:** `pnpm-workspace.yaml` and `.npmrc` (`minimumReleaseAge` set to `14400`).
- **Behavior:** `pnpm` will automatically fall back to the latest version satisfying this age restriction or fail the installation if no mature version matches the range.

---

## 🚦 Getting Started

### 1. Installation

This project uses `pnpm` as its exclusive package manager. Do not use `npm` or `yarn`.

```bash
# Clean install dependencies
pnpm install
```

### 2. Running the App

Start the Expo development server:

```bash
# Start development server
pnpm expo start

# Run on Android (emulator or connected device)
pnpm expo run:android

# Run on iOS (macOS and simulator required)
pnpm expo run:ios

# Start web client
pnpm expo start --web
```

---

## 📂 Project Architecture

```text
movilnet-app/
├── .expo/                  # Expo temporary cache files
├── android/                # Native Android project folder
├── ios/                    # Native iOS project folder
├── assets/                 # App assets (images, fonts, splash screens)
├── App.tsx                 # Core App root component
├── app.json                # Expo project configuration
├── index.ts                # Application entrypoint
├── tsconfig.json           # TypeScript compilation configuration
├── pnpm-workspace.yaml     # pnpm workspace coordinates and security settings
└── .npmrc                  # Local npm configuration (package age limits)
```

---

## 🤝 Contribution Guidelines

All commits must follow the conventional commit specification with emojis as configured in other workspaces. Please avoid pushing direct node files, temporary lockfiles, or bypass configs.
