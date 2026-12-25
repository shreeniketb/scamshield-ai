"use client";

import { useEffect, useRef, useState } from "react";
import type { FeatureCollection, Point } from "geojson";
import { GeoJSONSource, LngLatBounds, Map, setWorkerUrl, type MapMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { MapZip } from "@/lib/types";

type ZipRow = MapZip & { reports: number };

type CampaignMiniMapProps = {
  zips: ZipRow[];
  campaignName: string;
};

function collection(zips: ZipRow[]): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: zips.map((zip) => ({
      type: "Feature",
      id: zip.zip,
      properties: { zip: zip.zip, neighborhood: zip.neighborhood, reports: zip.reports },
      geometry: { type: "Point", coordinates: [zip.lon, zip.lat] },
    })),
  };
}

export function CampaignMiniMap({ zips, campaignName }: CampaignMiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const zipsRef = useRef(zips);
  zipsRef.current = zips;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [activeZip, setActiveZip] = useState<string | null>(null);
  const active = zips.find((zip) => zip.zip === activeZip) ?? null;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;
    setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
    const map = new Map({
      container,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: [-84.39, 33.77],
      zoom: 10,
      cooperativeGestures: true,
      fadeDuration: 0,
      attributionControl: false,
    });
    const timer = window.setTimeout(() => setFailed(true), 8000);
    map.on("load", () => {
      window.clearTimeout(timer);
      setFailed(false);
      map.addSource("zips", { type: "geojson", promoteId: "zip", data: collection(zipsRef.current) });
      map.addLayer({
        id: "zip-circles",
        type: "circle",
        source: "zips",
        paint: {
          "circle-color": "#0F5257",
          "circle-radius": 14,
          "circle-opacity": 0.9,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.on("mousemove", (event: MapMouseEvent) => {
        const features = map.queryRenderedFeatures(event.point, { layers: ["zip-circles"] });
        const zip = features[0]?.properties?.zip;
        setActiveZip(typeof zip === "string" ? zip : null);
        map.getCanvas().style.cursor = typeof zip === "string" ? "pointer" : "";
      });
      map.getCanvas().addEventListener("mouseleave", () => setActiveZip(null));
      setReady(true);
    });
    mapRef.current = map;
    const observer = new ResizeObserver(() => map.resize());
    observer.observe(container);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || zips.length === 0) return;
    const source = map.getSource("zips") as GeoJSONSource | undefined;
    source?.setData(collection(zips));
    const bounds = new LngLatBounds();
    zips.forEach((zip) => bounds.extend([zip.lon, zip.lat]));
    map.fitBounds(bounds, { padding: 48, maxZoom: 12, duration: 0 });
  }, [ready, zips]);

  if (zips.length === 0) {
    return <p className="text-muted">No ZIP codes are attached to this campaign yet.</p>;
  }

  return (
    <div>
      <div className="relative h-64 overflow-hidden rounded-[12px] bg-paper">
        <div ref={containerRef} className="h-full w-full" />
        {!ready && !failed ? <div className="absolute inset-0 animate-pulse bg-line" aria-hidden="true" /> : null}
        {failed && !ready ? (
          <div className="absolute inset-0 bg-paper p-4">
            <p className="font-medium">The map tiles didn’t load. The areas are listed below.</p>
          </div>
        ) : null}
        {active ? (
          <div role="status" className="pointer-events-none absolute left-3 top-3 rounded-card bg-surface px-3 py-2 shadow-card">
            <p className="font-medium text-ink">{active.neighborhood}</p>
            <p className="text-sm text-muted">ZIP {active.zip}</p>
            <p className="text-sm tabular-nums text-ink">{active.reports.toLocaleString("en-US")} reports</p>
          </div>
        ) : null}
      </div>
      <ul className="mt-3 space-y-1 text-sm">
        {zips.map((zip) => (
          <li key={zip.zip}>
            <button
              type="button"
              className="inline-flex min-h-12 items-center gap-2 rounded-pill px-3 text-left hover:bg-brand-soft"
              onMouseEnter={() => setActiveZip(zip.zip)}
              onFocus={() => setActiveZip(zip.zip)}
              onClick={() => setActiveZip(zip.zip)}
            >
              <span className="font-medium">{zip.neighborhood}</span>
              <span className="text-muted">ZIP {zip.zip}</span>
              <span className="tabular-nums">{zip.reports.toLocaleString("en-US")} reports</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">OpenFreeMap. Circles are where {campaignName} was reported.</p>
    </div>
  );
}
