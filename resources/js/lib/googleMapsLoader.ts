/**
 * Singleton Google Maps JavaScript API loader.
 *
 * - Reads the API key strictly from `import.meta.env.VITE_GOOGLE_MAPS_API_KEY`.
 * - Loads the script exactly once (shared promise across all calls).
 * - Concurrent calls share the same in-flight Promise.
 * - Failed loading resets the promise and removes failed elements so retry is possible.
 * - Does not inject duplicate scripts if language or component changes.
 * - Resolves when `google.maps` is ready.
 */

let loadPromise: Promise<typeof google.maps> | null = null;

/**
 * Returns a promise that resolves with `google.maps` once the API is ready.
 * Subsequent and concurrent calls return the cached promise (no duplicate loading).
 *
 * @param language - 'ar' | 'en' (maps UI language, defaults to 'ar')
 */
export function loadGoogleMaps(language: string = 'ar'): Promise<typeof google.maps> {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return Promise.reject(new Error('VITE_GOOGLE_MAPS_API_KEY is not configured'));
  }

  // If already loaded or currently loading, return the cached promise
  if (loadPromise) {
    return loadPromise;
  }

  // If the google.maps global already exists (e.g. loaded externally or from previous session)
  if (typeof google !== 'undefined' && google.maps) {
    loadPromise = Promise.resolve(google.maps);
    return loadPromise;
  }

  // Normalize language parameter
  const lang = language.startsWith('en') ? 'en' : 'ar';

  loadPromise = new Promise<typeof google.maps>((resolve, reject) => {
    // Check if a script tag is already in the document
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="maps.googleapis.com/maps/api/js"]'
    );

    if (existingScript) {
      if (typeof google !== 'undefined' && google.maps) {
        resolve(google.maps);
        return;
      }
      existingScript.addEventListener('load', () => {
        if (typeof google !== 'undefined' && google.maps) {
          resolve(google.maps);
        } else {
          loadPromise = null;
          reject(new Error('Google Maps script loaded but google.maps is unavailable'));
        }
      });
      existingScript.addEventListener('error', () => {
        loadPromise = null;
        reject(new Error('Failed to load Google Maps script'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=${lang}&region=SA`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (typeof google !== 'undefined' && google.maps) {
        resolve(google.maps);
      } else {
        loadPromise = null;
        script.remove();
        reject(new Error('Google Maps script loaded but google.maps is unavailable'));
      }
    };

    script.onerror = () => {
      loadPromise = null;
      script.remove();
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}

/**
 * Check whether the Google Maps API key is configured.
 */
export function isGoogleMapsConfigured(): boolean {
  return !!import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
}

