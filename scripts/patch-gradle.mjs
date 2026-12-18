import fs from 'fs';
import path from 'path';

const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf-8'));
const gradlePath = path.resolve('android/app/build.gradle');
if (!fs.existsSync(gradlePath)) {
  console.log('[INFO] android/app/build.gradle not found yet; skipping patch.');
  process.exit(0);
}

let gradle = fs.readFileSync(gradlePath, 'utf-8');
const versionCode = Number(pkg.versionCode || 1);
const versionName = String(pkg.version || '1.0.0');

gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

// Wire optional release signing if pesopulse-release.jks + keystore.properties exist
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
