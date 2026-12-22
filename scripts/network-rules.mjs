// What Adnotia's source may not contain, by language. Read by check-no-network.mjs
// and tested on its own in tests/kernel/source-checks.test.ts.

export const FORBIDDEN_WEB = [
  [/\bfetch\s*\(/, 'fetch()'],
  [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
  [/\bsendBeacon\b/, 'navigator.sendBeacon'],
  [/\bWebSocket\b/, 'WebSocket'],
  [/\bEventSource\b/, 'EventSource'],
  [/\bimportScripts\s*\(/, 'importScripts()'],
  /*
   * A resource the document *loads*. Deliberately not every `href`: an <a> to
   * the source repository fetches nothing until a person chooses to leave, and
   * the About page has carried such links since it was written. What must never
   * appear is a stylesheet, script, font, image or preload from somewhere else.
   */
  [/\bsrc\s*=\s*["'](?:https?:)?\/\//i, 'an external URL loaded by the page'],
  [
    /<link\b(?![^>]*\brel\s*=\s*["'](?:noreferrer|noopener)?["'])[^>]*\bhref\s*=\s*["'](?:https?:)?\/\//i,
    'an external stylesheet, font or preload',
  ],
  [/url\(\s*["']?(?:https?:)?\/\//i, 'an external URL in CSS'],
  [/@import\s+(?:url\()?["']?(?:https?:)?\/\//i, 'an external CSS import'],
];

/** Swift, Objective-C and the iOS project's own settings. */
export const FORBIDDEN_IOS = [
  [/\bURLSession\b|\bNSURLSession\b/, 'URLSession'],
  [/\bURLRequest\b|\bNSURLRequest\b|\bNSURLConnection\b/, 'a URL request'],
  [/\bimport\s+Network\b|\bNWConnection\b|\bNWListener\b/, 'the Network framework'],
  [/\bCFSocket\w*|\bCFStream\w*|\bCFNetwork\b|\bCFHTTP\w*/, 'CFNetwork'],
  [/\bimport\s+(?:MultipeerConnectivity|CloudKit|WebRTC|GameKit)\b/, 'a framework that sends data'],
  [/\bNSUbiquitousKeyValueStore\b|\burl\(forUbiquityContainerIdentifier/, 'iCloud storage'],
  [/\bregisterForRemoteNotifications\b|\baps-environment\b/, 'push notifications'],
  [/\bpushType\s*:\s*\.(?:token|channel)\b/, 'a Live Activity updated from a server'],
  [
    /\b(?:Data|String|NSData|NSString|XMLParser)\s*\(\s*contentsOf\s*:\s*URL\s*\(\s*string/,
    'a remote URL read as data',
  ],
  [/\bAsyncImage\s*\(/, 'AsyncImage, which loads from a URL'],
  [/com\.apple\.developer\.(?:icloud|networking)[\w.-]*/, 'an iCloud or networking entitlement'],
];

/** Kotlin, Java, the Android manifest and its Gradle files. */
export const FORBIDDEN_ANDROID = [
  [/android\.permission\.(?:INTERNET|ACCESS_NETWORK_STATE)\b/, 'the internet permission'],
  [/\bHttps?URLConnection\b|\bopenConnection\s*\(/, 'an HTTP connection'],
  [/\bjava\.net\.(?!URI\b|URLEncoder\b|URLDecoder\b)\w+/, 'java.net'],
  [/\bjava\.nio\.channels\.\w*(?:Socket|Datagram)\w*/, 'a socket'],
  [
    /\bOkHttp\w*|\bokhttp3\b|\bretrofit2?\b|\bio\.ktor\b|\bcom\.android\.volley\b/i,
    'an HTTP library',
  ],
  [/\bSocket\s*\(|\bDatagramSocket\b|\bSSLSocket\w*/, 'a socket'],
  [/\bDownloadManager\b/, 'DownloadManager'],
  [/\bcom\.google\.(?:firebase|android\.gms)\b/, 'a Google service that sends data'],
  [/allowBackup\s*=\s*"true"/, 'the phone’s own cloud backup, which the app opts out of'],
];

const IOS_EXTENSIONS = ['.swift', '.m', '.mm', '.h', '.plist', '.entitlements'];
const ANDROID_EXTENSIONS = ['.kt', '.kts', '.java', '.gradle', '.xml'];

export function nativeRules(name) {
  if (IOS_EXTENSIONS.some((ext) => name.endsWith(ext))) return FORBIDDEN_IOS;
  if (ANDROID_EXTENSIONS.some((ext) => name.endsWith(ext))) return FORBIDDEN_ANDROID;
  return undefined;
}

/** What in one file breaks the rule. */
export function violations(source, rules) {
  const found = [];
  source.split('\n').forEach((line, index) => {
    for (const [pattern, what] of rules) {
      if (pattern.test(line)) found.push({ line: index + 1, what, text: line.trim() });
    }
  });
  return found;
}
