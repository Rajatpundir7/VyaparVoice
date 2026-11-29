# VyaparVoice — Deployment & Free Hosting Guide
> Version 1.0 | 29 Nov 2026 | Wispr Flow Hackathon Submission

---

## 🔒 Crucial Prerequisite: Why Microphone Requires HTTPS

Modern web browsers (Chrome, Edge, Safari, Brave) have a strict security policy:
> **Microphone and Speech Recognition APIs (`getUserMedia`, `webkitSpeechRecognition`) are ONLY allowed in a Secure Context (`https://` or `http://localhost`).**

If you test the app on a local network IP address (e.g. `http://192.168.1.15:3000`) or deploy to plain `http://`, the browser flags the page as **"Not Secure" / "Harmful"** and completely blocks microphone permissions.

**Deploying to any of the free platforms below gives you automatic, free SSL/HTTPS, permanently solving all microphone permission issues!**

---

## 🏆 Top 4 Free Deployment Platforms

| Platform | Best For | SSL / HTTPS | Setup Time | Docker Support | Free Tier Limits |
|----------|----------|-------------|------------|----------------|------------------|
| **1. Vercel** (Recommended) | Fastest, zero-config Vite/React | ✅ Automatic Free SSL | ~ 2 minutes | No (static SPA) | Unlimited bandwidth for personal/hackathon |
| **2. Netlify** | Drag-and-drop or GitHub Git-push | ✅ Automatic Free SSL | ~ 2 minutes | No (static SPA) | 100 GB/month bandwidth free |
| **3. Render** | Docker container hosting | ✅ Automatic Free SSL | ~ 5 minutes | ✅ Full Docker support | 750 free instance hours/month |
| **4. GitHub Pages** | Directly inside GitHub repository | ✅ Automatic Free SSL | ~ 3 minutes | No (static SPA) | 100 GB/month |

---

## 🚀 Option 1: Deploy to Vercel (Recommended — Best Experience)

Vercel provides instant HTTPS, global CDN edge caching, and zero configuration.

### Steps via Vercel CLI (Fastest):
```bash
# 1. Install Vercel CLI globally
npm install -g vercel

# 2. Go to the project directory
cd "c:\Users\kulde\wisprflow hackathon\vyaparvoice"

# 3. Deploy
vercel
```
- When prompted:
  - *Set up and deploy?* $\to$ **Y**
  - *Which scope?* $\to$ Select your account
  - *Link to existing project?* $\to$ **N**
  - *Project name?* $\to$ `vyaparvoice`
  - *In which directory is your code located?* $\to$ `./`
  - *Want to modify settings?* $\to$ **N**
- In $\sim 30$ seconds, you will receive a live URL: `https://vyaparvoice.vercel.app`!

### Steps via Vercel Web Dashboard:
1. Push your code to your public GitHub repo.
2. Go to **[https://vercel.com](https://vercel.com)** and log in with GitHub.
3. Click **"Add New..."** $\to$ **"Project"**.
4. Import your GitHub repository.
5. In **Root Directory**, click "Edit" and choose `vyaparvoice`.
6. Click **Deploy**. Vercel will build and launch your live HTTPS link.

---

## 📦 Option 2: Deploy to Netlify (Drag-and-Drop or GitHub)

### Method A: Drag & Drop (Zero Git needed)
1. In your terminal, build the production bundle:
   ```bash
   cd "c:\Users\kulde\wisprflow hackathon\vyaparvoice"
   npm run build
   ```
2. This creates the folder: `c:\Users\kulde\wisprflow hackathon\vyaparvoice\dist`.
3. Go to **[https://app.netlify.com/drop](https://app.netlify.com/drop)**.
4. Drag and drop the `dist` folder directly into the browser window.
5. Netlify instantly deploys it and gives you a free HTTPS link (e.g., `https://vyaparvoice.netlify.app`).

### Method B: Git Integration
1. Go to **[https://app.netlify.com](https://app.netlify.com)** $\to$ "Add new site" $\to$ "Import an existing project".
2. Select your GitHub repository.
3. Base directory: `vyaparvoice`, Build command: `npm run build`, Publish directory: `vyaparvoice/dist`.
4. Click **Deploy Site**.

---

## 🐳 Option 3: Deploy to Render (Dockerized Hackathon Spec)

If you want the judges to see the exact Docker setup running live:
1. Push your repository to GitHub.
2. Go to **[https://render.com](https://render.com)** and sign in.
3. Click **New +** $\to$ **Web Service**.
4. Connect your GitHub repository.
5. In Environment, select **Docker**.
6. Set Root Directory to `./` or `./vyaparvoice` where `Dockerfile` is located.
7. Click **Create Web Service**. Render builds the Docker container and serves it at `https://vyaparvoice.onrender.com`.

---

## 🌐 Option 4: Deploy to GitHub Pages (100% Free inside GitHub)

We have provided a GitHub Actions workflow:
1. In your GitHub repository, go to **Settings** $\to$ **Pages**.
2. Under **Build and deployment** $\to$ **Source**, select **GitHub Actions**.
3. Push to `master` or `main`. GitHub Actions will automatically build Vite and publish to `https://<your-username>.github.io/<repo-name>/`.

---

## 🎙️ Troubleshooting Microphone on Any Device

If the browser blocks your microphone:
1. Ensure the URL starts with **`https://`** or **`http://localhost`**.
2. In Google Chrome or Microsoft Edge:
   - Look at the address bar next to the URL.
   - Click the **🔒 Padlock** or **🎛️ Tune/Sliders** icon.
   - Set **Microphone** to **Allow**.
   - Reload the page.
3. In Android Chrome:
   - Tap the three dots $\to$ **Settings** $\to$ **Site settings** $\to$ **Microphone** $\to$ ensure it is allowed.
4. In VyaparVoice, click the **"🎙️ माइक जांच"** button in the top header anytime to test audio and view live status.
