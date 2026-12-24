import type { UaeKycSdk } from '@/types';
import { appConfig } from '@/utils/env';

/**
 * Loads the UAEKYC Web SDK from `public/uaekyc/` at runtime.
 *
 * It is not bundled: the SDK finds its iframe, WASM and models next to its own
 * `index.js` (through `import.meta.url`) and checks their hashes, so it has to
 * be served from that folder exactly as shipped.
 *
 * It is loaded with a `<script type="module">` tag, not `import()`: Vite's dev
 * server refuses a source-code import of a file in `public/`. Once evaluated,
 * the SDK puts itself on `window.UAEKYC`, which is read from there.
 */

type WindowWithUaeKyc = Window & { UAEKYC?: UaeKycSdk };

const readGlobal = (): UaeKycSdk | undefined => (window as WindowWithUaeKyc).UAEKYC;

let pending: Promise<UaeKycSdk> | null = null;

const injectScript = (url: string): Promise<UaeKycSdk> =>
  new Promise<UaeKycSdk>((resolve, reject) => {
    const loaded = readGlobal();
    if (loaded) {
      resolve(loaded);
      return;
    }

    const script = document.createElement('script');
    script.type = 'module';
    script.src = url;
    // For a module script, `load` fires once the module has run, so the
    // global is set by then.
    script.addEventListener('load', () => {
      const sdk = readGlobal();
      if (sdk) {
        resolve(sdk);
      } else {
        reject(new Error(`The UAEKYC SDK at ${url} did not register window.UAEKYC.`));
      }
    });
    script.addEventListener('error', () => {
      script.remove();
      reject(new Error(`Could not load the UAEKYC SDK from ${url}.`));
    });
    document.head.appendChild(script);
  });

/** The SDK, loaded once and shared. A failed load is retried next call. */
export const loadUaeKycSdk = (): Promise<UaeKycSdk> => {
  pending ??= injectScript(appConfig.uaekycSdkUrl).catch((error: unknown) => {
    pending = null;
    throw error;
  });

  return pending;
};

/**
 * Starts downloading the WASM and the face and document models in the
 * background, so the camera opens quickly when the journey starts. Failures
 * are ignored: `startJourney` fetches whatever is still missing.
 */
export const preloadUaeKyc = (): void => {
  void loadUaeKycSdk()
    .then((sdk) => sdk.preload({ assets: ['wasm', 'face-model', 'doc-model'] }))
    .catch(() => undefined);
};
