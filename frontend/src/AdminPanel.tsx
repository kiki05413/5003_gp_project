import { FormEvent, useEffect, useState } from "react";

import { Feedback, getFeedbacks, publishCredibility, reviewFeedback } from "./api/client";
import { translateEstateName, useI18n } from "./i18n";

export function AdminPanel({ token }: { token: string }) {
  const { locale, t } = useI18n();
  const [items, setItems] = useState<Feedback[]>([]);
  const [message, setMessage] = useState("");
  const refresh = async () => {
    try { setItems(await getFeedbacks(token)); } catch (error) { setMessage(error instanceof Error ? error.message : t("无法读取审核队列。")); }
  };
  useEffect(() => { void refresh(); }, [token]);

  async function review(id: number, decision: "APPROVED" | "REJECTED") {
    try { await reviewFeedback(token, id, decision); await refresh(); setMessage(decision === "APPROVED" ? t("反馈已批准，可信度已发布到屋苑详情。") : t("反馈已拒绝。")); }
    catch (error) { setMessage(error instanceof Error ? error.message : t("无法保存审核决定。")); }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    try { await publishCredibility(token, Number(data.get("estate")), String(data.get("level")), String(data.get("reason"))); setMessage(t("全局可信度已发布。")); event.currentTarget.reset(); }
    catch (error) { setMessage(error instanceof Error ? error.message : t("全局可信度发布失败。")); }
  }

  return <section className="management-page">
    <section className="management-block">
      <div className="section-heading"><div><h2>{t("待审反馈")}</h2><p>{t("批准或拒绝家长提交的可信度反馈。")}</p></div><button className="ghost" onClick={refresh}>{t("刷新队列")}</button></div>
      <div className="review-list">{items.length ? items.map((item) => <article className="review-row" key={item.id}><div><strong>{locale === "en" ? item.name_en || translateEstateName(item.name_zh) : item.name_zh}</strong><span>{item.display_name} · {item.level === "HIGH" ? t("高") : item.level === "MEDIUM" ? t("中") : t("低")} · {item.status === "PENDING" ? t("待审核") : item.status === "APPROVED" ? t("已批准") : t("已拒绝")}</span><p>{item.reason}</p></div>{item.status === "PENDING" && <div className="row-actions"><button onClick={() => review(item.id, "APPROVED")}>{t("批准并发布")}</button><button className="danger" onClick={() => review(item.id, "REJECTED")}>{t("拒绝")}</button></div>}</article>) : <p className="empty-state">{t("当前没有等待审核的反馈。")}</p>}</div>
    </section>
    <section className="management-block"><div className="section-heading"><div><h2>{t("发布全局可信度")}</h2><p>{t("发布后，候选结果会按高、中、低可信度排序。")}</p></div></div><form className="publish-form" onSubmit={publish}><input name="estate" type="number" min="1" placeholder={t("屋苑 ID")} required /><select name="level"><option value="HIGH">{t("高")}</option><option value="MEDIUM">{t("中")}</option><option value="LOW">{t("低")}</option></select><input name="reason" placeholder={t("发布理由")} minLength={3} required /><button>{t("发布")}</button></form></section>
    {message && <p className="toast">{message}</p>}
  </section>;
}
