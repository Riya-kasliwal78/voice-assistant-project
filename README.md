# Voice Command Shopping Assistant

A voice-based shopping list manager with smart suggestions. Add, remove, and search items using voice commands.

## Features

- **Voice Input**: Add/remove items using voice (e.g., "Add milk", "I need 3 apples")
- **NLP**: Understands varied phrases ("Add bananas" vs "I want to buy bananas")
- **Multilingual**: Voice commands in English, Hindi, Spanish, French, German
- **Smart Suggestions**: Low-stock reminders, seasonal items, substitutes
- **List Management**: Add, remove, categorize, quantity controls
- **Voice Search**: Search items by voice with price filtering

## Tech Stack

- **Frontend**: React 18 + Vite
- **Voice**: Web Speech API (built-in, no API key)
- **Storage**: localStorage (Firebase Firestore optional)
- **Hosting**: Vercel / Netlify / Firebase Hosting

## Setup

1. **Clone and install**

   ```bash
   git clone <repo-url>
   cd voice_assistant_project
   npm install
   ```

2. **Run locally**

   ```bash
   npm run dev
   ```

   Open http://localhost:5173 (Chrome or Edge recommended for voice)

3. **Optional: LLM (OpenAI or Gemini) for smart parsing**

   Copy `.env.example` to `.env` (create `.env` in project root). Add one of:
   - **OpenAI**: Get key from [platform.openai.com/api-keys](https://platform.openai.com/api-keys) → `VITE_OPENAI_API_KEY=sk-...`
   - **Gemini (free)**: Get key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → `VITE_GEMINI_API_KEY=...`
   App works without LLM—regex handles "2 bananas", "3 apple", etc. LLM improves complex phrases and multilingual input.

4. **Optional: Firebase**

   Create a project at [Firebase Console](https://console.firebase.google.com/), enable Firestore, and add to `.env`:

   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```

## Voice Commands

- `Add milk` / `I need apples` / `Buy 2 bottles of water`
- `Remove milk from my list`
- `Find organic apples` / `Find toothpaste under 5`
- `What's on my list`

## Build & Deploy

### Deploy frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**
2. Import `Riya-kasliwal78/voice-assistant-project`
3. Leave defaults (Build: `npm run build`, Output: `dist`)
4. Add env vars if using LLM: `VITE_OPENAI_API_KEY`, `VITE_GEMINI_API_KEY`
5. **Deploy** → You’ll get a URL like `voice-assistant-project.vercel.app`

### Deploy backend (Render)

1. Go to [render.com](https://render.com) → **New** → **Blueprint**
2. Connect GitHub and select this repo
3. Render will detect `render.yaml` → **Apply**
4. Wait for deploy → Backend URL: `https://voice-assistant-backend.onrender.com`
5. **Admin panel:** `https://voice-assistant-backend.onrender.com/admin`

> **Note:** Render free tier has ephemeral storage. `inventory.json` resets on restart. For production, use a database.

### Local build

```bash
npm run build
```
