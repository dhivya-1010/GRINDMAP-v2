# Google Cloud Console Setup Guide — GrindMap 3.0

This guide covers both **Google OAuth (Sign in with Google)** and **Google Cloud Run** backend deployment.

---

## 1. Enable "Continue with Google" (OAuth 2.0)

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project (e.g., `grindmap-3-0`).
3. Go to **APIs & Services → OAuth consent screen**:
   - Choose **External**, fill in App Name (`GrindMap 3.0`), User Support Email, and Developer Contact Email.
   - Add scopes: `email`, `profile`, `openid`.
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - **Application type:** Web application
   - **Name:** `GrindMap Web`
   - **Authorized JavaScript origins:**
     - `http://localhost:3000`
     - `https://<your-vercel-app>.vercel.app`
   - **Authorized redirect URIs:**
     - `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback`
5. Copy the **Client ID** and **Client Secret**.
6. In **Supabase Dashboard → Authentication → Providers → Google**:
   - Enable Google.
   - Paste the **Client ID** and **Client Secret** and save.
7. In **Supabase Dashboard → Authentication → URL Configuration**:
   - Add `https://<your-vercel-app>.vercel.app/**` and `http://localhost:3000/**` to **Redirect URLs**.

---

## 2. Deploy Backend to Google Cloud Run (Optional Alternative to Render)

`backend/Dockerfile` is ready for Cloud Run (`PORT=8080` injected automatically by Cloud Run).

```powershell
# Authenticate and select project
gcloud auth login
gcloud config set project YOUR_GCP_PROJECT_ID

# Enable Cloud Run & Cloud Build APIs
gcloud services enable run.googleapis.com cloudbuild.googleapis.com

# Deploy backend from the backend/ directory
cd backend
gcloud run deploy grindmap-backend `
  --source . `
  --region us-central1 `
  --allow-unauthenticated `
  --set-env-vars "SUPABASE_URL=https://YOUR_PROJECT.supabase.co,SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY"
```

After deployment:
- Copy the Cloud Run service URL (e.g., `https://grindmap-backend-xxxx.a.run.app`).
- Set `REACT_APP_API_URL` in Vercel to that URL and redeploy.

---

## 3. Optional: Gemini API Key for AI Developer Assistant

1. Generate an API key in [Google AI Studio](https://aistudio.google.com/apikey) (linked to your Google Cloud project).
2. Add `GEMINI_API_KEY` to your backend environment variables (Cloud Run / Render / `backend/.env`).
3. Never put `GEMINI_API_KEY` in `frontend/`.
