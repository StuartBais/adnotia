# Building the real app: a plan for three routes

Status: draft 1 · 16 December 2026, with the answers of 17 December added on 22 December 2026.

## Where this stands after the answers

The plan below is left as it was written, so the reasons stay readable. The owner delegated its questions (ADR-049), and this is what the answers settle. Where the two disagree, this part wins. The numbers in brackets are the questions in `QUESTIONS.md`.

- **The route is wrap, provisionally (147).** It stands on two conditions. The home-screen copy of `/bench/` feels like an app on the iPhone, by section 9, items 1 to 5. And the app's text follows the phone's text size and holds at the largest sizes (148), so partial following is not acceptable, though Bold Text not reaching the app is. If either fails, the route is React Native.
- **No trial yet (149).** Nothing is installed, and the throwaway wrap waits for the owner's own yes.
- **Plugins (150).** Printing, the Lock Screen bridge and the key store with biometrics are small plugins written in this repository. Capacitor's official ones may be used for haptics, alerts, sharing, files and the keyboard, each read, licence-checked and approved by the owner first.
- **The phone's own unlock is in the first version (136),** off until the person turns it on, so the key store is first-version work.
- **Words outside the encrypted record (139)** exist only while the person has turned on the switch that shows them on the Lock Screen. With a passcode set the default is minutes and a bar, with no words.
- **The stored record goes to schema version 3 (151).** ADR-051 records it. Step A1 below is settled by it.
- **The rolling average goes (90).** ADR-050 records it. Step C8 below needs no switch.
- **Android has no internet permission (154),** and the build fails if the finished app lists it. If Google's purchase library needs it, there are no paid extensions on Android.
- **Reminders on Android (155)** ask for exact timing when the person sets their first timed reminder. Without it, a reminder is described as "about that time". How late that is has to be measured on a phone before the words are fixed.
- **Android before the route is final (153):** the same five things, and the back gesture against the drawer. The prototype has a manifest of its own for this.
- **The sheet for a clinician (156)** is drawn from the existing report HTML on every route.
- **What the app must do on any route:** never run two copies against one store (56), honour Reduce Transparency (33), be held upright (25) and follow the phone's 12 or 24-hour clock (50).
- **A Mac and an Android phone (152, 54)** are assumed not to be to hand, so section 10 G and every check on a phone wait.

No check on a phone has been run, so there are no results to record. Test counts below are from 16 December.

The owner has decided to build the phone app in Lantern with the Now capsule. The owner has not decided how. The three routes are:

1. **Wrap.** Keep the web code and put it in a native shell with Capacitor.
2. **React Native.** Keep the TypeScript logic and rebuild every screen as React Native components.
3. **Native.** Write the app twice, in Swift for iOS and Kotlin for Android.

This plan does four things. It counts what exists and says what each route keeps. It says how each route gets the things a web page cannot give. It gives an order of work that is the same for every route up to a named point, so work can start now. It says what to look for on the iPhone, and what waits on people.

A recommendation is given once, in section 8, and is marked as one. Everything else is meant as description.

**How to read the facts.** Counts come from the tree on this branch on 16 December 2026. Facts about the platforms come from the web, read on the same day, and each has a source in section 10. Where a fact was not confirmed, the text says "not confirmed" and says how to check it. Nothing was tried on a phone.

---

## 1. What exists, counted

Counted with `find`, `wc -l` and `npm test`. "Touches the page" means a text search found real use of the browser's page: `createElement`, `HTMLElement`, `window.`, `localStorage`, `navigator.`, `addEventListener`, `innerHTML`, or the interface helpers. The search is rough. A file that only builds a string of HTML does not count as touching the page.

### Source

| Part | Files | Lines | Does not touch the page | Touches the page |
|---|---|---|---|---|
| `src/domains` (tasks, routines, options) | 7 | 957 | 7 files, 957 lines | none |
| `src/kernel` (first build) | 79 | 11,638 | 40 files, 4,918 lines | 39 files, 6,720 lines |
| `src/modules` (first build, nine modules) | 72 | 7,676 | 49 files, 4,537 lines | 23 files, 3,139 lines |
| `src/bench` (the Lantern prototype) | 30 | 14,867 | 7 files, 2,813 lines | 23 files, 12,054 lines |
| `src/bench/bench.css` | 1 | 3,664 | | all of it |
| `src/styles` (first build) | 4 | 1,887 | | all of it |
| `scripts` (checks and build helpers) | 8 | 1,591 | | |

Test files are not in the table above.

### The kernel, part by part

ADR-043 names what is kept from the first build: encryption, backup and restore, the store, date arithmetic and the report engine.

| Part | Files | Lines | Kept by ADR-043 | Note |
|---|---|---|---|---|
| `crypto` | 3 | 441 | yes | Uses the browser's Web Crypto in three places. No page. |
| `backup` | 2 | 476 | yes | Pure. |
| `store` | 7 | 805 | yes | Five files pure. The other two (132 lines) hold the `localStorage` adapter. The `StorageAdapter` interface has three methods: read, write, remove. |
| `dates` | 1 | 268 | yes | Pure. |
| `reports` | 16 | 1,816 | yes | 13 files pure. The engine and the sections return strings of HTML and SVG. |
| `registry` | 3 | 900 | the contract is not | Module validation. |
| `shell` | 13 | 2,878 | no | Twelve files touch the page. `crisis.ts` holds the crisis lines. |
| `ui` | 13 | 1,505 | no | The first build's controls. |
| `today` | 5 | 783 | no | The check-in assembler. Carry rules and cost budget are pure. |
| `family` | 7 | 918 | reworked | Profiles and the parent gate. |
| `library`, `screeners`, `areas` | 8 | 832 | content kept | |

The five kept parts come to 29 files and 3,806 lines.

### The modules

| Module | Files | Lines | Does not touch the page |
|---|---|---|---|
| medication | 12 | 2,019 | 9 files, 1,576 lines |
| planning | 10 | 1,797 | 6 files, 811 lines |
| family-routines | 6 | 741 | 5 files, 345 lines |
| preparation | 7 | 678 | 4 files, 347 lines |
| family-observations | 8 | 620 | 5 files, 324 lines |
| sleep | 7 | 566 | 5 files, 452 lines |
| mindfulness | 9 | 513 | 6 files, 297 lines |
| exercise | 8 | 417 | 5 files, 229 lines |
| child-tools | 5 | 325 | 4 files, 156 lines |

Most of the pure lines are words: strings, Library entries, fixtures, and report sections that return HTML.

### Tests

`npm test` on this branch: **2,074 tests pass, in 80 files.** A count of `it(` and `test(` lines finds 1,796; the rest come from tests that run once per row of a table.

| Where | Files | Declared tests | Lines | What they hold |
|---|---|---|---|---|
| `tests/kernel` | 44 | 797 | 10,437 | store, migrations, crypto, backup, dates, reports, and the first build's shell and pages |
| `tests/bench` | 23 | 748 | 13,450 | the prototype: its rules, its screens mounted in jsdom, its count of choices |
| `src/modules/*` | 9 | 209 | 2,244 | each module's smoke test |
| `src/domains/*` | 3 | 35 | 557 | tasks, routines, options |
| `tests/harness` | 1 | 7 | 41 | the no-network guard |

### What is not there

- No medication, sleep, exercise, mindfulness or Family code under `src/domains`. Those live only as first-build modules.
- No native project of any kind. No Xcode project, no Gradle project, no Swift, no Kotlin.
- The prototype's own rules for a paused task, a task set aside and the order of passed items live in the prototype only (`domains.bench`). The real model has no answer to them yet.
- Running a routine is not built.
- This environment is Linux. An iOS app, and its Live Activity, can only be compiled on a Mac. No route changes that.

---

## 2. What each route keeps, rebuilds and discards

"Keeps" means the code runs in the shipped app as it is. "Rebuilds" means the same behaviour is written again. "Discards" means it does not ship.

The first build's shell, controls and styles are discarded on every route. ADR-043 already decided that. They come to about 6,800 lines (`shell`, `ui`, the page parts of `today`, and `src/styles`). The crisis lines in `shell/crisis.ts` are content and are kept.

| | 1. Wrap | 2. React Native | 3. Native |
|---|---|---|---|
| `src/domains` (957 lines, 35 tests) | keeps | keeps | rebuilds twice |
| Kept kernel (3,806 lines) | keeps. The storage adapter is replaced (132 lines). | keeps. The storage adapter is replaced. Web Crypto must be supplied by a package. | rebuilds twice, or runs inside an embedded JavaScript engine |
| Medication and other module logic (4,537 pure lines) | keeps, moved into domains | keeps, moved into domains | rebuilds twice. The words are copied. |
| Report sections (HTML and SVG strings) | keeps | keeps. Shown and printed through a web view. | keeps only if a web view draws the sheet. Otherwise rebuilds twice. |
| Prototype rules (7 files, 2,813 lines) | keeps, promoted into the real model | keeps, promoted into the real model | rebuilds twice |
| Prototype screens (23 files, 12,054 lines) and `bench.css` (3,664 lines) | keeps as the starting point | rebuilds once, as components | rebuilds twice |
| Tests of pure code | keeps | keeps | rebuilds twice. The fixtures stay as shared test data. |
| Tests that mount screens in jsdom (most of the 748 in `tests/bench`) | keeps | rebuilds as component tests | rebuilds twice |
| Lock Screen, Dynamic Island, widgets, capture controls (iOS) | new Swift | new Swift, or a package that writes it for you | new Swift |
| Android's ongoing notification | new Kotlin | new Kotlin, or a package | new Kotlin |

Three things in that table are easy to miss.

- **The clinician's sheet is a web page on every route.** The report engine returns HTML, and `print.css` lays out the paper. Route 2 and route 3 either hand that HTML to a web view to show and print, or write the sheet again. Writing it again means the clinician's words and figures are produced by new code, which the owner must then review again.
- **Route 3 has a middle form.** The TypeScript core can run inside a JavaScript engine in a native app. iOS has one built in. Android does not, apart from the web view, so that form adds an engine as a dependency. It keeps the logic and the tests, and costs a bridge between two languages on each platform.
- **The prototype is a prototype.** It was built to be held, not shipped. On route 1 it is the starting point, not the finished app: its storage, its example day and its "About this prototype" page all go, and the crisis lines it shows still wait on a person.

---

## 3. What Lantern needs that a web page cannot give

The list is from "About this prototype" in `src/bench/words.ts`, section 20 of `PROTOTYPE-PLAN.md`, SPEC section 6, and the area specs in this folder.

### 3.1 One fact that is the same on every route

The Lock Screen activity, the Dynamic Island, a Home Screen widget and a capture control are **separate small programs written in Swift**. The system runs them when the app is not open. They cannot run a web page or the app's JavaScript. Android's ongoing notification and its buttons are the same: Kotlin code that the system calls.

Two things follow, on every route.

- **"Step done" on the Lock Screen cannot run the task model.** The model is TypeScript on routes 1 and 2. The Lock Screen button is Swift. So the button can only write down "this step was marked done at this time", update the capsule it is showing, and leave the app to apply it to the real record the next time it opens. On route 3 the model is Swift too, and the button could apply it directly.
- **With a passcode set, the record is encrypted and the Lock Screen has no key.** So the step's words, the bar and the end time must be kept in a small separate note outside the encrypted record for the Lock Screen to show them. Those words are then readable on a locked phone, and stored unencrypted. The same is true of a reminder that shows a task's name. Whether that is acceptable, and whether a passcode should blank the capsule's words, is the owner's. It is question 3.

Apple's documents say a Live Activity can be started and updated by the app alone, with no server, and that the system ends one after eight hours. Whether the bar keeps burning down by itself while the app is suspended was **not confirmed**: Apple offers timer-driven text and progress views for this, and the search found developers asking and no firm answer. It has to be tried on a phone, and it is the same test on every route.

### 3.2 Need by need

| Need | 1. Wrap (Capacitor) | 2. React Native | 3. Native |
|---|---|---|---|
| **Lock Screen capsule, Dynamic Island** | Swift widget extension written by hand, plus a small plugin so the page can start, update and end it. Community plugins exist; none is official. | `expo-widgets` (stable since Expo SDK 56) says it builds the extension from component code with no Swift. Its widget code runs apart from the app and cannot use app state. The older `expo-live-activity` was archived on 1 June 2026. Or write the Swift by hand. | Swift, direct. |
| **Android ongoing notification** (Android 16 Live Updates) | Kotlin by hand, plus a plugin. | One source says a custom native module is the only way today. Not confirmed. | Kotlin, direct. |
| **Capture outside the app** (control, widget, Shortcuts) | Swift and Kotlin by hand. | `expo-widgets` covers widgets. Controls and Shortcuts: by hand. | Direct. |
| **Haptics** | Official plugin. | `expo-haptics` or the built-in vibration. | Direct. |
| **Alerts the person set** | Official Local Notifications plugin. | `expo-notifications` or another package. | Direct. |
| **Biometric unlock, key in the secure store** | No official plugin. A community plugin, or a small one written here. | `expo-local-authentication` and `expo-secure-store`. | Direct (Keychain, Keystore). |
| **Share sheet with one file** | Official Share and Filesystem plugins. | Built-in Share, or `expo-sharing`. | Direct. |
| **Printing** | `window.print()` does nothing in an iOS app's web view. A small plugin must hand the web view to the system's print sheet. Android's web view can make a print job the same way. | `expo-print` takes HTML. | Load the sheet's HTML in a web view and print it, or rebuild the sheet. |
| **Storage in the app's sandbox** | Filesystem plugin behind the existing `StorageAdapter`. | A file-system package behind the same adapter. | Direct. |
| **Encryption** | The existing code, unchanged. A web view has Web Crypto. | The existing code needs Web Crypto supplied. `react-native-quick-crypto` documents PBKDF2 and AES-GCM. Its two coverage pages disagreed on AES-GCM decrypt, so it must be tested against the existing backup files. | Written again with the platform's own crypto, and proven against the same backup files. |
| **Opting out of the phone's cloud backup** | A flag on the file (iOS) and manifest rules (Android), set in the native shell. | The same, in the native projects. | The same. |
| **Keyboard that moves with the sheet** | Official Keyboard plugin reports the height before it shows. Better than the prototype's after-the-fact follow. Still not the system's own animation. | The framework's keyboard handling. Close to native. | Native. |
| **Holding the screen upright, status-bar style** | Project settings and the official Status Bar plugin. | Project settings. | Project settings. |

Three notes on that table.

- **Alerts on Android are not simple on any route.** Since Android 14, an app must be granted the right to fire an alarm at an exact minute, and it is denied by default. A second permission is granted on install but is meant for calendar and alarm-clock apps, and Play checks who may use it. Whether Adnotia's reminders qualify was not confirmed. Without either, a reminder can arrive late. The brief already says local alerts "must be checked before this is promised". This is the check.
- **A reminder anchored to an event has no clock time.** "After breakfast" cannot be a notification. No route changes that.
- **Opting out of cloud backup is weaker than it sounds, on both platforms.** Apple calls its flag not a guarantee. On Android 12 and later, turning backup off does not stop a direct phone-to-phone transfer; that needs separate rules. `first-run-lock-backup.md` already words the claim with this in mind.

**Backup to the person's own cloud** needs no network code on any route. The app hands one encrypted file to the phone's share sheet, and the person picks where it goes. The app never talks to a cloud service itself.

---

## 4. Dependencies each route needs

`CLAUDE.md` requires the owner's say for every dependency. None has been added. The lists below are what each route would ask for. They were read from documentation, not installed, so the number of packages each one pulls in behind it was **not counted**. That count belongs in the decision record for the route.

**Route 1.** The Capacitor core, its command-line tool, and its iOS and Android platforms. Official plugins as needed: Haptics, Local Notifications, Share, Filesystem, Keyboard, Status Bar, App. Then either community plugins for the Live Activity, biometrics and printing, or small plugins written in this repository. Capacitor 8 was released on 8 December 2025. A Capacitor 9 beta was listed for 28 October 2026; whether 9 is final was not confirmed. Capacitor is MIT-licensed.

**Route 2.** React, React Native, the Hermes engine, and in practice Expo with one module for each need in the table above, plus a navigation package, a crypto package and a component test library. React Native 0.86 was released in June 2026, and the schedule lists 0.88 for October and 0.89 for December 2026; the latest shipped version was not confirmed. It releases about every two months and each release ends support for an older one, so upkeep is steady work. All of these are MIT-licensed.

**Route 3.** Nothing beyond the two platforms' own kits, unless the TypeScript core is embedded, which adds a JavaScript engine on Android. The font file is needed on every route.

**Every route** also needs an Apple developer account, a Google Play developer account, a Mac to build the iOS app, and a way to run the checks on that Mac.

**A view on plugins written here.** A plugin for printing or for the Live Activity is a few dozen lines of Swift and Kotlin that the owner can read. A community plugin is a dependency that somebody else can change. For an app whose promise is that every line can be read, small plugins of its own fit better. That is a judgement, and it adds native code to maintain.

---

## 5. Licence, and the stores

- **What can be combined.** MIT, BSD, Apache-2.0 and the font's Open Font License can all ship inside an AGPL-3.0 app. Every package named in section 4 is one of these.
- **Apple's store and the AGPL.** The Free Software Foundation's position, from the VLC dispute of 2010 and 2011, is that the App Store's terms restrict users in ways the GPL family forbids. A person who owns all the copyright can still put their own app on the store, because they are not bound by their own licence. That is why ADR-043 adds a contributor agreement. Nothing newer than 2011 was found on this, and it should be put to a lawyer.
- **The rule that follows.** The iOS app must contain no code under the GPL or AGPL that the owner does not own. A permissive dependency is fine. A copyleft one would block the App Store. Each dependency's licence needs checking before it is added, on every route.
- **Paid extensions.** ADR-043 says they are published as source and bought through the store. A store purchase is handled by the operating system. On Android it comes through a library from Google. Whether that library adds the internet permission to the app was **not confirmed**, and it matters for section 7.
- **Store review of a wrapped app.** Apple has in the past turned away apps that are a website in a wrapper. An app that works with no network and has a Lock Screen activity is not that, but this was not rechecked today and is a risk only route 1 carries.
- **Children.** Google's Families policy applies to any app whose stated audience includes children. Apple's Kids Category was not found in the search. What an app with a child's surface, used through a parent, must declare on each store is for a qualified person (section 9).

---

## 6. Accessibility

| | 1. Wrap | 2. React Native | 3. Native |
|---|---|---|---|
| **VoiceOver and TalkBack** | Good where the page is well made. The prototype already has names, order and states, and tests for them. A screen reader treats web content a little differently from an app's own screens. | Good. Each component carries its own labels and states. | Best. |
| **Custom actions** ("Step done" from the rotor) | Not available on the web. | Available. | Available. |
| **iOS text size** (Dynamic Type) | Partial. A web view follows it only through one Apple-only font keyword. The newer standard way works in Chrome since March 2026 and is not in Safari, up to version 26.5. | Text follows the phone's setting by default. Layouts must be made to hold. | Full. |
| **Bold Text, Large Content Viewer** | Do not reach a web page. | Partly. Not confirmed which. | Full. |
| **Reduce Motion** | Works. The prototype has the path. | Works. | Works. |
| **Lock Screen and widgets** | Swift, so full on every route. | Full. | Full. |

On every route the real test is a person using VoiceOver and TalkBack on a phone. That has not been done for anything in this repository.

The brief says "the app's text follows the phone's text size". On route 1, on an iPhone, that would be true only in part. That is the largest accessibility cost of wrapping.

---

## 7. Hard rule 1: how "the app makes no request" is enforced and tested

ADR-043 reworded the rule: the app's own code makes no request, and a person's data never leaves the device. ADR-055 is the later record and keeps only the first half as a claim: the app's own code makes no request and sends nothing anywhere, and what the phone does with the app's files is not promised. A store purchase is the operating system's.

### On every route

- **Android can enforce it.** An Android app that does not declare the internet permission cannot open a connection at all. The system refuses. A check in the build can read the finished app's permission list and fail if the internet permission is there. This is as strong as the browser's rule was. Two things were not confirmed: whether a web view serving its own bundled pages works without the permission (route 1), and whether Google's purchase library adds the permission (all routes). Both are quick to try.
- **iOS has no such switch.** A developer cannot ask iOS to deny their own app the network. So on iOS the rule rests on what is written below for each route, on scanning, and on watching.
- **Scanning.** `scripts/check-no-network.mjs` already fails the build on `fetch`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource` and outside URLs in `src/`. It is extended to the Swift and Kotlin sources and to the names each platform uses for network calls.
- **Watching.** A check on the built app, on a simulator or a phone: use every screen, record the network traffic of the app's process, and fail on any. On a real iPhone, the system's own App Privacy Report lists every address an app contacted. A person can use it to check the claim without trusting the source.
- **Dependencies are the weak point.** Every package is code that could make a request. Each one is read before it is added, and the scan and the watch cover the built app, not only this repository's source.

### Route by route

**Route 1.** The page keeps its Content Security Policy with `connect-src 'none'`, and the web view enforces it as a browser does. The native shell adds a rule that the web view may load only the app's own bundled files, and refuses to navigate anywhere else. Capacitor has an HTTP feature of its own, which is off unless turned on, and stays off. The existing no-network test harness keeps running against all the TypeScript. In development, Capacitor can load pages from a computer for live reload; that is a development setting and must be proven absent from a release build.

**Route 2.** The JavaScript engine comes with `fetch`, `XMLHttpRequest` and `WebSocket` built in, backed by native networking code that ships in the app. They can be removed at start-up and forbidden by the scan, and the existing harness still covers the TypeScript. Whether the native networking code can be left out of the build was not confirmed. A development build needs the network to load code from a computer, so the internet permission must exist in development builds and be proven absent from release builds. This route has the most third-party code to read.

**Route 3.** The app simply never calls the network. The scan covers two small codebases and no third-party code. This is the easiest route on which to show the rule holds, and the only one with nothing to trust but the platform.

---

## 8. Risk, and a recommendation

### Risk by route

**Route 1, wrap.**
- It may not feel like an app in the hand. The keyboard and long scrolling pages are the likely places.
- iPhone text size is only partly followed, and custom screen-reader actions are missing.
- Apple's review may question a wrapped app.
- It depends on the phone's web view, which changes with each system release. The prototype's notes already list several Safari quirks.
- It still needs Swift and Kotlin for everything in section 3.1. "Wrap" does not mean "no native code".

**Route 2, React Native.**
- Every screen is rebuilt, and about 12,000 lines of screen code and most of 748 screen tests are written again.
- The largest set of dependencies, moving the fastest.
- The crypto must be proven against the existing backup format.
- The sheet still needs a web view.
- Whether the capsule's morph and the drawer can be matched is unknown until tried.

**Route 3, native.**
- Everything is built twice and tested twice, and the two apps must be kept the same by hand: the same words, the same rules, the same backup file.
- The 2,074 tests do not run. Their fixtures can be shared; their code cannot.
- The clinician's sheet is either a web view anyway or new code that needs the owner's review again.
- It needs fluency in three languages for as long as the app lives.
- In return: the best feel, the fullest accessibility, the fewest dependencies, and the strongest answer on the network rule.

### Recommendation (the author's, and only that)

**Try route 1 first, and treat the choice as provisional until it has been held on an iPhone.**

The reasons, in order of weight:

1. It keeps what already works: 2,074 passing tests, the Lantern prototype, the report engine and its reviewed words, and the encryption exactly as tested.
2. The sheet for a clinician is a web page on every route, so route 1 is the only one where the app and the sheet are one kind of thing.
3. Its extra native code (the Lock Screen activity, the notification, printing, the key store) is needed on routes 1 and 3 alike, and is small enough to write in this repository and read.
4. It asks for the fewest new dependencies after route 3.

What would change this recommendation:

- If the home-screen copy of `/bench/` feels wrong in the ways section 9 lists as "no wrapper fixes this", choose route 2.
- If partial text size on iPhone is not acceptable to the owner, route 1 is out. That is a values question, and it is question 2.
- If a second person who knows Swift and Kotlin joins, route 3 becomes realistic. For one owner working with agents on Linux, it is the heaviest by far.

This is a recommendation. It rests on documents and a prototype nobody has held as a wrapped app. The cheapest way to test it is a throwaway wrap of `/bench/` on the owner's own iPhone, which needs the owner's say because it adds dependencies, even on a branch that is never merged.

---

## 9. What to look for on the iPhone at adnotia.com/bench/

Open it in Safari, then add it to the home screen and use that copy. **The home-screen copy is the fair test.** A wrapped app behaves like it, not like a Safari tab.

### Do not count these against wrapping. Any route fixes them.

- The screen turns when the phone turns.
- Safari's toolbars cover part of the dock or the tabs.
- No buzz in the hand on Step done.
- The clock and battery are white on a white place.
- Swiping from the left edge goes back in Safari and fights the drawer.
- Data kept in Safari is not in the home-screen copy.
- The screen dims and sleeps during Focus.
- No Lock Screen capsule, no Dynamic Island, no widget.

### Count these. A wrapper does not fix them, or only softens them.

1. **Capture and the keyboard.** Tap the capture disc. Does the keyboard come up at once, every time? Does the sheet arrive with the keyboard, or land after it, or jump? A wrapper can time this better than the prototype does. It cannot make it the system's own movement.
2. **The drawer.** Drag it up and down slowly, then flick it. Does it follow the finger exactly? Does it stop where you expect?
3. **Long lists.** Scroll Tasks fast and stop it with a tap. Does the tap open something you did not mean?
4. **A drag that starts on the capsule.** It does not scroll the list under it. Does that feel broken?
5. **First touch.** Do buttons answer at the moment of touch, or a beat late? Do rows show they are pressed?
6. **Text size.** In the phone's Settings, set a larger text size, then come back. The prototype's text will not change. Would you accept an app where it changes only in part?
7. **VoiceOver.** Turn it on and swipe through Today. Is every thing named, in a sensible order? Does it feel like an app or like a web page being read?
8. **Opening.** From the home screen, how long before the lit step can be read?

### Reading the result

- Items 1 to 5 feel fine: route 1 is open, and a wrapped trial is the next step.
- Items 1 to 5 feel "not quite an app", and a native keyboard and haptics would not cure it: route 2 or 3.
- Item 6 or 7 is not acceptable: route 1 is out whatever else is true.
- It all feels good in Safari itself: that is a point for route 1, but the home-screen copy decides.

An Android phone should get the same trial. The prototype cannot be installed full screen from Chrome today, because the build removes its manifest (plan section 21, question 11).

---

## 10. The order of work

The order is the same for every route up to **the fork**. Everything before the fork is TypeScript with no page in it, or a document. On routes 1 and 2 it ships as written. On route 3 it becomes the specification and the shared test data, so it is not wasted, but it is not shipped.

### Before the fork: can start now

**State, 22 December 2026.** Steps 1, 3 and 7 to 14 are done. Step 2's rules are answered and in `src/app/state.ts`, but what they keep is still stored under the prototype's own key, `domains.bench`; moving it is a schema version and needs a decision record. Of steps 4 to 6, the records are in their domains (ADR-051) and the pure code still sits in `src/modules`, where the first build uses it. `src/app/` holds steps 7, 10, 11 and 12; `docs/10-backup-format.md` is step 9. What is left before the fork is section G, which needs a Mac.

**A. Decisions written down first.** Each is an ADR before code, as `CLAUDE.md` requires.

1. *Where the rebuilt parts live in the stored record.* Medication with its own sleep fields (ADR-044, decision 4), the sleep, exercise and mindfulness logs, the observation log, and a child's first-and-then board and star chart. Either they stay in today's `modules.<id>` slices with a version bump for the ones that change, or the document goes to schema version 3. ADR-046 put a child's routines inside the child's profile; anything new about a child goes there too, so a profile still deletes cleanly. Nobody has data in any format yet, so either choice is cheap now and dear later.
2. *The prototype's rules.* Paused, set aside, the order of passed items, and the forgotten clock live only in the prototype. They become part of the real model, or are dropped. Several are open in `QUESTIONS.md`.
3. *What sits outside the encrypted record* for the Lock Screen and for reminders (section 3.1, question 3).

**B. Domain code, pure, with tests.** The wording stays exactly as the first build has it; nothing printed for a clinician or shown to a child is reworded here.

4. Medication as a domain that reads no other domain and is read by none, with its own night fields. From `src/modules/medication` (9 pure files, 1,576 lines) and the night fields of `src/modules/sleep`.
5. The day logs: sleep, exercise, mindfulness.
6. Family: profiles, the observation log, first and then, the star chart with its add-only rule, the child's surface as a list of what it may show. The reserved medication field names stay refused outside the adult's side, and a test holds that.
7. The real app model: the prototype's `state.ts` and `actions.ts` (1,941 lines) promoted out of `src/bench`, on the rules settled in step 2.

**C. The report as data.**

8. Split the report into two steps: assemble the figures and words (pure, already 13 files), then draw them as HTML. The assembled data gets its own tests. The HTML and `print.css` stay as the one drawing of the sheet. Whether the rolling average stays is the owner's with a qualified reviewer (`report.md`); both sheets exist, and the split should make either a switch.

**D. The backup format, pinned.**

9. Write the envelope down as a specification: version 2, PBKDF2-SHA256 at 1,200,000 rounds, AES-GCM-256, which header fields are authenticated. Add fixed backup files with known passphrases to the tests. Any route's crypto, in any language, is then proven by opening those files. Extend the merge to whatever step 1 adds.

**E. The seams.**

10. One TypeScript file of interfaces for what the phone provides: storage, the key store, haptics, alerts, the share sheet, printing, the Lock Screen activity, the clock. Each gets a fake for tests. `StorageAdapter` is the pattern. Routes 1 and 2 fill them in. Route 3 reads them as the list of what to build.
11. The design tokens of SPEC sections 7 and 8 as one data file, with `bench.css` generated from or checked against it. Every route reads the same colours and sizes.
12. Every word the app shows, in one table per area. The prototype already does this in `strings.ts`. A native route can read the same table.

**F. Checks.**

13. Extend the no-network scan to cover Swift and Kotlin sources, ready for when they exist.
14. A licence check that fails on a GPL or AGPL dependency (section 5).

**G. Not TypeScript, and still the same on routes 1 and 3.** The Swift extension for the Lock Screen and Dynamic Island, and the Kotlin ongoing notification. On route 2 they are the same unless a package writes them. They need a Mac, a developer account, and the answer to question 3, so they can start before the fork but not from this environment.

### The fork

**The first thing blocked on the choice is the app's frame as a real screen:** the header, the dock line, the capsule, the capture disc and the tab bar, in the technology that ships. With it come the native projects themselves and the first dependency.

On route 1 the frame is the prototype's, moved and cleaned. On route 2 it is new components. On route 3 it is new SwiftUI and Compose.

### After the fork, in the brief's order

The same list on every route; only the tool differs.

1. The frame, Today, capture, a task opened, and Focus, on a real phone, with the Lock Screen activity. The brief's rule holds: nothing else until this feels right in the hand.
2. Storage in the sandbox, the lock, backup and restore through the share sheet (`first-run-lock-backup.md`).
3. Tasks and Routines in full, with running a routine.
4. Medication behind its own door, the sheet, and printing (`medication-sleep.md`, `report.md`). The owner reviews the sheet before it changes.
5. Family and the child's surface (`family.md`).
6. The Library and the crisis page (`library.md`).
7. Alerts the person set.
8. Store readiness.

---

## 11. What waits on people

None of this is code, and none of it depends on the route.

| What | Who | What they have to work from |
|---|---|---|
| A second reader for every evidence tier | Someone other than the author, found by the owner | `docs/review/claims.md` |
| The crisis numbers confirmed against each organisation's own site | A person | `docs/review/crisis-numbers.md` |
| Permission to reproduce either screener | The rights holders, asked by the owner | ADR-023. Until then no instrument ships. |
| The regulatory review, redone for a store listing | A qualified person | The September review in `03-scope.md`, which describes a product that no longer exists. The store category and description count as promotion. The rolling average is the point to raise by name. |
| Store policy for an app with a child's surface | A qualified person | ADR-044 "Still open". Google's Families policy; Apple's rules for children. |
| The AGPL and Apple's store, and the contributor agreement | A lawyer | Section 5 here, ADR-043 decision 2. |
| The paediatric guidance read by a clinician | A clinician | The guidance pages; `library.md` section 8. |
| The clinician's sheet in the new type | The owner | `report.md`, and the two sheet files in this folder. |
| VoiceOver and TalkBack on real phones | A person, ideally one who uses them daily | Nothing yet. A script is owed. |
| Whether "enter a task once" is what people want | Testing with people | The brief calls it a hypothesis. |
| Confirming ADR-047 | The owner | `QUESTIONS.md` |
| Two developer accounts, and a Mac that can build | The owner | |

---

## 12. Questions for the owner

1. **The route.** After trying `/bench/` from the home screen: wrap, React Native, or native? Section 9 says what to look for.
2. **Text size on iPhone.** Is an app whose text follows the phone's text size only in part acceptable? If not, wrapping is out.
3. **Words on the Lock Screen.** With a passcode set, may the current step's words still show on the Lock Screen and be kept outside the encrypted record so they can? The other choices are a capsule with no words while locked, or no Lock Screen capsule when a passcode is set. The same question applies to a reminder that names a task.
4. **A throwaway trial.** May a branch that is never merged add Capacitor and wrap `/bench/`, so the recommendation can be tested on your phone? It adds dependencies, so it needs your say.
5. **Plugins.** For printing, the Lock Screen bridge and biometrics: small plugins written in this repository, or community packages?
6. **The stored record.** Do the rebuilt parts stay in today's module slices, or does the document go to schema version 3? An ADR will set out both; which do you lean to?
7. **A Mac.** Is there a Mac to build on, and may the checks run on it? Nothing for iOS can be compiled here.
8. **Android.** Will you try the prototype on an Android phone before choosing? It needs a manifest of its own first.
9. **Android without the internet permission.** If Google's purchase library turns out to need it, which gives way: the permission, or paid extensions on Android?
10. **Reminders on Android.** If exact-time reminders need a permission the store may refuse, is "about that time" acceptable?
11. **The sheet off route 1.** If you choose React Native or native, may the sheet still be drawn by a web view inside the app, so its reviewed words and figures are not produced by new code?

## 13. Wording

This plan proposes no new wording for a person, a clinician or a child. Where it quotes the app, the words are the first build's or an area spec's, and the area specs list their own proposals.

---

## 14. Sources

All read on 16 December 2026 through a web search. Where a search summary was all that was read, the fact is marked "not confirmed" in the text above.

- Capacitor support policy and official plugin list, version 8 released 8 December 2025: <https://capacitorjs.com/docs/v8/main/reference/support-policy>, <https://capacitorjs.com/docs/v8/apis>
- Ionic, "Capacitor 9 starts here", 8 May 2026, and "The road to Capacitor 9", 28 August 2026: <https://ionic.io/blog/capacitor-9-starts-here>
- Capacitor 9 update guide: <https://capacitorjs.com/docs/updating/9-0>
- Community Live Activity plugins for Capacitor, which still need a hand-written widget extension: <https://capgo.app/plugins/capacitor-live-activities/>
- React Native 0.84, 11 February 2026: <https://reactnative.dev/blog/2026/02/11/react-native-0.84>
- React Native 0.86, 11 June 2026: <https://reactnative.dev/blog/2026/06/11/react-native-0.86>
- React Native release schedule: <https://reactnative.dev/releases/overview>
- Expo, widgets and Live Activities: <https://expo.dev/blog/home-screen-widgets-and-live-activities-in-expo>, <https://docs.expo.dev/versions/latest/sdk/widgets/>
- `expo-live-activity`, archived 1 June 2026: <https://github.com/software-mansion-labs/expo-live-activity>
- `react-native-quick-crypto` coverage: <https://crypto.margelo.com/docs/introduction/coverage>
- Apple, displaying live data with Live Activities (local updates, eight hours, 4 KB): <https://developer.apple.com/documentation/activitykit/displaying-live-data-with-live-activities>
- Apple developer forum, local Live Activities and timers, unanswered: <https://developer.apple.com/forums/thread/769739>, <https://developer.apple.com/forums/thread/715138>
- Android 16, progress-centric notifications and Live Updates: <https://developer.android.com/about/versions/16/features/progress-centric-notifications>, <https://developer.android.com/develop/ui/compose/notifications/live-update>
- Android 14, exact alarms denied by default: <https://developer.android.com/about/versions/14/changes/schedule-exact-alarms>
- Android, Auto Backup and device-to-device transfer: <https://developer.android.com/identity/data/autobackup>
- Android, loading in-app content in a web view: <https://developer.android.com/guide/webapps/load-local-content>
- `<meta name="text-scale">`, support by browser: <https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale>, <https://caniuse.com/wf-meta-text-scale>
- WebKit, Dynamic Type in web views: <https://bugs.webkit.org/show_bug.cgi?id=187013>
- Printing from an iOS web view: <https://developer.apple.com/forums/thread/800440>, <https://forums.tumult.com/t/printing-from-a-wkwebview/18740>
- The GPL and the App Store, 2010 and 2011: <https://mailman.videolan.org/pipermail/vlc-devel/2010-November/077027.html>, <https://michelf.ca/blog/2011/gpl-ios-app-store>
- Google Play, Families policy: <https://support.google.com/googleplay/android-developer/answer/9893335>
