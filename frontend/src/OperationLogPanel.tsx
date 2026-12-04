import { useEffect, useState } from "react";

import { getOperationLogs, OperationLog } from "./api/client";
import { useI18n } from "./i18n";

const actionLabels: Record<string, string> = {
  REGISTER_ACCOUNT: "注册账号",
  ADD_FAVORITE: "加入收藏",
  REMOVE_FAVORITE: "移除收藏",
  SUBMIT_CREDIBILITY_FEEDBACK: "提交可信度反馈",
  PREVIEW_SIMULATION: "预览模拟数据",
  PUBLISH_SIMULATION: "发布模拟数据",
  UPDATE_ESTATE: "编辑屋苑资料",
  DELETE_ESTATE: "删除屋苑资料",
  UPDATE_USER_STATUS: "更新用户状态",
  REVIEW_CREDIBILITY_FEEDBACK: "审核可信度反馈",
  PUBLISH_CREDIBILITY: "发布可信度",
};

const resourceLabels: Record<string, string> = {
  USER: "用户",
  ESTATE: "屋苑",
  SIMULATION: "模拟数据",
  SIMULATION_JOB: "模拟任务",
  CREDIBILITY_FEEDBACK: "可信度反馈",
};

const detailLabels: Record<string, string> = {
  decision: "决定", estate_id: "屋苑 ID", level: "等级", reason: "理由", listing_count: "房源数量",
  estate_count: "屋苑数量", replacement_scope: "替换范围", name_zh: "屋苑名称", is_active: "启用状态",
};

function actionLabel(action: string, locale: string): string {
  if (locale === "en") {
    const labels: Record<string, string> = {
      REGISTER_ACCOUNT: "Register account", ADD_FAVORITE: "Add favorite", REMOVE_FAVORITE: "Remove favorite",
      SUBMIT_CREDIBILITY_FEEDBACK: "Submit credibility feedback", PREVIEW_SIMULATION: "Preview simulation",
      PUBLISH_SIMULATION: "Publish simulation", UPDATE_ESTATE: "Edit estate", DELETE_ESTATE: "Delete estate",
      UPDATE_USER_STATUS: "Update user status", REVIEW_CREDIBILITY_FEEDBACK: "Review credibility feedback",
      PUBLISH_CREDIBILITY: "Publish credibility",
    };
    return labels[action] || action;
  }
  return actionLabels[action] || action;
}

function resourceLabel(resourceType: string, locale: string): string {
  if (locale === "en") {
    const labels: Record<string, string> = { USER: "User", ESTATE: "Estate", SIMULATION: "Simulation", SIMULATION_JOB: "Simulation job", CREDIBILITY_FEEDBACK: "Credibility feedback" };
    return labels[resourceType] || resourceType;
  }
  return resourceLabels[resourceType] || resourceType;
}

function detailText(log: OperationLog, locale: string): string {
  const entries = Object.entries(log.details || {});
  if (!entries.length) return "";
  return entries.map(([key, value]) => {
    const rendered = typeof value === "object" ? JSON.stringify(value) : String(value);
    const label = locale === "en" ? key.replaceAll("_", " ") : detailLabels[key] || key;
    return `${label}: ${rendered}`;
  }).join(" · ");
}

export function OperationLogPanel({ token }: { token: string }) {
  const { locale, t } = useI18n();
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [message, setMessage] = useState("");

  async function refresh() {
    try { setLogs(await getOperationLogs(token)); setMessage(""); }
    catch (error) { setMessage(error instanceof Error ? error.message : t("无法读取操作记录。")); }
  }

  useEffect(() => { void refresh(); }, [token]);

  return <section className="management-page">
    <section className="management-block operation-log-block">
      <div className="section-heading"><div><h2>{t("操作记录")}</h2><p>{t("仅管理员可查看系统操作记录。")}</p></div><button className="ghost" onClick={refresh}>{t("刷新记录")}</button></div>
      {logs.length ? <div className="operation-log-list">{logs.map((log) => <article className="operation-log-row" key={log.id}>
        <time dateTime={log.created_at}>{new Date(log.created_at).toLocaleString(locale === "en" ? "en-HK" : "zh-HK", { dateStyle: "short", timeStyle: "short" })}</time>
        <div className="operation-log-main"><strong>{actionLabel(log.action, locale)}</strong><p>{resourceLabel(log.resource_type, locale)}{log.resource_id == null ? "" : ` #${log.resource_id}`}{detailText(log, locale) ? ` · ${detailText(log, locale)}` : ""}</p></div>
        <span className="operation-log-actor">{log.actor_display_name} · @{log.actor_username}</span>
      </article>)}</div> : <p className="empty-state">{t("暂无操作记录。")}</p>}
    </section>
    {message && <p className="toast">{message}</p>}
  </section>;
}
