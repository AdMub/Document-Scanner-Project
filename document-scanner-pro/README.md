# Document Scanner Pro

A Progressive Web App (PWA) for scanning, editing, and exporting documents using the browser.

## 🚀 Features
- **Camera Scan:** Auto-detects document edges using OpenCV.
- **OCR:** Converts images to text using Tesseract.js.
- **AI Assistant:** Fixes grammar and summarizes text (via Supabase Edge Functions).
- **Templates:** Generates professional Invoices and Agreements.
- **Cloud Sync:** Saves documents to Supabase (PostgreSQL).
- **PWA:** Installable on mobile devices and works offline.

## 📂 Folder Structure
- `index.html` - Main user interface.
- `assets/css/` - Visual styling.
- `assets/js/` - Logic modules (Auth, Camera, Editor, etc.).
- `sw.js` - Service Worker for offline support.

## 🛠️ Setup & Installation

1. **Clone/Download** this repository.
2. **Install Live Server** extension in VS Code.
3. **Configure Supabase**:
   - Open `assets/js/auth.js`.
   - Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_KEY` with your project credentials.
4. **Run**: Right-click `index.html` and select "Open with Live Server".

## 🤖 AI Configuration
To make the AI features work:
1. Set up a Supabase Edge Function named `process-document`.
2. Add your OpenAI API Key to the Supabase secrets.

## 📱 Mobile Installation
1. Upload these files to a host (like Vercel or Netlify).
2. Open the URL on your phone.
3. Tap "Share" > "Add to Home Screen".