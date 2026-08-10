export type GoogleMapsKeyStatus = "idle" | "checking" | "valid" | "invalid" | "restricted";

export interface GoogleMapsKeyCheckResult {
  status: Exclude<GoogleMapsKeyStatus, "idle" | "checking">;
  message: string;
}

declare global {
  interface Window {
    google?: {
      maps?: {
        Geocoder: new () => {
          geocode: (
            request: { address: string },
            callback: (
              results: unknown[] | null,
              status: string,
            ) => void,
          ) => void;
        };
      };
    };
    gm_authFailure?: () => void;
    __growraMapsTestReady?: () => void;
  }
}

const SCRIPT_ID = "growra-gmaps-test-script";

function removeTestScript() {
  const existing = document.getElementById(SCRIPT_ID);
  if (existing) existing.remove();
  delete window.__growraMapsTestReady;
  delete window.gm_authFailure;
}

/**
 * Loads Maps JavaScript API with the given key and runs a geocode probe.
 * Uses gm_authFailure for invalid keys and Geocoder status for API enablement.
 */
export function checkGoogleMapsApiKey(apiKey: string): Promise<GoogleMapsKeyCheckResult> {
  const key = apiKey.trim();
  if (!key) {
    return Promise.resolve({
      status: "invalid",
      message: "Enter a Google Maps API key first.",
    });
  }

  if (!/^AIza[0-9A-Za-z_-]{20,}$/.test(key)) {
    return Promise.resolve({
      status: "invalid",
      message: "Key format looks wrong. Google keys usually start with “AIza…”.",
    });
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (result: GoogleMapsKeyCheckResult) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      removeTestScript();
      resolve(result);
    };

    const timeout = window.setTimeout(() => {
      finish({
        status: "invalid",
        message: "Timed out waiting for Google Maps. Check network or key restrictions.",
      });
    }, 12000);

    removeTestScript();

    window.gm_authFailure = () => {
      finish({
        status: "invalid",
        message: "Google rejected this key (invalid, expired, or Maps JavaScript API not enabled).",
      });
    };

    window.__growraMapsTestReady = () => {
      try {
        if (!window.google?.maps?.Geocoder) {
          finish({
            status: "invalid",
            message: "Maps script loaded but Geocoder is unavailable.",
          });
          return;
        }
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: "Noida, India" }, (_results, status) => {
          if (status === "OK" || status === "ZERO_RESULTS") {
            finish({
              status: "valid",
              message: "Key is working. Maps JavaScript API accepted a geocode request.",
            });
            return;
          }
          if (status === "REQUEST_DENIED") {
            finish({
              status: "restricted",
              message:
                "Key loaded but geocode was denied. Enable Geocoding API or relax API restrictions.",
            });
            return;
          }
          if (status === "OVER_QUERY_LIMIT") {
            finish({
              status: "restricted",
              message: "Key works but quota is exceeded (OVER_QUERY_LIMIT).",
            });
            return;
          }
          finish({
            status: "invalid",
            message: `Geocode probe failed with status: ${status}.`,
          });
        });
      } catch (err) {
        finish({
          status: "invalid",
          message: err instanceof Error ? err.message : "Unexpected error while testing the key.",
        });
      }
    };

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__growraMapsTestReady`;
    script.onerror = () => {
      finish({
        status: "invalid",
        message: "Failed to load Maps JavaScript API. Key may be invalid or blocked.",
      });
    };
    document.head.appendChild(script);
  });
}
