# CineFind App - APK Generation Guide

## Quick Start APK Build

### Method 1: Using Expo EAS Build (Recommended - No Local Setup Needed)

This is the easiest and most reliable method for generating a production APK.

```bash
# 1. Install Expo CLI globally
npm install -g eas-cli

# 2. Login to your Expo account
eas login

# 3. Build APK for Android
eas build -p android --profile preview

# 4. Wait for build to complete (usually 5-10 minutes)
# You'll receive a download link for the APK
```

### Method 2: Using npm Script

The project includes a build script in package.json:

```bash
# Install dependencies first
npm install

# Run the build command
npm run build

# This will trigger EAS build with default settings
```

### Method 3: Local Android Build (Requires Android Studio)

If you have Android SDK and build tools installed:

```bash
# Install dependencies
npm install

# Run android build locally
npm run android

# This creates the APK in android/app/build/outputs/apk/
```

---

## Build Configuration Details

### Production Settings (from eas.json)
```json
{
  "production": {
    "env": {
      "NODE_OPTIONS": "--max_old_space_size=4096"
    },
    "android": {
      "buildType": "app-bundle",
      "image": "latest"
    }
  }
}
```

### App Information (from app.json)
- **Name:** CineFind
- **Version:** 1.0.0
- **Package:** com.ahmad221456.boltexponativewind
- **Bundle ID (iOS):** com.ahmad221456.boltexponativewind
- **App ID (Android):** com.ahmad221456.boltexponativewind

---

## What's Included in the Build

✅ **Features:**
- Home screen with trending, upcoming, top-rated movies
- Movie details with cast, crew, similar movies, and videos
- Actor details with filmography and photo gallery
- Search functionality with genre filtering
- Favorites management with persistent storage
- Watchlist management with date tracking
- Dark theme with Material Design
- Smooth animations and transitions
- TMDB API integration

✅ **Optimizations:**
- Code minification
- Asset compression
- Image optimization
- Bundle size optimization

---

## Build Requirements

### For EAS Build (Easiest)
- Expo account (free)
- Expo CLI installed
- Internet connection

### For Local Build
- Node.js 18+
- Android SDK API Level 34+
- Java JDK 11+
- Gradle 8.1+
- At least 4GB RAM
- ~5GB disk space

---

## After APK is Generated

### 1. **Download the APK**
- EAS will provide a download link
- APK will be named something like: `CineFind-1.0.0.apk`

### 2. **Test on Device/Emulator**
```bash
# Install on connected Android device
adb install -r path/to/apk/CineFind-1.0.0.apk

# Or drag and drop APK to emulator
```

### 3. **Release to Play Store**
- Login to Google Play Console
- Create new app or update existing
- Upload signed APK
- Fill in description, screenshots, pricing
- Submit for review

### 4. **Share with Users**
- Direct APK distribution
- App store listing
- Web download link
- QR code distribution

---

## Troubleshooting Build Issues

### Issue: Build Fails with Memory Error
**Solution:**
```bash
# Increase Node memory allocation
NODE_OPTIONS=--max_old_space_size=4096 npm run build
```

### Issue: API Key Invalid
**Solution:**
The API key is already configured in `api/tmdb.ts`. If it fails:
1. Go to https://www.themoviedb.org/settings/api
2. Verify API key is active
3. Replace in `api/tmdb.ts` line 22 if needed

### Issue: Build Takes Too Long
**Solution:**
- Use EAS build instead of local build (faster)
- Check internet connection
- Clear cache: `npm cache clean --force`

### Issue: Emulator Shows Blank Screen
**Solution:**
- Clear app data: `adb shell pm clear com.ahmad221456.boltexponativewind`
- Reload: `adb shell am start -n com.ahmad221456.boltexponativewind/.MainActivity`

---

## Production Release Checklist

Before distributing to users:

- [ ] Test all features on physical device
- [ ] Test with slow network (2G/3G)
- [ ] Verify movie search works
- [ ] Check favorites/watchlist persistence
- [ ] Test offline behavior
- [ ] Verify all animations are smooth
- [ ] Check app size is reasonable
- [ ] Update version number if needed
- [ ] Create release notes
- [ ] Get beta testers feedback

---

## Performance Tips

### For Faster Builds:
1. Use EAS build (cloud-based, parallelized)
2. Disable ProGuard for debug builds
3. Clear cache: `expo prebuild --clean`

### For Smaller APK:
1. Enable WebP image format
2. Use code splitting
3. Remove unused dependencies
4. Optimize images

---

## Security Notes

1. **API Key:** Currently hardcoded (TMDB API allows this for client-side usage)
2. **App Signing:** Configure proper signing keys for Play Store release
3. **Permissions:** Review Android manifest permissions
4. **Data:** All data stored locally with AsyncStorage (no cloud sync)

---

## Support & Resources

- **TMDB API Docs:** https://www.themoviedb.org/settings/api
- **Expo Docs:** https://docs.expo.dev
- **React Native:** https://reactnative.dev
- **EAS Build:** https://docs.expo.dev/eas-build/

---

## Next Steps

1. Run build command (Method 1 recommended)
2. Download the generated APK
3. Test on device
4. Release to Play Store or distribute directly
5. Monitor user feedback

**Estimated Build Time:** 5-10 minutes with EAS Build

---

**Good luck with your release! 🚀**
