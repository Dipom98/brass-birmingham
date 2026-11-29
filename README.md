# Brass: Birmingham (Web & Mobile Android Edition)

A digital adaptation of the board game **Brass: Birmingham**, featuring the Industrial Revolution in the West Midlands between 1770 and 1870.

## Features

- **Full Rules Fidelity**:
  - **Canal Era (1770–1830)** & **Rail Era (1830–1870)**
  - Dynamic **Coal Market** and **Iron Market** price tracks
  - Strict resource logistics:
    - Coal must be transported via connected canal/rail links from mines or market ports
    - Iron can be consumed from anywhere on the map or iron market
    - Beer consumption from personal breweries, connected rival breweries, or port merchants
  - Complete 6 Action suite: **Build**, **Network**, **Develop**, **Sell**, **Loan**, **Scout**
  - Income and Victory Points progression tracks
  - End of Canal Era obsolescence: scoring links and discarding all Level 1 tiles and canals
  - Expenditure-based turn order determination (lowest spender takes the first turn in the next round)

- **Game Modes**:
  1. **Solo vs Bot**: Play against a strategic autonomous AI opponent.
  2. **Pass & Play (Hotseat)**: 2 to 4 local players on the same device with privacy curtain screens between turns to conceal card hands.

- **Responsive & Mobile-Ready Design**:
  - Interactive SVG map of the West Midlands with touch drag/pan, pinch-to-zoom, and mini-controls.
  - Collapsible bottom drawer for Player Dashboard & Mat on mobile phones.
  - Horizontal card hand carousel optimized for touch gestures.
  - Styled with the industrial aesthetic of the original board game.

---

## Quick Start (Web)

```bash
# Navigate to project directory
cd /Users/dipomdutta/.gemini/antigravity/scratch/brass-birmingham

# Start development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

To build for production:
```bash
npm run build
npm run preview
```

---

## Packaging as an Android App (Capacitor)

This web application is built to be wrapped into a native Android app using Capacitor:

```bash
# 1. Install Capacitor
npm install @capacitor/core
npm install -D @capacitor/cli @capacitor/android

# 2. Initialize Capacitor
npx cap init "Brass Birmingham" "com.brassbirmingham.game" --web-dir dist

# 3. Build Web Assets
npm run build

# 4. Add Android platform & copy assets
npx cap add android
npx cap copy android

# 5. Open in Android Studio or build APK
npx cap open android
```
From Android Studio, click **Build > Build Bundle(s) / APK(s) > Build APK(s)** to generate the `.apk` file for your phone.
