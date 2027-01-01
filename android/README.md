# Android app

A Trusted Web Activity: it opens `https://drjuliusjimenez.com/app` full screen in the phone's own browser, so website changes reach it without a new release.

Build it with JDK 17 or later, Gradle 8.13 or later 8.x, and the Android SDK (`ANDROID_HOME`):

```sh
export APP_KEYSTORE=/path/to/key.jks APP_KEYSTORE_PASSWORD=...   # alias: app
gradle :app:assembleRelease   # APK, to install directly
gradle :app:bundleRelease     # AAB, for Google Play
```

- Never commit the key or its password. Without the same key, phones refuse an update.
- The key's SHA-256 fingerprint must be in `public/.well-known/assetlinks.json` and live, or the browser's address bar shows. It now has the trial key only. Google Play signs with a key of its own: add that fingerprint (Play Console, App signing), then remove the trial one.
- Raise `versionCode` and `versionName` in `app/build.gradle` for every release.
