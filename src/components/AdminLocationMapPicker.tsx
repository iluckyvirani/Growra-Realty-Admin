import { useEffect, useRef, useState } from "react";
import { Alert, Box, Button, Stack, TextField, Typography } from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import SearchIcon from "@mui/icons-material/Search";

export type AdminMapLocation = {
  lat: number;
  lng: number;
  address?: string;
  locality?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

type Props = {
  value: { lat: number; lng: number } | null;
  onChange: (loc: AdminMapLocation) => void;
};

const DEFAULT = { lat: 27.1767, lng: 78.0081 }; // Agra

function mapsKey() {
  return (
    (localStorage.getItem("growra_gmaps_key") || "").trim() ||
    (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ||
    ""
  );
}

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: object) => {
          setCenter: (c: { lat: number; lng: number }) => void;
          setZoom: (z: number) => void;
          addListener: (event: string, fn: (e: { latLng?: { lat: () => number; lng: () => number } }) => void) => void;
        };
        Marker: new (opts: object) => {
          setPosition: (c: { lat: number; lng: number }) => void;
          addListener: (event: string, fn: () => void) => void;
          getPosition: () => { lat: () => number; lng: () => number } | null;
        };
        Geocoder: new () => {
          geocode: (
            req: { location?: { lat: number; lng: number }; address?: string },
            cb: (results: Array<{
              formatted_address?: string;
              address_components?: Array<{ long_name: string; types: string[] }>;
            }> | null, status: string) => void,
          ) => void;
        };
        event: { clearInstanceListeners: (obj: unknown) => void };
      };
    };
    __growraAdminMapsReady?: () => void;
  }
}

function parseComponents(components?: Array<{ long_name: string; types: string[] }>) {
  const get = (type: string) => components?.find((c) => c.types.includes(type))?.long_name;
  return {
    locality:
      get("sublocality_level_1") ||
      get("sublocality") ||
      get("neighborhood") ||
      get("locality") ||
      "",
    city: get("locality") || get("administrative_area_level_2") || "",
    state: get("administrative_area_level_1") || "",
    pincode: get("postal_code") || "",
  };
}

let mapsScriptPromise: Promise<void> | null = null;

function loadMaps(key: string) {
  if (window.google?.maps) return Promise.resolve();
  if (mapsScriptPromise) return mapsScriptPromise;
  mapsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById("growra-admin-gmaps");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      return;
    }
    window.__growraAdminMapsReady = () => resolve();
    const script = document.createElement("script");
    script.id = "growra-admin-gmaps";
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__growraAdminMapsReady`;
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });
  return mapsScriptPromise;
}

export function AdminLocationMapPicker({ value, onChange }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const mapObj = useRef<InstanceType<NonNullable<typeof window.google>["maps"]["Map"]> | null>(null);
  const markerObj = useRef<InstanceType<NonNullable<typeof window.google>["maps"]["Marker"]> | null>(null);

  const emitFromLatLng = (lat: number, lng: number) => {
    const g = window.google;
    if (!g?.maps) {
      onChange({ lat, lng });
      return;
    }
    const geocoder = new g.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const parsed = parseComponents(results[0].address_components);
        onChange({
          lat,
          lng,
          address: results[0].formatted_address,
          ...parsed,
        });
      } else {
        onChange({ lat, lng });
      }
    });
  };

  useEffect(() => {
    const key = mapsKey();
    if (!key) {
      setError("Add a Google Maps API key in Settings to pin locations.");
      return;
    }
    let cancelled = false;
    loadMaps(key)
      .then(() => {
        if (cancelled || !mapRef.current || !window.google?.maps) return;
        const center = value || DEFAULT;
        const map = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: 14,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        const marker = new window.google.maps.Marker({
          map,
          position: center,
          draggable: true,
        });
        map.addListener("click", (e) => {
          const lat = e.latLng?.lat();
          const lng = e.latLng?.lng();
          if (lat == null || lng == null) return;
          marker.setPosition({ lat, lng });
          emitFromLatLng(lat, lng);
        });
        marker.addListener("dragend", () => {
          const pos = marker.getPosition();
          if (!pos) return;
          emitFromLatLng(pos.lat(), pos.lng());
        });
        mapObj.current = map;
        markerObj.current = marker;
        setReady(true);
        if (!value) emitFromLatLng(center.lat, center.lng);
      })
      .catch(() => setError("Could not load Google Maps. Check your API key."));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!value || !mapObj.current || !markerObj.current) return;
    mapObj.current.setCenter(value);
    markerObj.current.setPosition(value);
  }, [value?.lat, value?.lng]);

  const runSearch = () => {
    if (!search.trim() || !window.google?.maps) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ address: search.trim() }, (results, status) => {
      if (status !== "OK" || !results?.[0]) {
        setError("Location not found");
        return;
      }
      setError("");
      const loc = results[0];
      // geocode address results don't always expose geometry in our typed stub — re-query via formatted
      const parsed = parseComponents(loc.address_components);
      // Use a second approach: Maps Geocoder result typically has geometry; cast lightly
      const anyLoc = loc as {
        geometry?: { location?: { lat: () => number; lng: () => number } };
        formatted_address?: string;
      };
      const lat = anyLoc.geometry?.location?.lat();
      const lng = anyLoc.geometry?.location?.lng();
      if (lat == null || lng == null) return;
      mapObj.current?.setCenter({ lat, lng });
      markerObj.current?.setPosition({ lat, lng });
      onChange({
        lat,
        lng,
        address: anyLoc.formatted_address,
        ...parsed,
      });
    });
  };

  return (
    <Stack spacing={1.5}>
      {error ? <Alert severity="warning">{error}</Alert> : null}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
        <TextField
          size="small"
          fullWidth
          placeholder="Search address or landmark"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              runSearch();
            }
          }}
        />
        <Button variant="outlined" startIcon={<SearchIcon />} onClick={runSearch} disabled={!ready}>
          Search
        </Button>
        <Button
          variant="outlined"
          startIcon={<MyLocationIcon />}
          disabled={!ready}
          onClick={() => {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                mapObj.current?.setCenter({ lat, lng });
                markerObj.current?.setPosition({ lat, lng });
                emitFromLatLng(lat, lng);
              },
              () => setError("Could not get current location"),
            );
          }}
        >
          My location
        </Button>
      </Stack>
      <Box
        ref={mapRef}
        sx={{
          height: 280,
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          overflow: "hidden",
          bgcolor: "grey.100",
        }}
      />
      <Typography variant="caption" color="text.secondary">
        Click the map or drag the pin.{" "}
        {value ? (
          <Box component="span" sx={{ fontFamily: "monospace" }}>
            {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
          </Box>
        ) : (
          "No pin yet"
        )}
      </Typography>
    </Stack>
  );
}
