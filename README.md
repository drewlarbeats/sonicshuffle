# 🎵 Antithesis — React Native (Expo) Mobile App

The mobile companion to the Spotify Antithesis Express backend.  
Built with Expo Router, expo-av, and AsyncStorage.

---

## Setup

### 1. Install Expo CLI
```bash
npm install -g expo-cli
```

### 2. Install dependencies
```bash
cd antithesis-mobile
npm install
```

### 3. Point to your Replit backend
Open `src/services/api.js` and replace the `BASE_URL`:
```js
export const BASE_URL = "https://YOUR-REPLIT-URL.replit.app";
```
> Your Replit URL looks like `https://antithesis.yourname.repl.co` — find it in  
> the Replit webview or under the **Deployments** tab.

### 4. Run
```bash
# Scan QR code with Expo Go app on your phone
npx expo start

# Or run in simulator
npx expo start --ios
npx expo start --android
```

---

## Project Structure

```
antithesis-mobile/
├── app/
│   ├── _layout.js          # Root layout — tab bar + MiniPlayer
│   ├── index.js            # 🏠 Home / Genre Search screen
│   ├── results.js          # 🎵 Antithesis results screen
│   ├── track.js            # 🎧 Track detail + full player
│   └── favorites.js        # ❤️  Saved tracks screen
├── src/
│   ├── components/
│   │   ├── TrackCard.js    # Reusable track card (art + play + fav)
│   │   └── MiniPlayer.js   # Sticky now-playing bar
│   ├── hooks/
│   │   └── usePlayer.js    # Singleton expo-av audio player hook
│   ├── services/
│   │   └── api.js          # All HTTP calls to the Express backend
│   ├── store/
│   │   └── favorites.js    # AsyncStorage-backed favorites hook
│   └── theme.js            # Colors, spacing, typography tokens
├── app.json                # Expo config
├── babel.config.js
└── package.json
```

---

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Search | `/` | Enter 1–3 genres, tap "Flip It" |
| Results | `/results` | Horizontally-scrollable antithesis track cards |
| Track Detail | `/track?id=...` | Full player, album art, metadata, Spotify link |
| Favorites | `/favorites` | Persistent saved tracks list |

---

## Architecture Notes

- **`usePlayer`** is a singleton — one audio stream, shared across all screens via a listener pattern. No context provider needed.
- **`useFavorites`** writes to AsyncStorage on every change and broadcasts to all active subscribers, so the heart icon in TrackCard, TrackDetail, and FavoritesScreen all stay in sync instantly.
- **MiniPlayer** lives in `_layout.js` so it persists between tab switches.
- **Expo Router** file-based routing means adding a new screen is just a new file in `app/`.

---

## Connecting to the Backend

The mobile app calls these backend endpoints:

| App action | Backend endpoint |
|------------|-----------------|
| Search genres | `GET /api/search/antithesis?genres=...` |
| Open track | `GET /api/preview/:id` |
| (Auto) Token | `POST /api/auth/refresh` (handled server-side) |

Make sure your Replit backend is running (or deployed) before launching the app.

---

## Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure
eas build:configure

# Build
eas build --platform ios
eas build --platform android
```
