# The Android trial

This branch is never merged. It exists to answer one question from
`design/lantern/app/BUILD-PLAN.md` (answers 147, 149 and 153): does the
prototype, wrapped with Capacitor, feel like an app on a phone.

It adds Capacitor (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`,
9.2.0) and `android/`, and changes nothing in `src/`.

## What the app may do

It asks Android for no internet permission, so Android refuses it every
connection, whatever its code tries. Capacitor's own library contains networking
code, which is why the permission is what counts. `npm run check` does not read
that library. The phone's cloud backup is off for it. Its data is not encrypted
by the app: the prototype has no passcode.

## Building it

Needs Node 24, a JDK, and the Android SDK (platform 37).

    npm install
    npm run build
    node scripts/trial-www.mjs
    npx cap sync android
    cd android && ./gradlew assembleDebug

The app is `android/app/build/outputs/apk/debug/app-debug.apk`. It is a debug
build, for trying and not for a store. The welcome page, the first build and the
service worker are left out of it, so the link to the first version in About goes
nowhere here.
