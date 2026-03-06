# Test Automation (Standalone Submission)

This is a standalone Next.js project for your qualification challenge.

## What it does

1. Accepts text input from the user.
2. Sends the text to Gemini through a server API route.
3. Saves user message + AI response to Firebase Firestore (`conversation` collection).
4. Shows saved conversations in chat format at `/data`.

## Routes

- `/` -> Chat input + Gemini response + save to Firebase
- `/data` -> View all saved conversation logs in chat format
- `/api/chat` -> Server route that calls Gemini

## Setup

1. Copy `.env.example` to `.env.local`
2. Fill your Gemini and Firebase environment variables
3. Install dependencies

```bash
npm install
```

4. Run development server

```bash
npm run dev
```

Open http://localhost:3000

## Build

```bash
npm run build
npm run start
```
