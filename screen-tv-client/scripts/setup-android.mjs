// Re-applies our Android customizations after `npx cap add android` regenerates the folder:
//  - Android TV manifest (leanback launcher, banner, optional touchscreen) + banner, icons, splash, app name
//  - MainActivity that serves downloaded videos with proper HTTP range support
//  - compileSdk/targetSdk 35 and a newer Android Gradle Plugin (required by @capgo/capacitor-updater)
// Usage: npm run android:setup
import { readFileSync, writeFileSync, copyFileSync, cpSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const android = join(root, 'android')
if (!existsSync(android)) {
  console.error('No android/ folder. Run: npx cap add android')
  process.exit(1)
}

// Manifest + banner
copyFileSync(join(root, 'android-config/AndroidManifest.xml'), join(android, 'app/src/main/AndroidManifest.xml'))
// Every resource under android-config/res (TV banner, launcher icons in all densities)
cpSync(join(root, 'android-config/res'), join(android, 'app/src/main/res'), { recursive: true })

// App name shown in the launcher
copyFileSync(join(root, 'android-config/values/strings.xml'), join(android, 'app/src/main/res/values/strings.xml'))

// MainActivity with HTTP range support for the downloaded videos (large files froze otherwise)
copyFileSync(join(root, 'android-config/MainActivity.java'), join(android, 'app/src/main/java/com/screenmanager/tvclient/MainActivity.java'))

// SDK 35 + AGP 8.7 + Gradle 8.9
const patch = (file, edits) => {
  let s = readFileSync(file, 'utf8')
  for (const [re, to] of edits) s = s.replace(re, to)
  writeFileSync(file, s)
}
patch(join(android, 'variables.gradle'), [
  [/minSdkVersion = \d+/, 'minSdkVersion = 23'], // play-services (via the updater) needs Android 6+
  // Google Play requires targetSdk 36 (Android 16) for new apps and updates since Aug 31, 2026.
  [/compileSdkVersion = \d+/, 'compileSdkVersion = 36'],
  [/targetSdkVersion = \d+/, 'targetSdkVersion = 36'],
])
// API 36 needs AGP 8.10+ (and Gradle 8.11.1+).
patch(join(android, 'build.gradle'), [[/com\.android\.tools\.build:gradle:[\d.]+/, 'com.android.tools.build:gradle:8.10.1']])
patch(join(android, 'gradle/wrapper/gradle-wrapper.properties'), [[/gradle-[\d.]+-all\.zip/, 'gradle-8.11.1-all.zip']])

// Signing, build types and ABIs. Idempotent: the block between the markers is rewritten on
// every run, so running this script twice never duplicates anything.
//  - release (npm run apk): sideloaded APK for TVs installed by hand, signed with the debug
//    keystore so it keeps installing over the builds already on those TVs.
//  - play (npm run aab): Google Play bundle, signed with the upload key described in
//    ../keystore.properties (created with npm run play:keystore, never committed).
{
  const file = join(android, 'app/build.gradle')
  let g = readFileSync(file, 'utf8')
  // One ABI filter line (older runs of this script appended one per run).
  g = g.replace(/^\s*\/\/ TVs and phones are ARM.*\n/gm, '').replace(/^\s*ndk \{ abiFilters[^\n]*\n/gm, '')
  g = g.replace(/(    defaultConfig \{\n)/, `$1        // TVs and phones are ARM; x86 builds are only for emulators and double the size.\n        ndk { abiFilters 'arm64-v8a', 'armeabi-v7a' }\n`)
  const block = `    // 2bscreen:signing-begin
    signingConfigs {
        release {
            storeFile file(System.getProperty("user.home") + "/.android/debug.keystore")
            storePassword "android"
            keyAlias "androiddebugkey"
            keyPassword "android"
        }
        if (playKeystoreFile.exists()) {
            upload {
                storeFile file(playKeystore['storeFile'])
                storePassword playKeystore['storePassword']
                keyAlias playKeystore['keyAlias']
                keyPassword playKeystore['keyPassword']
            }
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        play {
            initWith release
            signingConfig playKeystoreFile.exists() ? signingConfigs.upload : null
            matchingFallbacks = ['release']
        }
    }
    // 2bscreen:signing-end
`
  if (g.includes('// 2bscreen:signing-begin')) {
    g = g.replace(/    \/\/ 2bscreen:signing-begin[\s\S]*?    \/\/ 2bscreen:signing-end\n/, block)
  } else {
    const start = g.search(/\n    (signingConfigs|buildTypes) \{/)
    const end = g.indexOf('\n}\n', start)
    g = g.slice(0, start + 1) + block + g.slice(end + 1)
  }
  // Play's automatic protection needs minSdk 24+, so npm run aab builds with -PplayMinSdk=24.
  // Sideloaded APKs (npm run apk) keep minSdk 23 for older TVs.
  g = g.replace(/^(\s*)minSdkVersion rootProject\.ext\.minSdkVersion\s*$/m,
    "$1minSdkVersion(project.hasProperty('playMinSdk') ? project.property('playMinSdk').toInteger() : rootProject.ext.minSdkVersion)")
  const header = `// 2bscreen:keystore
def playKeystore = new Properties()
def playKeystoreFile = rootProject.file('../keystore.properties')
if (playKeystoreFile.exists()) playKeystoreFile.withInputStream { playKeystore.load(it) }
`
  if (!g.includes('// 2bscreen:keystore')) g = g.replace("apply plugin: 'com.android.application'\n", `apply plugin: 'com.android.application'\n\n${header}`)
  writeFileSync(file, g)
}

console.log('Android project configured: TV manifest, banner, icons, splash, name, MainActivity (range), minSdk 23 (Play 24), SDK 36, AGP 8.10.1, Gradle 8.11.1, release + play signing')
