import { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Marker, Popup, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { EstateDetail, MtrDistance, getMtrDistances } from "./api/client";
import { translateAddress, translateEstateName, useI18n } from "./i18n";

type Point = { latitude: number; longitude: number };

export function GeoMap({ estates }: { estates: EstateDetail[] }) {
  const { locale, t } = useI18n();
  const [distances, setDistances] = useState<MtrDistance[]>([]);
  const [location, setLocation] = useState<Point | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const mappedEstates = estates.filter((estate) => estate.latitude !== null && estate.longitude !== null);
  const center = useMemo<[number, number]>(() => mappedEstates.length ? [Number(mappedEstates[0].latitude), Number(mappedEstates[0].longitude)] : [22.3193, 114.1694], [mappedEstates]);

  useEffect(() => {
    Promise.all(mappedEstates.map((estate) => getMtrDistances(estate.id))).then((responses) => setDistances(responses.flatMap((response) => response.distances.slice(0, 1)))).catch(() => setDistances([]));
  }, [estates.map((estate) => estate.id).join(",")]);

  function locate() {
    if (!navigator.geolocation) { setLocationMessage(t("此浏览器不支持定位。可继续使用屋苑与港铁距离资料。")); return; }
    setLocationMessage(t("正在请求定位…"));
    navigator.geolocation.getCurrentPosition(
      (position) => { setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }); setLocationMessage(t("已显示你的当前位置，仅在此页面使用。")); },
      () => setLocationMessage(t("未取得定位权限。地图仍可显示屋苑和港铁站。")),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }

  if (!mappedEstates.length) return <section className="geo-fallback"><strong>{t("暂时没有坐标")}</strong><p>{t("此屋苑尚未生成位置资料，无法显示地图或计算港铁距离。")}</p></section>;
  return <section className="geo-panel"><div className="geo-heading"><div><h3>{t("位置与港铁距离")}</h3><p>{t("距离为直线距离，不代表步行时间。")}</p></div><button className="ghost" onClick={locate}>{t("使用我的位置")}</button></div><MapContainer className="estate-map" center={center} zoom={13} scrollWheelZoom={false}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{mappedEstates.map((estate) => { const name = locale === "en" ? estate.name_en || translateEstateName(estate.name_zh) : estate.name_zh; return <CircleMarker key={estate.id} center={[Number(estate.latitude), Number(estate.longitude)]} radius={9} pathOptions={{ color: "#163d34", fillColor: "#163d34", fillOpacity: 1 }}><Tooltip sticky>{name}</Tooltip><Popup>{name}<br />{locale === "en" ? estate.address_text_en || translateAddress(estate.address_text) : estate.address_text}</Popup></CircleMarker>; })}{distances.map((station) => { const name = locale === "en" ? `${station.name_en} (${station.line_name_en || station.line_name})` : `${station.name_zh}（${station.line_name}）`; return <CircleMarker key={`${station.code}-${station.distance_m}`} center={[station.latitude, station.longitude]} radius={7} pathOptions={{ color: "#e4ba4d", fillColor: "#e4ba4d", fillOpacity: 1 }}><Tooltip sticky>{name}</Tooltip><Popup>{name} · {station.distance_m.toLocaleString()} {locale === "en" ? "m" : "米"}</Popup></CircleMarker>; })}{location && <Marker position={[location.latitude, location.longitude]}><Tooltip sticky>{t("你的当前位置")}</Tooltip><Popup>{t("你的当前位置")}</Popup></Marker>}</MapContainer>{distances.length ? <div className="distance-list">{distances.map((station) => <span key={`${station.code}-label`}>{t("最近：")}{locale === "en" ? `${station.name_en} (${station.line_name_en || station.line_name})` : `${station.name_zh}（${station.line_name}）`} {station.distance_m.toLocaleString()} {locale === "en" ? "m" : "米"}</span>)}</div> : <p className="geo-note">{t("地图可用；港铁距离资料暂未生成。")}</p>}{locationMessage && <p className="geo-note">{locationMessage}</p>}</section>;
}
