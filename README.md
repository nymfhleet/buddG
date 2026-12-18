# PesoPulse — Android `.apk` Builder (Capacitor + GitHub Actions)

Turn your exported `pesopulse.html` into an installable Android `.apk` with custom adaptive icons, dark `#090909` splash screen, hardware back-button support, and update-safe storage (`https://pesopulse.app` origin).

---

## Step 0: Add Your App HTML (Required for Both Options)

1. Open `pesopulse.html` in the Gemini Canvas panel and copy/download the HTML file.
2. Replace `www/index.html` inside this folder with your `pesopulse.html` (renamed to `index.html`).

---

## Option A: Cloud Build via GitHub Actions (Recommended — No Android Studio Needed)

1. Create a new **private** repository on GitHub (e.g., `pesopulse-android`).
2. Upload/push the contents of this folder (including the `.github` folder and your replaced `www/index.html`).
3. Open the **Actions** tab in your GitHub repo and wait ~2–3 minutes for **Build PesoPulse Android APK** to finish.
4. Click the completed run → download **`PesoPulse-APK`** under **Artifacts** → unzip and install `PesoPulse-v1.0.0.apk` on your Android phone.

---

## Option B: Local Build on Windows

Requires **Node.js LTS**, **Java JDK 17**, and **Android Studio / Android SDK**.
1. Double-click **`build-apk.bat`**.
2. Once finished, `output\PesoPulse.apk` opens automatically—send it to your phone via USB/Drive and tap to install.

---

## Option C: Instant Mobile Install Without Compiling (PWA)

The `www/` folder already includes `manifest.json`, `sw.js`, and icons. Deploy `www/` to any static HTTPS host (like Vercel or Netlify), open it in Chrome on Android, and tap **Add to Home screen** for a full-screen offline app in 30 seconds.

---

## Keeping Your Data Safe Across Future APK Updates

Android only lets a new `.apk` overwrite an existing install (preserving all local data) when three things stay consistent:
1. **Same App ID:** Already locked to `com.pesopulse.app` in `capacitor.config.json`.
2. **Higher `versionCode`:** Increment `"versionCode"` (e.g., `1` → `2`) and `"version"` (e.g., `"1.0.0"` → `"1.1.0"`) in `package.json`.
3. **Same Signing Key:**
   - **Local builds** reuse your PC's debug keystore automatically, so future builds overwrite cleanly.
   - **GitHub Actions builds** generate a new debug keystore per run unless you add your own keystore once:
     ```bash
     keytool -genkey -v -keystore pesopulse-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias pesopulse
     ```
     Base64-encode `pesopulse-release.jks` and save four repo secrets (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`). Every future push will produce a signed release APK that updates in place without touching your data.
   - As an extra safety net, you can always use **Settings → Export Backup** inside PesoPulse to save a `.json` copy before upgrading.
