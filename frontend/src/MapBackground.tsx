import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { EducationInstitution, EstateDetail, MtrDistance, MtrStation, getMtrDistances, getMtrStations } from "./api/client";
import { translateEstateName, useI18n } from "./i18n";
import { REAL_MTR_LINE_GEOMETRIES } from "./mtr-line-geometry";
import { MapControlButton } from "./shared/MapControlButton";
import "leaflet/dist/leaflet.css";

const LINE_COLORS: Record<string, string> = {
  "觀塘線": "#00a88f", "荃灣線": "#e2231a", "港島線": "#0867b2", "將軍澳線": "#7b2d8e",
  "南港島線": "#b5bd00", "東涌線": "#f58220", "東鐵線": "#5d2e8e", "屯馬線": "#8f4b2f",
  "迪士尼線": "#f08a24", "機場快線": "#4a4a4a", "高速鐵路": "#8b1e3f",
};
const LINE_COLORS_EN: Record<string, string> = {
  "Kwun Tong Line": "#00a88f", "Tsuen Wan Line": "#e2231a", "Island Line": "#0867b2", "Tseung Kwan O Line": "#7b2d8e",
  "South Island Line": "#b5bd00", "Tung Chung Line": "#f58220", "East Rail Line": "#5d2e8e", "Tuen Ma Line": "#8f4b2f",
  "Disneyland Resort Line": "#f08a24", "Airport Express": "#4a4a4a", "High Speed Rail": "#8b1e3f",
};

const LINE_NAMES_EN: Record<string, string> = {
  "觀塘線": "Kwun Tong Line", "荃灣線": "Tsuen Wan Line", "港島線": "Island Line", "將軍澳線": "Tseung Kwan O Line",
  "南港島線": "South Island Line", "東涌線": "Tung Chung Line", "東鐵線": "East Rail Line", "屯馬線": "Tuen Ma Line",
  "迪士尼線": "Disneyland Resort Line", "機場快線": "Airport Express", "高速鐵路": "High Speed Rail",
};

const LINE_NAME_NORMALIZATION: Record<string, string> = {
  "觀塘線": "觀塘線", "观塘线": "觀塘線", "荃湾线": "荃灣線", "港岛线": "港島線",
  "将军澳线": "將軍澳線", "南港岛线": "南港島線", "东涌线": "東涌線", "机场快线": "機場快線",
  "东铁线": "東鐵線", "屯马线": "屯馬線", "迪士尼线": "迪士尼線", "高速铁路": "高速鐵路",
};

function splitLineNames(lineName: string): string[] {
  return lineName.split(/[／/]/).map((value) => LINE_NAME_NORMALIZATION[value.trim()] || value.trim()).filter(Boolean);
}

function availableLines(stations: MtrStation[]): string[] {
  return [...new Set(stations.flatMap((station) => splitLineNames(station.line_name)))]
    .filter((line) => REAL_MTR_LINE_GEOMETRIES[line])
    .sort((a, b) => a.localeCompare(b, "zh-Hant"));
}

function FocusEstates({ estates, stations, institution, includeStations }: { estates: EstateDetail[]; stations: Record<number, MtrDistance | null>; institution?: EducationInstitution | null; includeStations: boolean }) {
  const map = useMap();
  useEffect(() => {
    const points: [number, number][] = [];
    estates.forEach((estate) => {
      if (estate.latitude !== null && estate.longitude !== null) points.push([estate.latitude, estate.longitude]);
      if (includeStations) {
        const station = stations[estate.id];
        if (station) points.push([station.latitude, station.longitude]);
      }
    });
    if (institution?.latitude != null && institution.longitude != null) points.push([institution.latitude, institution.longitude]);
    if (points.length) map.fitBounds(points, { padding: [92, 92], maxZoom: 15 });
  }, [estates, includeStations, institution, map, stations]);
  return null;
}

export function MapBackground({ estates, showAllStations, showNearestStation, institution, onEstateClick }: { estates: EstateDetail[]; showAllStations: boolean; showNearestStation: boolean; institution?: EducationInstitution | null; onEstateClick: (estate: EstateDetail) => void }) {
  const { locale } = useI18n();
  const [stations, setStations] = useState<Record<number, MtrDistance | null>>({});
  const [allStations, setAllStations] = useState<MtrStation[]>([]);
  const [visibleLines, setVisibleLines] = useState<string[]>([]);
  useEffect(() => {
    let active = true;
    setStations({});
    if (!estates.length) return () => { active = false; };
    Promise.all(estates.map(async (estate) => {
      try {
        const result = await getMtrDistances(estate.id);
        return [estate.id, result.distances[0] ?? null] as const;
      } catch {
        return [estate.id, null] as const;
      }
    })).then((entries) => {
      if (active) setStations(Object.fromEntries(entries));
    });
    return () => { active = false; };
  }, [estates]);
  useEffect(() => {
    let active = true;
    if (!showAllStations) { setAllStations([]); return () => { active = false; }; }
    getMtrStations().then((result) => { if (active) { setAllStations(result); setVisibleLines(availableLines(result)); } }).catch(() => { if (active) setAllStations([]); });
    return () => { active = false; };
  }, [showAllStations]);
  const nearestStations = Object.values(stations).filter((station): station is MtrDistance => station !== null);
  const showNearestStations = showNearestStation && !showAllStations;
  const visibleStations = showAllStations
    ? allStations.filter((station) => {
      const lines = splitLineNames(station.line_name);
      // Keep stations whose catalog line has no imported geometry (for example
      // High Speed Rail / Hong Kong West Kowloon) visible as points even though
      // there is no line overlay to toggle for it.
      return lines.some((line) => visibleLines.includes(line)) || lines.every((line) => !REAL_MTR_LINE_GEOMETRIES[line]);
    })
    : showNearestStations ? nearestStations : [];
  const linePaths = availableLines(allStations);
  return <div className="map-background-shell"><MapContainer className="live-map" center={[22.3193, 114.1694]} zoom={11} scrollWheelZoom>
    <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {(estates.length > 0 || institution) && <FocusEstates estates={estates} stations={stations} institution={institution} includeStations={showNearestStations} />}
    {showAllStations && linePaths.filter((line) => visibleLines.includes(line)).map((line) => <Polyline key={`line-${line}`} positions={REAL_MTR_LINE_GEOMETRIES[line]} pathOptions={{ color: LINE_COLORS[line] || "#60736a", weight: 5, opacity: 0.78, lineCap: "round", lineJoin: "round" }} />)}
    {estates.map((estate) => estate.latitude !== null && estate.longitude !== null && <CircleMarker key={`estate-${estate.id}`} center={[estate.latitude, estate.longitude]} radius={10} pathOptions={{ color: "#17483c", fillColor: "#17483c", fillOpacity: 1 }} eventHandlers={{ click: () => onEstateClick(estate) }}>
      <Tooltip permanent direction="top" offset={[0, -10]}>{locale === "en" ? estate.name_en || translateEstateName(estate.name_zh) : estate.name_zh}</Tooltip>
    </CircleMarker>)}
    {institution?.latitude != null && institution.longitude != null && <CircleMarker center={[institution.latitude, institution.longitude]} radius={9} pathOptions={{ color: "#6c3f91", fillColor: "#a978c7", fillOpacity: 1, weight: 3 }}>
      <Tooltip permanent direction="top" offset={[0, -10]}>{locale === "en" ? institution.name_en || institution.name_zh : institution.name_zh}</Tooltip>
    </CircleMarker>}
    {visibleStations.map((station) => <CircleMarker key={`station-${station.code}`} center={[station.latitude, station.longitude]} radius={showAllStations ? 6 : 8} pathOptions={{ color: "#d2a32f", fillColor: "#f2c850", fillOpacity: 1 }}>
      <Tooltip permanent direction="bottom" offset={[0, 10]}>{locale === "en" ? `${station.name_en} (${station.line_name_en || station.line_name})` : `${station.name_zh}（${station.line_name}）`}</Tooltip>
    </CircleMarker>)}
  </MapContainer>{showAllStations && linePaths.length > 0 && <div className="mtr-line-legend" aria-label={locale === "en" ? "MTR line filters" : "港铁线路筛选"}>{linePaths.map((line) => { const label = locale === "en" ? LINE_NAMES_EN[line] || line : line; const active = visibleLines.includes(line); return <MapControlButton key={line} active={active} onClick={() => setVisibleLines((current) => current.includes(line) ? current.filter((item) => item !== line) : [...current, line])}><span style={{ backgroundColor: (locale === "en" ? LINE_COLORS_EN[label] : LINE_COLORS[line]) || "#60736a" }} />{label}</MapControlButton>; })}</div>}</div>;
}

