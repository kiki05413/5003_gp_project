import { useEffect, useState } from "react";

import { Candidate, EstateDetail, getComparison, getEstate, getFavorites, removeFavorite } from "./api/client";
import { translateAddress, translateEstateName, useI18n } from "./i18n";

const credibilityLabels = { HIGH: "高", MEDIUM: "中", LOW: "低" } as const;

function listingCount(estate: EstateDetail): number {
  if (Array.isArray(estate.listings) && estate.listings.length > 0) return estate.listings.length;
  const count = Number(estate.matching_listing_count);
  return Number.isFinite(count) ? count : 0;
}

function lowestPrice(estate: EstateDetail): number | null {
  const prices = (estate.listings || []).map((listing) => Number(listing.price_hkd)).filter((price) => Number.isFinite(price) && price > 0);
  if (prices.length) return Math.min(...prices);
  const fallback = Number(estate.lowest_matching_price);
  return Number.isFinite(fallback) && fallback > 0 ? fallback : null;
}

export function ParentPanel({ token, onCompareEstates }: { token: string; onCompareEstates: (estates: EstateDetail[]) => void }) {
  const { locale, t } = useI18n();
  const [items, setItems] = useState<Candidate[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [comparison, setComparison] = useState<Candidate[]>([]);
  const [comparisonDetails, setComparisonDetails] = useState<EstateDetail[]>([]);
  const [message, setMessage] = useState("");

  const reload = async () => {
    try { setItems(await getFavorites(token)); } catch (error) { setMessage(error instanceof Error ? error.message : t("无法读取收藏。")); }
  };

  useEffect(() => {
    const refreshFavorites = () => { void reload(); };
    refreshFavorites();
    window.addEventListener("favorites-updated", refreshFavorites);
    return () => window.removeEventListener("favorites-updated", refreshFavorites);
  }, [token]);

  function choose(id: number) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length < 2 ? [...current, id] : current);
  }

  async function compare() {
    if (selected.length !== 2) { setMessage(t("选择两项收藏后即可比较。")); return; }
    try {
      const compared = await getComparison(token, selected);
      const details = await Promise.all(compared.map((item) => getEstate(item.id)));
      setComparison(compared); setComparisonDetails(details); onCompareEstates(details);
    } catch (error) { setMessage(error instanceof Error ? error.message : t("比较失败。")); }
  }

  async function unfavorite(item: Candidate) {
    try {
      await removeFavorite(token, item.id);
      setItems((current) => current.filter((value) => value.id !== item.id));
      setSelected((current) => current.filter((value) => value !== item.id));
      setComparison([]); setComparisonDetails([]); onCompareEstates([]);
      setMessage(`${t("移除“")}${locale === "en" ? item.name_en || translateEstateName(item.name_zh) : item.name_zh}${locale === "en" ? "\"." : "”。"}`);
    } catch (error) { setMessage(error instanceof Error ? error.message : t("无法移除收藏。")); }
  }

  const comparisonRows = [
    { label: t("地区"), values: comparisonDetails.map((item) => locale === "en" ? item.region_name_en || item.region_name : item.region_name) },
    { label: t("地址"), values: comparisonDetails.map((item) => (locale === "en" ? item.address_text_en || translateAddress(item.address_text) : item.address_text) || t("地址资料待补充")) },
    { label: t("可信度"), values: comparisonDetails.map((item) => item.credibility_level ? t(credibilityLabels[item.credibility_level]) : t("未评估")) },
    { label: t("最低价格"), values: comparisonDetails.map((item) => { const price = lowestPrice(item); return price == null ? t("暂无价格资料") : `$${price.toLocaleString()}`; }) },
    { label: t("匹配房源"), values: comparisonDetails.map((item) => { const count = listingCount(item); return count > 0 ? `${count} ${locale === "en" ? "listings" : "条"}` : t("暂无房源"); }) },
    { label: t("最近港铁"), values: comparisonDetails.map((item) => item.nearest_mtr_distance_m == null ? t("暂无距离资料") : `${item.nearest_mtr_distance_m.toLocaleString()} ${locale === "en" ? "m straight-line distance" : "米直线距离"}`) },
  ];

  return <section className="collection-page">
    <div className="section-heading"><div><h2>{t("收藏清单")}</h2><p>{items.length ? t("选择两项即可并列比较。") : t("从探索页收藏屋苑后，会显示在这里。")}</p></div><button className="ghost" onClick={reload}>{t("刷新")}</button></div>
    <div className="estate-list collection-list">
      {items.map((item) => <article className="estate-row favorite-row" key={item.id}>
        <label className="select-estate"><input type="checkbox" checked={selected.includes(item.id)} onChange={() => choose(item.id)} /><span className="select-estate-copy"><strong>{locale === "en" ? item.name_en || translateEstateName(item.name_zh) : item.name_zh}</strong><small>{t("最低价格")} {Number(item.lowest_matching_price) > 0 ? `$${Number(item.lowest_matching_price).toLocaleString()}` : t("暂无价格资料")}</small></span></label>
        <button type="button" className="danger favorite-remove" onClick={() => unfavorite(item)}>{t("移除")}</button>
      </article>)}
    </div>
    <div className="action-bar comparison-action"><button disabled={selected.length !== 2} onClick={compare}>{t("比较所选两项")}</button><span>{selected.length}/2 {t("已选择")}</span></div>
    {comparison.length === 2 && <div className="comparison-matrix">
        <div className="comparison-matrix-row comparison-matrix-header"><div className="comparison-matrix-label">{t("指标")}</div>{comparisonDetails.map((item, index) => <div className="comparison-estate-head" key={item.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{locale === "en" ? item.name_en || translateEstateName(item.name_zh) : item.name_zh}</strong></div>)}</div>
        {comparisonRows.map((row) => <div className="comparison-matrix-row" key={row.label}><div className="comparison-matrix-label">{row.label}</div>{row.values.map((value, index) => <div className="comparison-matrix-value" key={`${row.label}-${index}`}>{value}</div>)}</div>)}
        <div className="comparison-matrix-row comparison-listing-row"><div className="comparison-matrix-label">{t("房源资料")}</div>{comparisonDetails.map((item) => <div className="comparison-matrix-value" key={item.id}><div className="comparison-listings">{item.listings.map((listing, index) => <span key={index}>{listing.listing_type === "RENT" ? t("租") : t("买")} ${listing.price_hkd.toLocaleString()} · {listing.bedrooms ?? "–"} {locale === "en" ? "beds" : "房"} · {listing.saleable_area_sqft ?? "–"} {locale === "en" ? "sq ft" : "呎"}</span>)}</div></div>)}</div>
    </div>}
    {message && <p className="toast">{message}</p>}
  </section>;
}
