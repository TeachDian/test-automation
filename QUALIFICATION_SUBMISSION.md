# Qualification Challenge Submission

## Challenge
Create a small automation that:
1. Accepts a text input
2. Sends it to an AI model
3. Saves the response to a file or database

## My Solution (Simple)
I built a small Next.js web app.

- The user types a message in a chat box.
- The app sends the message to Gemini using a server API route.
- The Gemini response is shown on screen.
- The app saves both the user message and AI response to Firebase Firestore (`conversation` collection).
- I also added a `/data` page to view all saved conversations in chat format.

## How it works
1. User opens `/` and submits text.
2. Frontend sends `POST /api/chat` with the message.
3. Server route calls Gemini (`@google/genai`).
4. Server returns the AI reply.
5. Frontend saves one conversation entry in Firestore:
   - `sessionId`
   - `userMessage`
   - `aiResponse`
   - `model`
   - `createdAt`

## Problems I encountered
1. I needed to make sure the Gemini API key is not exposed in frontend code.
   - I fixed this by calling Gemini only in a server API route.
2. I needed to keep chat history readable and grouped.
   - I grouped messages by `sessionId` in the `/data` page.
3. I needed Firebase reads/writes to work with the correct collection and fields.
   - I standardized all saved fields under `conversation`.

## Resources I used (honest list)
These are the main learning resources I used before building this:

- https://www.youtube.com/watch?v=YlqXKDP1c5k&pp=ygUcY2hhdCBhZ2VudCBnZW1pbmkgb24gd2Vic2l0ZQ%3D%3D
- https://www.youtube.com/watch?v=9EGtawwvlNs&pp=ygUcY2hhdCBhZ2VudCBnZW1pbmkgb24gd2Vic2l0ZQ%3D%3D
- https://www.youtube.com/watch?v=ONgECvZNI3o&t=430s&pp=ygUSbjhuIGRvY2tlciBjaGF0Z3B0
- https://www.youtube.com/watch?v=wR4tNYGvrEM&pp=ygUSbjhuIGRvY2tlciBjaGF0Z3B0

I also used official docs while coding for implementation details:
- Next.js docs
- Firebase docs
- Google GenAI SDK docs
