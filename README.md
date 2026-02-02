<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/15GwZoG7Cx-fgv8-cD13hGo3K0Kr8dexY

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Supabase Integration

1.  **Project Setup**: Create a new project in Supabase named `SAN-IGNACIO-AUDIT`.
2.  **Environment Variables**:
    - Get your `Project URL` and `anon public key` from Supabase Project Settings > API.
    - Paste them into `.env.local`:
      ```
      VITE_SUPABASE_URL=your_project_url
      VITE_SUPABASE_ANON_KEY=your_anon_key
      ```
3.  **Database Setup**:
    - Go to the SQL Editor in Supabase.
    - Copy the content of `SUPABASE_SETUP.sql` and run it.
    - This will create the `audit_logs` and `requests` tables and set up security policies.
