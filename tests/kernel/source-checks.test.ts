import { describe, expect, it } from 'vitest';

// The two source checks `npm run check` runs that have nothing to catch yet:
// native code, and a dependency that ships. A check that has never failed is
// only a hope, so they are made to fail here.

type Rule = [RegExp, string];
const from = async <T>(file: string) =>
  (await import(/* @vite-ignore */ new URL(`../../scripts/${file}`, import.meta.url).href)) as T;

const { nativeRules, violations } = await from<{
  nativeRules: (name: string) => Rule[] | undefined;
  violations: (source: string, rules: Rule[]) => { line: number; what: string }[];
}>('network-rules.mjs');
const { allowed, problems } = await from<{
  allowed: (expression: string, licences: Set<string>) => boolean;
  problems: (lock: unknown) => { name: string; licence: string; ships: boolean }[];
}>('check-licences.mjs');

const caught = (name: string, source: string) => violations(source, nativeRules(name)!).length > 0;

describe('the no-network scan of native code', () => {
  it.each([
    ['A.swift', 'let task = URLSession.shared.dataTask(with: url)'],
    ['A.swift', 'import Network'],
    ['A.swift', 'let d = try Data(contentsOf: URL(string: "https://example.com")!)'],
    ['A.swift', 'try Activity.request(attributes: a, content: c, pushType: .token)'],
    ['A.swift', 'UIApplication.shared.registerForRemoteNotifications()'],
    ['App.entitlements', '<key>aps-environment</key>'],
    ['App.entitlements', '<key>com.apple.developer.icloud-services</key>'],
    ['AndroidManifest.xml', '<uses-permission android:name="android.permission.INTERNET" />'],
    ['AndroidManifest.xml', '<application android:allowBackup="true">'],
    ['A.kt', 'val c = url.openConnection() as HttpsURLConnection'],
    ['A.kt', 'import java.net.URL'],
    ['build.gradle.kts', 'implementation("com.squareup.okhttp3:okhttp:4.12.0")'],
    ['build.gradle', "implementation 'com.google.firebase:firebase-messaging'"],
  ])('%s: %s', (name, source) => {
    expect(caught(name, source)).toBe(true);
  });

  it.each([
    ['A.swift', 'try Activity.request(attributes: a, content: c, pushType: nil)'],
    ['A.swift', 'let text = try String(contentsOf: fileURL, encoding: .utf8)'],
    ['A.swift', 'UIPrintInteractionController.shared.present(animated: true)'],
    [
      'AndroidManifest.xml',
      '<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
    ],
    [
      'AndroidManifest.xml',
      '<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />',
    ],
    ['AndroidManifest.xml', '<application android:allowBackup="false">'],
    ['A.kt', 'val notification = NotificationCompat.Builder(context, CHANNEL).build()'],
  ])('leaves alone %s: %s', (name, source) => {
    expect(caught(name, source)).toBe(false);
  });
});

describe('the licence check', () => {
  const lock = (license: string | undefined, dev: boolean) => ({
    packages: { '': {}, 'node_modules/thing': { ...(license ? { license } : {}), dev } },
  });

  it('refuses the GPL and AGPL anywhere', () => {
    for (const licence of [
      'GPL-3.0-only',
      'AGPL-3.0-or-later',
      'GPL-2.0',
      'MIT AND GPL-3.0-only',
    ]) {
      expect(problems(lock(licence, true)), licence).toHaveLength(1);
      expect(problems(lock(licence, false)), licence).toHaveLength(1);
    }
  });

  it('holds what ships to more than what builds it', () => {
    expect(problems(lock('LGPL-3.0-or-later', true))).toEqual([]);
    expect(problems(lock('LGPL-3.0-or-later', false))).toEqual([
      { name: 'thing', licence: 'LGPL-3.0-or-later', ships: true },
    ]);
    expect(problems(lock('MIT', false))).toEqual([]);
  });

  it('refuses a package that does not say', () => {
    expect(problems(lock(undefined, true))).toHaveLength(1);
  });

  it('reads a choice as a choice and a pair as both', () => {
    const mit = new Set(['MIT']);
    expect(allowed('MIT OR GPL-3.0-only', mit)).toBe(true);
    expect(allowed('(MIT OR GPL-3.0-only) AND GPL-3.0-only', mit)).toBe(false);
    expect(allowed('MIT AND MIT OR X', mit)).toBe(true);
    expect(allowed('X AND MIT OR MIT', mit)).toBe(true);
  });
});
