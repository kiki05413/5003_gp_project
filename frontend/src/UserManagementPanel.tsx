import { useEffect, useState } from "react";

import { ManagedUser, getManagedUsers, updateManagedUserStatus } from "./api/client";
import { useI18n } from "./i18n";

export function UserManagementPanel({ token, currentUserId }: { token: string; currentUserId: number }) {
  const { t } = useI18n();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState<number | null>(null);

  const refresh = async () => {
    try { setUsers(await getManagedUsers(token)); } catch (error) { setMessage(error instanceof Error ? error.message : t("无法读取用户资料。")); }
  };

  useEffect(() => { void refresh(); }, [token]);

  async function toggle(user: ManagedUser) {
    setWorking(user.id);
    try {
      await updateManagedUserStatus(token, user.id, !user.is_active);
      setUsers((current) => current.map((item) => item.id === user.id ? { ...item, is_active: !item.is_active } : item));
      setMessage(`${user.display_name} ${user.is_active ? t("停用") : t("启用")}。`);
    } catch (error) { setMessage(error instanceof Error ? error.message : t("无法更新用户状态。")); }
    finally { setWorking(null); }
  }

  return <section className="management-page">
    <section className="management-block">
      <div className="section-heading"><div><h2>{t("账号与状态")}</h2><p>{t("查看身份、状态及已发生的使用记录。")}</p></div><button className="ghost" onClick={refresh}>{t("刷新列表")}</button></div>
      <div className="user-list">
        {users.map((user) => <article className="user-row" key={user.id}>
          <div><strong>{user.display_name}</strong><p>@{user.username} · {user.role === "ADMIN" ? t("管理员") : t("家长")}</p></div>
          <div className="behavior-record"><span>{t("收藏 ")}{user.favorite_count}</span><span>{t("反馈 ")}{user.feedback_count}</span>{user.role === "ADMIN" && <span>{t("发布 ")}{user.simulation_count}</span>}</div>
          <div className={`row-status ${user.is_active ? "" : "muted"}`}>{user.is_active ? t("正常") : t("已停用")}</div>
          <button className="ghost user-status-action" disabled={working === user.id || user.id === currentUserId} onClick={() => toggle(user)}>{user.is_active ? t("停用") : t("启用")}</button>
        </article>)}
      </div>
    </section>
    {message && <p className="toast">{message}</p>}
  </section>;
}
