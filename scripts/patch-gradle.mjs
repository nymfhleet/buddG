import fs from 'fs';
import path from 'path';

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf-8'));

// =========================================================================
// 1. Patch android/app/build.gradle (versionCode, versionName, signing)
// =========================================================================
const gradlePath = path.resolve('android/app/build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf-8');
  const versionCode = Number(pkg.versionCode || 1);
  const versionName = String(pkg.version || '2.0.0');

  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

  const ksPropsPath = path.resolve('android/keystore.properties');
  if (fs.existsSync(ksPropsPath) && !gradle.includes('pesopulseReleaseSigning')) {
    const signingBlock = `
    // pesopulseReleaseSigning
    signingConfigs {
        release {
            def propsFile = rootProject.file('keystore.properties')
            if (propsFile.exists()) {
                def props = new Properties()
                props.load(new FileInputStream(propsFile))
                storeFile file(props['storeFile'])
                storePassword props['storePassword']
                keyAlias props['keyAlias']
                keyPassword props['keyPassword']
            }
        }
    }
`;
    gradle = gradle.replace(/buildTypes\s*\{/, `${signingBlock}\n    buildTypes {`);
    gradle = gradle.replace(/release\s*\{/, `release {\n            signingConfig signingConfigs.release`);
  }

  fs.writeFileSync(gradlePath, gradle, 'utf-8');
  console.log(`[OK] Patched build.gradle -> versionName="${versionName}", versionCode=${versionCode}`);
} else {
  console.log('[INFO] android/app/build.gradle not found yet; skipping Gradle patch.');
}

// =========================================================================
// 2. Patch AndroidManifest.xml (REQUEST_INSTALL_PACKAGES + Android <=10 storage)
// =========================================================================
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf-8');
  let changed = false;

  if (!manifest.includes('android:requestLegacyExternalStorage=')) {
    manifest = manifest.replace('<application', '<application\n        android:requestLegacyExternalStorage="true"');
    changed = true;
  }

  const perms = [
    '<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />',
    '<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />',
    '<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29" />'
  ];
  for (const perm of perms) {
    const nameMatch = perm.match(/android:name="([^"]+)"/)[1];
    if (!manifest.includes(nameMatch)) {
      manifest = manifest.replace('</manifest>', `    ${perm}\n</manifest>`);
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(manifestPath, manifest, 'utf-8');
    console.log('[OK] Patched AndroidManifest.xml with install & storage permissions.');
  } else {
    console.log('[OK] AndroidManifest.xml already configured.');
  }
}

// =========================================================================
// 3. Patch res/xml/file_paths.xml so FileProvider exposes cache/updates/
// =========================================================================
const filePathsXml = path.resolve('android/app/src/main/res/xml/file_paths.xml');
fs.mkdirSync(path.dirname(filePathsXml), { recursive: true });
if (fs.existsSync(filePathsXml)) {
  let fp = fs.readFileSync(filePathsXml, 'utf-8');
  if (!fp.includes('cache-path')) {
    fp = fp.replace('</paths>', '    <cache-path name="budd_cache" path="." />\n</paths>');
    fs.writeFileSync(filePathsXml, fp, 'utf-8');
    console.log('[OK] Added cache-path to res/xml/file_paths.xml.');
  }
} else {
  const defaultFp = `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <external-path name="my_images" path="." />
    <cache-path name="my_cache_images" path="." />
    <cache-path name="budd_cache" path="." />
</paths>
`;
  fs.writeFileSync(filePathsXml, defaultFp, 'utf-8');
  console.log('[OK] Created res/xml/file_paths.xml.');
}

// =========================================================================
// 4. Inject native BuddUpdaterPlugin.java + register in MainActivity.java
// =========================================================================
const javaPkgDir = path.resolve('android/app/src/main/java/com/pesopulse/app');
if (fs.existsSync(javaPkgDir)) {
  const updaterJava = `package com.pesopulse.app;

import android.app.DownloadManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import java.io.FileInputStream;
import java.io.OutputStream;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "BuddUpdater")
public class BuddUpdaterPlugin extends Plugin {

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        final String initialUrl = call.getString("url", "");
        final String rawName = call.getString("fileName", "buddg-update.apk");
        final String token = call.getString("token", "");

        if (initialUrl == null || initialUrl.trim().isEmpty()) {
            call.reject("Missing APK download URL.");
            return;
        }

        final Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !ctx.getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent permIntent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + ctx.getPackageName())
                );
                permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(permIntent);
            } catch (Exception ignored) {}
            JSObject ret = new JSObject();
            ret.put("needsPermission", true);
            call.resolve(ret);
            return;
        }

        String safeName = rawName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (!safeName.toLowerCase().endsWith(".apk")) {
            safeName = safeName + ".apk";
        }
        final String finalFileName = safeName;

        new Thread(() -> {
            HttpURLConnection conn = null;
            InputStream in = null;
            FileOutputStream out = null;
            try {
                String currentUrl = initialUrl;
                String originHost = new URL(initialUrl).getHost();
                int redirects = 0;

                while (true) {
                    URL url = new URL(currentUrl);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setRequestProperty("User-Agent", "BuddG-Updater/2.3");

                    // Only attach Authorization token to GitHub host; never forward to signed S3/CDN redirect!
                    if (token != null && !token.trim().isEmpty()
                        && url.getHost() != null
                        && url.getHost().equalsIgnoreCase(originHost)) {
                        conn.setRequestProperty("Authorization", "Bearer " + token.trim());
                        conn.setRequestProperty("Accept", "application/octet-stream");
                    }

                    int code = conn.getResponseCode();
                    if (code == HttpURLConnection.HTTP_MOVED_TEMP
                        || code == HttpURLConnection.HTTP_MOVED_PERM
                        || code == HttpURLConnection.HTTP_SEE_OTHER
                        || code == 307 || code == 308) {
                        if (++redirects > 8) {
                            throw new Exception("Too many redirects while downloading APK.");
                        }
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.isEmpty()) {
                            throw new Exception("Empty redirect location.");
                        }
                        currentUrl = new URL(url, loc).toString();
                        continue;
                    }

                    if (code < 200 || code >= 300) {
                        throw new Exception("Download failed (HTTP " + code + ").");
                    }
                    break;
                }

                long contentLength = conn.getContentLengthLong();
                File updatesDir = new File(ctx.getCacheDir(), "updates");
                if (!updatesDir.exists()) {
                    updatesDir.mkdirs();
                }
                File apkFile = new File(updatesDir, finalFileName);
                if (apkFile.exists()) {
                    apkFile.delete();
                }

                in = conn.getInputStream();
                out = new FileOutputStream(apkFile);
                byte[] buffer = new byte[16384];
                long totalRead = 0;
                int bytesRead;
                int lastPct = 0;
                long lastEmitMs = 0;

                while ((bytesRead = in.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                    totalRead += bytesRead;
                    long now = System.currentTimeMillis();
                    if (contentLength > 0) {
                        int pct = (int) Math.min(99, (totalRead * 100L) / contentLength);
                        if (pct >= lastPct + 2 || now - lastEmitMs > 300) {
                            lastPct = pct;
                            lastEmitMs = now;
                            JSObject prog = new JSObject();
                            prog.put("percent", pct);
                            notifyListeners("progress", prog);
                        }
                    }
                }
                out.flush();
                out.close();
                out = null;
                in.close();
                in = null;
                conn.disconnect();
                conn = null;

                if (apkFile.length() < 10000) {
                    throw new Exception("Downloaded file is too small to be a valid APK.");
                }

                JSObject doneProg = new JSObject();
                doneProg.put("percent", 100);
                notifyListeners("progress", doneProg);

                // Also copy APK into public Downloads/Budd/ so the user can open & install it manually if needed
                String savedPath = "cache/updates/" + finalFileName;
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        ContentValues cv = new ContentValues();
                        cv.put(MediaStore.Downloads.DISPLAY_NAME, finalFileName);
                        cv.put(MediaStore.Downloads.MIME_TYPE, "application/vnd.android.package-archive");
                        cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/BuddG");
                        ContentResolver resolver = ctx.getContentResolver();
                        Uri dlUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                        if (dlUri != null) {
                            try (InputStream fis = new FileInputStream(apkFile);
                                 OutputStream os = resolver.openOutputStream(dlUri)) {
                                if (os != null) {
                                    byte[] cpBuf = new byte[16384];
                                    int nRead;
                                    while ((nRead = fis.read(cpBuf)) != -1) os.write(cpBuf, 0, nRead);
                                    os.flush();
                                    savedPath = "Downloads/BuddG/" + finalFileName;
                                }
                            }
                        }
                    } else {
                        File dlDir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "BuddG");
                        if (!dlDir.exists()) dlDir.mkdirs();
                        File pubApk = new File(dlDir, finalFileName);
                        try (InputStream fis = new FileInputStream(apkFile);
                             FileOutputStream fos = new FileOutputStream(pubApk)) {
                            byte[] cpBuf = new byte[16384];
                            int nRead;
                            while ((nRead = fis.read(cpBuf)) != -1) fos.write(cpBuf, 0, nRead);
                            fos.flush();
                            savedPath = "Downloads/BuddG/" + finalFileName;
                        }
                    }
                } catch (Exception ignored) {}

                Uri apkUri = FileProvider.getUriForFile(
                    ctx,
                    ctx.getPackageName() + ".fileprovider",
                    apkFile
                );
                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                ctx.startActivity(installIntent);

                JSObject res = new JSObject();
                res.put("launched", true);
                res.put("bytes", apkFile.length());
                res.put("savedPath", savedPath);
                res.put("cachePath", apkFile.getAbsolutePath());
                call.resolve(res);
            } catch (Exception e) {
                call.reject(e.getMessage() != null ? e.getMessage() : "APK download failed.");
            } finally {
                try { if (in != null) in.close(); } catch (Exception ignored) {}
                try { if (out != null) out.close(); } catch (Exception ignored) {}
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    @PluginMethod
    public void openDownloadFolder(PluginCall call) {
        final Context ctx = getContext();
        try {
            Intent intent = new Intent(DownloadManager.ACTION_VIEW_DOWNLOADS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(intent);
            JSObject res = new JSObject();
            res.put("opened", true);
            call.resolve(res);
            return;
        } catch (Exception ignored) {}

        try {
            Uri uri = Uri.parse("content://com.android.externalstorage.documents/document/primary%3ADownload%2FBuddG");
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(uri, "vnd.android.document/directory");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(intent);
            JSObject res = new JSObject();
            res.put("opened", true);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Could not open Downloads folder automatically. Open Files -> Downloads -> BuddG.");
        }
    }
}
`;
  fs.writeFileSync(path.join(javaPkgDir, 'BuddUpdaterPlugin.java'), updaterJava, 'utf-8');
  console.log('[OK] Wrote BuddUpdaterPlugin.java.');

  const mainActPath = path.join(javaPkgDir, 'MainActivity.java');
  if (fs.existsSync(mainActPath)) {
    let ma = fs.readFileSync(mainActPath, 'utf-8');
    if (!ma.includes('BuddUpdaterPlugin.class')) {
      if (ma.includes('super.onCreate(')) {
        ma = ma.replace('super.onCreate(', 'registerPlugin(BuddUpdaterPlugin.class);\n        super.onCreate(');
      } else {
        ma = `package com.pesopulse.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BuddUpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`;
      }
      fs.writeFileSync(mainActPath, ma, 'utf-8');
      console.log('[OK] Registered BuddUpdaterPlugin in MainActivity.java.');
    } else {
      console.log('[OK] MainActivity.java already registers BuddUpdaterPlugin.');
    }
  }
}

// =========================================================================
// 5. Fix stretched opening splash logo on Android 8-16 (nodpi mark + v31 XML)
// =========================================================================
const splashMarkSrc = path.resolve('assets/budd_splash_mark.png');
const drawableNodpiDir = path.resolve('android/app/src/main/res/drawable-nodpi');
const drawableDir = path.resolve('android/app/src/main/res/drawable');
const valuesDir = path.resolve('android/app/src/main/res/values');
const valuesV31Dir = path.resolve('android/app/src/main/res/values-v31');

if (fs.existsSync(splashMarkSrc) && fs.existsSync(path.resolve('android/app/src/main/res'))) {
  fs.mkdirSync(drawableNodpiDir, { recursive: true });
  fs.mkdirSync(drawableDir, { recursive: true });
  fs.mkdirSync(valuesDir, { recursive: true });
  fs.mkdirSync(valuesV31Dir, { recursive: true });

  fs.copyFileSync(splashMarkSrc, path.join(drawableNodpiDir, 'budd_splash_mark.png'));

  const centeredXml = `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/budd_splash_bg" />
    <item>
        <bitmap
            android:src="@drawable/budd_splash_mark"
            android:gravity="center" />
    </item>
</layer-list>
`;
  fs.writeFileSync(path.join(drawableDir, 'budd_splash_centered.xml'), centeredXml, 'utf-8');

  const iconInsetXml = `<?xml version="1.0" encoding="utf-8"?>
<inset xmlns:android="http://schemas.android.com/apk/res/android"
    android:drawable="@drawable/budd_splash_mark"
    android:inset="20%" />
`;
  fs.writeFileSync(path.join(drawableDir, 'budd_splash_icon.xml'), iconInsetXml, 'utf-8');

  const colorsPath = path.join(valuesDir, 'budd_colors.xml');
  fs.writeFileSync(colorsPath, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="budd_splash_bg">#090909</color>\n</resources>\n`, 'utf-8');

  const stylesPath = path.join(valuesDir, 'styles.xml');
  if (fs.existsSync(stylesPath)) {
    let styles = fs.readFileSync(stylesPath, 'utf-8');
    if (styles.includes('@drawable/splash')) {
      styles = styles.replace(/@drawable\/splash/g, '@drawable/budd_splash_centered');
      fs.writeFileSync(stylesPath, styles, 'utf-8');
    }
  }

  const v31Styles = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:windowSplashScreenBackground">#090909</item>
        <item name="android:windowSplashScreenAnimatedIcon">@drawable/budd_splash_icon</item>
        <item name="android:windowSplashScreenIconBackgroundColor">#090909</item>
        <item name="android:background">@drawable/budd_splash_centered</item>
    </style>
</resources>
`;
  fs.writeFileSync(path.join(valuesV31Dir, 'styles.xml'), v31Styles, 'utf-8');
  console.log('[OK] Applied unstretched Budd splash screen drawables & values-v31 theme.');
}
