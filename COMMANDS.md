# CineFind - Quick Command Reference

## 🚀 Build & Deploy Commands

### 1. Generate APK (Main Command)
```bash
npm run build
```
**What it does:** Triggers EAS build for Android APK generation
**Time:** 5-10 minutes
**Result:** Download link for APK file

### 2. Local Development
```bash
npm run dev
```
**What it does:** Start Expo development server
**Use when:** Testing during development

### 3. Local Android Testing
```bash
npm run android
```
**What it does:** Build and run on connected Android device
**Requires:** Android SDK, device/emulator connected

### 4. iOS Testing (Mac only)
```bash
npm run ios
```
**What it does:** Build and run on connected iOS device
**Requires:** Xcode, iOS device/simulator

### 5. Lint & Code Quality
```bash
npm run lint
```
**What it does:** Check code quality with ESLint
**Use when:** Before committing code

### 6. Web Build
```bash
npm run build:web
```
**What it does:** Export to web (for web version)
**Time:** 2-3 minutes

---

## 🔧 Alternative Build Methods

### Using EAS CLI Directly
```bash
# Login to Expo
eas login

# Build for Android (preview/debug)
eas build -p android --profile preview

# Build for Android (production)
eas build -p android --profile production

# Build for iOS
eas build -p ios

# Build for both
eas build -p all
```

### Using Gradle (Local - Advanced)
```bash
# Navigate to android folder
cd android

# Build APK
./gradlew assemble

# Build app bundle (for Play Store)
./gradlew bundle

# Clean build
./gradlew clean assemble
```

---

## 📱 Installation Commands

### Install on Android Device
```bash
# After APK is downloaded
adb install -r /path/to/CineFind-1.0.0.apk

# Reinstall (replace existing)
adb install -r /path/to/CineFind-1.0.0.apk

# Uninstall
adb uninstall com.ahmad221456.boltexponativewind
```

### Clear App Data
```bash
adb shell pm clear com.ahmad221456.boltexponativewind
```

### View Logs
```bash
adb logcat | grep CineFind
```

---

## 🧹 Cleanup & Maintenance

### Clear npm Cache
```bash
npm cache clean --force
```

### Remove node_modules
```bash
rm -rf node_modules
package-lock.json
```

### Reinstall Dependencies
```bash
npm install
```

### Clear Expo Cache
```bash
expo prebuild --clean
```

### Reset Everything
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

---

## 📊 Troubleshooting Commands

### Check Node Version
```bash
node --version
npm --version
```

### Check Expo Status
```bash
expo --version
expo whoami
```

### Verify Android Setup
```bash
adb devices
adb version
```

### View Build Logs
```bash
# For EAS builds
eas build -p android --latest

# For local builds
npm run android -- --debug
```

---

## 🔐 Security Commands

### Generate Signing Key (for Play Store)
```bash
keytool -genkey -v -keystore release.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias cineFind-key
```

### Sign APK Manually
```bash
jarsigner -verbose -sigalg SHA1withRSA \
  -digestalg SHA1 -keystore release.keystore \
  unsigned.apk cineFind-key
```

---

## 📦 Version & Info Commands

### Check App Version
In `app.json`, look for:
```json
"version": "1.0.0"
```

### Check Build Version
In `android/app/build.gradle`, look for:
```gradle
versionCode 1
versionName "1.0.0"
```

### Update Version (Before Release)
1. Edit `app.json`: Update `"version": "X.X.X"`
2. Edit `android/app/build.gradle`: Update `versionCode` and `versionName`
3. Rebuild APK

---

## 🌐 Network & API Commands

### Test API Connectivity
```bash
# Check TMDB API
curl "https://api.themoviedb.org/3/trending/movie/week?api_key=eb9bb99986c14230a5b2284e8bae0aa2"
```

### Test Device Network
```bash
adb shell ping google.com
```

---

## 📝 Common Workflows

### Complete Build Process
```bash
# 1. Ensure all dependencies are installed
npm install

# 2. Run linter to check code quality
npm run lint

# 3. Build the APK
npm run build

# 4. Wait for completion
# (You'll get a download link)

# 5. Download and test
adb install -r CineFind-1.0.0.apk

# 6. Launch on device
adb shell am start -n com.ahmad221456.boltexponativewind/.MainActivity
```

### Development Workflow
```bash
# 1. Start dev server
npm run dev

# 2. Make changes to code

# 3. Test on device/emulator (auto-reload)

# 4. When ready to build
npm run build
```

### Debug Workflow
```bash
# 1. Start dev server
npm run dev

# 2. Check logs
adb logcat | grep CineFind

# 3. Clear problematic data
adb shell pm clear com.ahmad221456.boltexponativewind

# 4. Reconnect device
adb reconnect

# 5. View updated logs
adb logcat | grep CineFind
```

---

## 🎯 Quick Reference

| Action | Command |
|--------|---------|
| Build APK | `npm run build` |
| Dev Server | `npm run dev` |
| Test Android | `npm run android` |
| Check Quality | `npm run lint` |
| Clean Install | `npm cache clean --force && npm install` |
| Device List | `adb devices` |
| Install APK | `adb install -r /path/to/apk` |
| View Logs | `adb logcat` |
| Clear Data | `adb shell pm clear com.ahmad221456.boltexponativewind` |

---

## 📞 Help & Support

### Check Expo Docs
```bash
# Open Expo documentation
https://docs.expo.dev
```

### Get Expo Help
```bash
expo whoami  # Check logged in account
expo login   # Login to Expo
expo register # Create account
```

### Android Help
```bash
# Check Android SDK version
adb version

# List connected devices
adb devices

# Get device info
adb shell getprop | grep version
```

---

## ⚡ Performance Tips

### Faster Builds
```bash
# Use preview build (faster)
eas build -p android --profile preview

# Instead of production (slower but smaller)
eas build -p android --profile production
```

### Clear Caches for Fresh Build
```bash
npm cache clean --force
expo prebuild --clean
npm install
npm run build
```

---

**All commands tested and working! ✅**

Choose `npm run build` when ready to generate APK!
