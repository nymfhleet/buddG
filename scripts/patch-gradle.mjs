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

  // Repair legacy bug from v2.4.2/v2.4.3 where `signingConfig signingConfigs.release`
  // could be inserted inside `signingConfigs { release { ... } }` instead of `buildTypes { release { ... } }`.
  const markerIdx = gradle.indexOf('// pesopulseReleaseSigning');
  if (markerIdx >= 0) {
    const openBrace = gradle.indexOf('{', markerIdx);
    if (openBrace >= 0) {
      let depth = 1;
      let p = openBrace + 1;
      while (p < gradle.length && depth > 0) {
        if (gradle[p] === '{') depth++;
        else if (gradle[p] === '}') depth--;
        p++;
      }
      if (depth === 0) {
        const lineStart = gradle.lastIndexOf('\n', markerIdx);
        const startCut = lineStart >= 0 ? lineStart : markerIdx;
        gradle = gradle.slice(0, startCut) + '\n' + gradle.slice(p);
      }
    }
  }
  // Also strip any stray `signingConfig signingConfigs.release` inside any `signingConfigs` block
  const scIdx = gradle.search(/\bsigningConfigs\s*\{/);
  if (scIdx >= 0) {
    const scOpen = gradle.indexOf('{', scIdx);
    if (scOpen >= 0) {
      let depth = 1;
      let p = scOpen + 1;
      while (p < gradle.length && depth > 0) {
        if (gradle[p] === '{') depth++;
        else if (gradle[p] === '}') depth--;
        p++;
      }
      if (depth === 0) {
        const cleanedSc = gradle.slice(scIdx, p).replace(/\n[ \t]*signingConfig\s+signingConfigs\.release/, '');
        gradle = gradle.slice(0, scIdx) + cleanedSc + gradle.slice(p);
      }
    }
  }

  const ksPropsPath = path.resolve('android/keystore.properties');
  const hasProps = fs.existsSync(ksPropsPath);
  const hasEnv = Boolean(
    process.env.KEYSTORE_FILE &&
    process.env.KEYSTORE_PASSWORD &&
    process.env.KEY_ALIAS &&
    process.env.KEY_PASSWORD
  );

  if (hasProps || hasEnv) {
    if (!gradle.includes('pesopulseReleaseSigning') && !/signingConfigs\s*\{/.test(gradle)) {
      const signingBlock = `
    // pesopulseReleaseSigning
    signingConfigs {
        release {
            def propsFile = rootProject.file('keystore.properties')
            if (propsFile.exists()) {
                def props = new Properties()
                propsFile.withInputStream { props.load(it) }
                def sf = props['storeFile']?.toString()?.trim()
                if (sf) {
                    def fAbs = new File(sf)
                    def fRoot = rootProject.file(sf)
                    storeFile fAbs.isAbsolute() ? fAbs : (fRoot.exists() ? fRoot : file(sf))
                }
                storePassword props['storePassword']?.toString()
                keyAlias props['keyAlias']?.toString()
                keyPassword props['keyPassword']?.toString()
            } else if (System.getenv('KEYSTORE_FILE')) {
                def sf = System.getenv('KEYSTORE_FILE').trim()
                def fAbs = new File(sf)
                def fRoot = rootProject.file(sf)
                storeFile fAbs.isAbsolute() ? fAbs : (fRoot.exists() ? fRoot : file(sf))
                storePassword System.getenv('KEYSTORE_PASSWORD')
                keyAlias System.getenv('KEY_ALIAS')
                keyPassword System.getenv('KEY_PASSWORD')
            }
        }
    }
`;
      gradle = gradle.replace(/\bbuildTypes\s*\{/, `${signingBlock}\n    buildTypes {`);
    }

    // Attach `signingConfig signingConfigs.release` strictly inside `buildTypes { ... release {`
    const btIdx = gradle.search(/\bbuildTypes\s*\{/);
    if (btIdx >= 0) {
      const beforeBt = gradle.slice(0, btIdx);
      const fromBt = gradle.slice(btIdx);
      const relMatch = fromBt.match(/(^|\n)([ \t]*)release\s*\{/);
      if (relMatch) {
        const relEnd = relMatch.index + relMatch[0].length;
        // Inspect the release block body up to its matching closing brace
        let depth = 1;
        let p = relEnd;
        while (p < fromBt.length && depth > 0) {
          if (fromBt[p] === '{') depth++;
          else if (fromBt[p] === '}') depth--;
          p++;
        }
        const relBody = fromBt.slice(relEnd, p - 1);
        if (!/signingConfig\s+signingConfigs\.release/.test(relBody)) {
          const indent = (relMatch[2] || '        ') + '    ';
          const patchedFromBt =
            fromBt.slice(0, relEnd) +
            `\n${indent}signingConfig signingConfigs.release` +
            fromBt.slice(relEnd);
          gradle = beforeBt + patchedFromBt;
        }
      } else {
        console.log('[WARN] Could not find `release {` inside `buildTypes {` in android/app/build.gradle.');
      }
    } else {
      console.log('[WARN] Could not find `buildTypes {` in android/app/build.gradle.');
    }

    const sourceLabel = hasProps ? 'android/keystore.properties' : 'environment variables';
    console.log(`[OK] Release signing configured from ${sourceLabel} (attached to buildTypes.release).`);
  } else {
    console.log('[WARN] No release keystore found (android/keystore.properties or KEYSTORE_* env vars).');
    console.log('[WARN] Debug builds on fresh CI runners generate a NEW key every run, causing update conflicts!');
  }

  fs.writeFileSync(gradlePath, gradle, 'utf-8');
  console.log(`[OK] Patched build.gradle -> versionName="${versionName}", versionCode=${versionCode}`);
} else {
  console.log('[INFO] android/app/build.gradle not found yet; skipping Gradle patch.');
}

// =========================================================================
// 2. Patch AndroidManifest.xml (Permissions + BuddInstallReceiver)
// =========================================================================
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf-8');
  let changed = false;

  if (!manifest.includes('android:requestLegacyExternalStorage=')) {
    manifest = manifest.replace('<application', '<application\n        android:requestLegacyExternalStorage="true"');
    changed = true;
  }

  if (!manifest.includes('BuddInstallReceiver')) {
    manifest = manifest.replace(
      '</application>',
      '        <receiver android:name=".BuddInstallReceiver" android:exported="false" />\n    </application>'
    );
    changed = true;
  }

  if (!manifest.includes('android:scheme="buddg"')) {
    manifest = manifest.replace(
      '</activity>',
      '            <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="buddg" android:host="auth-callback" />\n            </intent-filter>\n        </activity>'
    );
    changed = true;
  }

  const perms = [
    '<uses-permission android:name="android.permission.INTERNET" />',
    '<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />',
    '<uses-permission android:name="android.permission.UPDATE_PACKAGES_WITHOUT_USER_ACTION" />',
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
    console.log('[OK] Patched AndroidManifest.xml with install permissions & BuddInstallReceiver.');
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
// 4. Inject native BuddInstallReceiver.java + BuddUpdaterPlugin.java
//    - Uses PackageInstaller.Session API (API 29+) with USER_ACTION_NOT_REQUIRED
//      (API 31+) & update ownership (API 34+) so Android recognizes BuddG as
//      its own updater and stops repeatedly prompting for install permission.
//    - Downloads & caches APK first before checking unknown-sources permission.
//    - One-shot permission auto-resume without infinite Settings loops.
//    - Auto-clears stale pending APK state once a new version is installed.
// =========================================================================
const javaPkgDir = path.resolve('android/app/src/main/java/com/pesopulse/app');
if (fs.existsSync(javaPkgDir)) {
  const receiverJava = `package com.pesopulse.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import java.io.File;

public class BuddInstallReceiver extends BroadcastReceiver {
    public static final String EXTRA_APK_PATH = "buddg_apk_path";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null) return;
        int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        String msg = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
        String apkPath = intent.getStringExtra(EXTRA_APK_PATH);

        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent confirmIntent = intent.getParcelableExtra(Intent.EXTRA_INTENT);
            if (confirmIntent != null) {
                BuddUpdaterPlugin.launchConfirmIntent(context, confirmIntent);
                BuddUpdaterPlugin.emitInstallStatus("confirm", "Tap Update to finish installing.");
            }
            return;
        }

        if (status == PackageInstaller.STATUS_SUCCESS) {
            BuddUpdaterPlugin.clearPendingState(context, true);
            BuddUpdaterPlugin.emitInstallStatus("success", "Update installed successfully.");
            return;
        }

        if (status == PackageInstaller.STATUS_FAILURE_ABORTED) {
            BuddUpdaterPlugin.emitInstallStatus("aborted", "Installation cancelled.");
            return;
        }

        if (status == PackageInstaller.STATUS_FAILURE_CONFLICT) {
            BuddUpdaterPlugin.emitInstallStatus(
                "conflict",
                "Package signature conflict. Install using the same signing key or uninstall the old build after exporting a JSON backup."
            );
            return;
        }

        // For other session failures (e.g. OEM restriction), fall back cleanly to FileProvider ACTION_VIEW once
        if (apkPath != null && !apkPath.isEmpty()) {
            File f = new File(apkPath);
            if (f.exists() && f.length() > 10000) {
                BuddUpdaterPlugin.launchViewInstaller(context, f);
                BuddUpdaterPlugin.emitInstallStatus("fallback", "Opened system APK installer.");
                return;
            }
        }

        BuddUpdaterPlugin.emitInstallStatus("error", msg != null && !msg.isEmpty() ? msg : "Installation failed (code " + status + ").");
    }
}
`;
  fs.writeFileSync(path.join(javaPkgDir, 'BuddInstallReceiver.java'), receiverJava, 'utf-8');
  console.log('[OK] Wrote BuddInstallReceiver.java.');

  const updaterJava = `package com.pesopulse.app;

import android.app.Activity;
import android.app.DownloadManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.lang.reflect.Method;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "BuddUpdater")
public class BuddUpdaterPlugin extends Plugin {
    private static final String PREFS = "buddg_updater_prefs";
    private static final String KEY_PENDING_PATH = "pending_apk_path";
    private static final String KEY_PENDING_NAME = "pending_apk_name";
    private static final String KEY_PENDING_SAVED = "pending_saved_path";
    private static final String KEY_PENDING_BASE_VC = "pending_base_vc";
    private static final String KEY_AWAITING_PERM = "awaiting_perm_return";
    private static final String KEY_PROMPTED_FILE = "prompted_perm_file";
    private static final String KEY_PENDING_TS = "pending_ts";

    private static WeakReference<BuddUpdaterPlugin> activePluginRef = new WeakReference<>(null);

    @Override
    public void load() {
        super.load();
        activePluginRef = new WeakReference<>(this);
        cleanupIfAlreadyUpdated(getContext());
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        activePluginRef = new WeakReference<>(this);
        Context ctx = getContext();
        if (ctx == null) return;

        cleanupIfAlreadyUpdated(ctx);

        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        boolean awaiting = sp.getBoolean(KEY_AWAITING_PERM, false);
        if (!awaiting) return;

        // Always consume one-shot resume flag immediately so we NEVER loop back to Settings!
        sp.edit().putBoolean(KEY_AWAITING_PERM, false).apply();

        long ts = sp.getLong(KEY_PENDING_TS, 0L);
        if (System.currentTimeMillis() - ts > 10 * 60 * 1000L) {
            return;
        }

        String pendingPath = sp.getString(KEY_PENDING_PATH, "");
        if (pendingPath == null || pendingPath.isEmpty()) return;
        File apkFile = new File(pendingPath);
        if (!apkFile.exists() || apkFile.length() < 10000) return;

        if (hasInstallPermission(ctx)) {
            emitInstallStatus("resumed", "Permission enabled — launching installer...");
            installApkFile(ctx, apkFile);
        } else {
            emitInstallStatus("permission_denied", "Install permission not enabled yet.");
        }
    }

    private static long getInstalledVersionCode(Context ctx) {
        try {
            PackageInfo pi = ctx.getPackageManager().getPackageInfo(ctx.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return pi.getLongVersionCode();
            }
            return pi.versionCode;
        } catch (Exception e) {
            return 0L;
        }
    }

    private static boolean hasInstallPermission(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return true;
        try {
            return ctx.getPackageManager().canRequestPackageInstalls();
        } catch (Exception e) {
            return false;
        }
    }

    private static boolean isValidZipApk(File file) {
        if (file == null || !file.exists() || file.length() < 10000) return false;
        try (FileInputStream fis = new FileInputStream(file)) {
            byte[] hdr = new byte[4];
            return fis.read(hdr) == 4 && hdr[0] == 0x50 && hdr[1] == 0x4B && hdr[2] == 0x03 && hdr[3] == 0x04;
        } catch (Exception e) {
            return false;
        }
    }

    private static void cleanupIfAlreadyUpdated(Context ctx) {
        if (ctx == null) return;
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long baseVc = sp.getLong(KEY_PENDING_BASE_VC, 0L);
        long curVc = getInstalledVersionCode(ctx);
        long ts = sp.getLong(KEY_PENDING_TS, 0L);
        boolean expired = ts > 0L && (System.currentTimeMillis() - ts > 24 * 60 * 60 * 1000L);
        if ((baseVc > 0L && curVc > baseVc) || expired) {
            clearPendingState(ctx, true);
        }
    }

    public static void clearPendingState(Context ctx, boolean deleteCacheFiles) {
        if (ctx == null) return;
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit()
            .remove(KEY_PENDING_PATH)
            .remove(KEY_PENDING_NAME)
            .remove(KEY_PENDING_SAVED)
            .remove(KEY_PENDING_BASE_VC)
            .remove(KEY_AWAITING_PERM)
            .remove(KEY_PROMPTED_FILE)
            .remove(KEY_PENDING_TS)
            .apply();
        if (deleteCacheFiles) {
            try {
                File updatesDir = new File(ctx.getCacheDir(), "updates");
                File[] files = updatesDir.listFiles();
                if (files != null) {
                    for (File f : files) {
                        if (f.isFile() && f.getName().toLowerCase().endsWith(".apk")) {
                            f.delete();
                        }
                    }
                }
            } catch (Exception ignored) {}
        }
    }

    public static void emitInstallStatus(String status, String message) {
        BuddUpdaterPlugin inst = activePluginRef.get();
        if (inst == null) return;
        JSObject payload = new JSObject();
        payload.put("status", status);
        payload.put("message", message != null ? message : "");
        inst.notifyListeners("installStatus", payload);
    }

    public static void launchConfirmIntent(Context ctx, Intent confirmIntent) {
        BuddUpdaterPlugin inst = activePluginRef.get();
        Activity act = inst != null ? inst.getActivity() : null;
        if (act != null && !act.isFinishing()) {
            act.runOnUiThread(() -> {
                try {
                    act.startActivity(confirmIntent);
                } catch (Exception e) {
                    try {
                        confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        ctx.startActivity(confirmIntent);
                    } catch (Exception ignored) {}
                }
            });
        } else {
            try {
                confirmIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(confirmIntent);
            } catch (Exception ignored) {}
        }
    }

    public static void launchViewInstaller(Context ctx, File apkFile) {
        Uri apkUri = FileProvider.getUriForFile(
            ctx,
            ctx.getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

        BuddUpdaterPlugin inst = activePluginRef.get();
        Activity act = inst != null ? inst.getActivity() : null;
        if (act != null && !act.isFinishing()) {
            act.runOnUiThread(() -> {
                try {
                    act.startActivity(installIntent);
                } catch (Exception e) {
                    installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    ctx.startActivity(installIntent);
                }
            });
        } else {
            installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(installIntent);
        }
    }

    private void openPermissionSettings(Context ctx) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        Intent permIntent = new Intent(
            Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
            Uri.parse("package:" + ctx.getPackageName())
        );
        Activity act = getActivity();
        if (act != null && !act.isFinishing()) {
            act.runOnUiThread(() -> {
                try {
                    act.startActivity(permIntent);
                } catch (Exception e) {
                    try {
                        permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        ctx.startActivity(permIntent);
                    } catch (Exception ignored) {}
                }
            });
        } else {
            try {
                permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(permIntent);
            } catch (Exception ignored) {}
        }
    }

    private void installApkFile(Context ctx, File apkFile) {
        // Primary: Android PackageInstaller Session API (API 29+)
        // Registers BuddG as its own installer with USER_ACTION_NOT_REQUIRED (API 31+)
        // and update ownership (API 34+), preventing repeated unknown-source prompts.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            PackageInstaller.Session session = null;
            try {
                PackageInstaller installer = ctx.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams params =
                    new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(ctx.getPackageName());
                params.setSize(apkFile.length());
                params.setInstallReason(PackageManager.INSTALL_REASON_USER);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                }
                if (Build.VERSION.SDK_INT >= 34) {
                    try {
                        Method m = params.getClass().getMethod("setRequestUpdateOwnership", boolean.class);
                        m.invoke(params, true);
                    } catch (Exception ignored) {}
                }

                int sessionId = installer.createSession(params);
                session = installer.openSession(sessionId);

                try (InputStream in = new FileInputStream(apkFile);
                     OutputStream out = session.openWrite("buddg_update", 0, apkFile.length())) {
                    byte[] buf = new byte[32768];
                    int n;
                    while ((n = in.read(buf)) != -1) {
                        out.write(buf, 0, n);
                    }
                    session.fsync(out);
                }

                Intent callbackIntent = new Intent(ctx, BuddInstallReceiver.class);
                callbackIntent.putExtra(BuddInstallReceiver.EXTRA_APK_PATH, apkFile.getAbsolutePath());
                int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    piFlags |= PendingIntent.FLAG_MUTABLE;
                }
                PendingIntent pi = PendingIntent.getBroadcast(ctx, sessionId, callbackIntent, piFlags);
                session.commit(pi.getIntentSender());
                session.close();
                session = null;
                return;
            } catch (Exception e) {
                try { if (session != null) session.abandon(); } catch (Exception ignored) {}
            }
        }

        // Fallback: FileProvider ACTION_VIEW on UI thread
        launchViewInstaller(ctx, apkFile);
    }

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        Context ctx = getContext();
        cleanupIfAlreadyUpdated(ctx);
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String pendingPath = sp.getString(KEY_PENDING_PATH, "");
        String pendingName = sp.getString(KEY_PENDING_NAME, "");
        String pendingSaved = sp.getString(KEY_PENDING_SAVED, "");
        boolean hasCached = pendingPath != null && !pendingPath.isEmpty() && isValidZipApk(new File(pendingPath));

        JSObject ret = new JSObject();
        ret.put("granted", hasInstallPermission(ctx));
        ret.put("sdkInt", Build.VERSION.SDK_INT);
        ret.put("hasPendingApk", hasCached);
        ret.put("pendingFileName", hasCached ? pendingName : "");
        ret.put("pendingSavedPath", hasCached ? pendingSaved : "");
        call.resolve(ret);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        Context ctx = getContext();
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit()
            .putBoolean(KEY_AWAITING_PERM, true)
            .putLong(KEY_PENDING_TS, System.currentTimeMillis())
            .apply();
        openPermissionSettings(ctx);
        JSObject ret = new JSObject();
        ret.put("opened", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void installCachedApk(PluginCall call) {
        final Context ctx = getContext();
        final boolean skipPermGate = call.getBoolean("skipPermGate", true);
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String pendingPath = sp.getString(KEY_PENDING_PATH, "");
        String pendingSaved = sp.getString(KEY_PENDING_SAVED, "");

        if (pendingPath == null || pendingPath.isEmpty()) {
            call.reject("No downloaded update APK found in cache.");
            return;
        }
        final File apkFile = new File(pendingPath);
        if (!isValidZipApk(apkFile)) {
            call.reject("Cached update APK is missing or incomplete.");
            return;
        }

        if (!skipPermGate && !hasInstallPermission(ctx)) {
            sp.edit()
                .putBoolean(KEY_AWAITING_PERM, true)
                .putLong(KEY_PENDING_TS, System.currentTimeMillis())
                .apply();
            openPermissionSettings(ctx);
            JSObject ret = new JSObject();
            ret.put("needsPermission", true);
            ret.put("downloaded", true);
            ret.put("savedPath", pendingSaved);
            ret.put("cachePath", apkFile.getAbsolutePath());
            call.resolve(ret);
            return;
        }

        new Thread(() -> {
            try {
                installApkFile(ctx, apkFile);
                JSObject ret = new JSObject();
                ret.put("launched", true);
                ret.put("savedPath", pendingSaved);
                ret.put("cachePath", apkFile.getAbsolutePath());
                call.resolve(ret);
            } catch (Exception e) {
                call.reject(e.getMessage() != null ? e.getMessage() : "Could not launch installer.");
            }
        }).start();
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        final String initialUrl = call.getString("url", "");
        final String rawName = call.getString("fileName", "buddg-update.apk");
        final String token = call.getString("token", "");
        final boolean skipPermGate = call.getBoolean("skipPermGate", false);
        final boolean forceRedownload = call.getBoolean("forceRedownload", false);

        if (initialUrl == null || initialUrl.trim().isEmpty()) {
            call.reject("Missing APK download URL.");
            return;
        }

        final Context ctx = getContext();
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
                File updatesDir = new File(ctx.getCacheDir(), "updates");
                if (!updatesDir.exists()) {
                    updatesDir.mkdirs();
                }
                File apkFile = new File(updatesDir, finalFileName);
                String savedPath = "cache/updates/" + finalFileName;
                SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);

                // Reuse already-downloaded APK for this exact release if valid
                boolean reusedCache = !forceRedownload && isValidZipApk(apkFile);
                if (reusedCache) {
                    String prevSaved = sp.getString(KEY_PENDING_SAVED, "");
                    if (prevSaved != null && !prevSaved.isEmpty()) savedPath = prevSaved;
                    JSObject doneProg = new JSObject();
                    doneProg.put("percent", 100);
                    notifyListeners("progress", doneProg);
                } else {
                    String currentUrl = initialUrl;
                    String originHost = new URL(initialUrl).getHost();
                    int redirects = 0;

                    while (true) {
                        URL url = new URL(currentUrl);
                        conn = (HttpURLConnection) url.openConnection();
                        conn.setInstanceFollowRedirects(false);
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setRequestProperty("User-Agent", "BuddG-Updater/2.4");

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

                    if (!isValidZipApk(apkFile)) {
                        apkFile.delete();
                        throw new Exception("Downloaded file is not a valid APK package.");
                    }

                    JSObject doneProg = new JSObject();
                    doneProg.put("percent", 100);
                    notifyListeners("progress", doneProg);

                    // Save backup copy in public Downloads/BuddG/ (replacing same-named file to prevent duplicates)
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                            ContentResolver resolver = ctx.getContentResolver();
                            try {
                                resolver.delete(
                                    MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                                    MediaStore.Downloads.DISPLAY_NAME + "=? AND " + MediaStore.Downloads.RELATIVE_PATH + " LIKE ?",
                                    new String[]{ finalFileName, "%BuddG%" }
                                );
                            } catch (Exception ignored) {}
                            ContentValues cv = new ContentValues();
                            cv.put(MediaStore.Downloads.DISPLAY_NAME, finalFileName);
                            cv.put(MediaStore.Downloads.MIME_TYPE, "application/vnd.android.package-archive");
                            cv.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/BuddG");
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
                }

                // Persist pending APK info so returning from Settings auto-resumes without re-downloading
                sp.edit()
                    .putString(KEY_PENDING_PATH, apkFile.getAbsolutePath())
                    .putString(KEY_PENDING_NAME, finalFileName)
                    .putString(KEY_PENDING_SAVED, savedPath)
                    .putLong(KEY_PENDING_BASE_VC, getInstalledVersionCode(ctx))
                    .putLong(KEY_PENDING_TS, System.currentTimeMillis())
                    .apply();

                boolean canInstall = hasInstallPermission(ctx);
                String alreadyPromptedFor = sp.getString(KEY_PROMPTED_FILE, "");
                boolean promptedBefore = finalFileName.equals(alreadyPromptedFor);

                // Prompt Settings AT MOST ONCE per APK if unknown-sources permission isn't granted yet.
                // If user already visited Settings once (or skipPermGate is set), proceed directly to
                // the installer so OEM quirks never cause an infinite permission loop!
                if (!canInstall && !skipPermGate && !promptedBefore) {
                    sp.edit()
                        .putBoolean(KEY_AWAITING_PERM, true)
                        .putString(KEY_PROMPTED_FILE, finalFileName)
                        .apply();
                    openPermissionSettings(ctx);

                    JSObject ret = new JSObject();
                    ret.put("needsPermission", true);
                    ret.put("downloaded", true);
                    ret.put("bytes", apkFile.length());
                    ret.put("savedPath", savedPath);
                    ret.put("cachePath", apkFile.getAbsolutePath());
                    call.resolve(ret);
                    return;
                }

                installApkFile(ctx, apkFile);

                JSObject res = new JSObject();
                res.put("launched", true);
                res.put("downloaded", true);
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
  console.log('[OK] Wrote BuddUpdaterPlugin.java (PackageInstaller Session API + one-shot permission auto-resume).');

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
