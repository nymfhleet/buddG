import fs from 'fs';
import path from 'path';

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf-8'));

// 1. Patch build.gradle versionCode / versionName + optional release signing
const gradlePath = path.resolve('android/app/build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradle = fs.readFileSync(gradlePath, 'utf-8');
  const versionCode = Number(pkg.versionCode || 1);
  const versionName = String(pkg.version || '1.0.0');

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
    gradle = gradle.replace(
      /release\s*\{/,
      `release {\n            signingConfig signingConfigs.release`
    );
  }

  fs.writeFileSync(gradlePath, gradle, 'utf-8');
  console.log(`[OK] Patched build.gradle -> versionName="${versionName}", versionCode=${versionCode}`);
} else {
  console.log('[INFO] android/app/build.gradle not found yet; skipping Gradle patch.');
}

// 2. Patch AndroidManifest.xml with legacy storage permissions for Android 9-10 (ignored on Android 11+ Scoped Storage)
const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf-8');
  let changed = false;

  if (!manifest.includes('android:requestLegacyExternalStorage=')) {
    manifest = manifest.replace('<application', '<application\n        android:requestLegacyExternalStorage="true"');
    changed = true;
  }

  const perms = [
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
    console.log('[OK] Patched AndroidManifest.xml with storage permissions (Android <= 10 compatibility).');
  } else {
    console.log('[OK] AndroidManifest.xml already configured.');
  }
} else {
  console.log('[INFO] AndroidManifest.xml not found yet; skipping manifest patch.');
}
