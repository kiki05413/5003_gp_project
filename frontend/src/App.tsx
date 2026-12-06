import { FormEvent, useState } from "react";

import { AdminPanel } from "./AdminPanel";
import { AuthResult, EducationInstitution, EstateDetail, login, register } from "./api/client";
import { EstateDrawer } from "./EstateDrawer";
import { EstateManagementPanel } from "./EstateManagementPanel";
import { MapBackground } from "./MapBackground";
import { ParentPanel } from "./ParentPanel";
import { SearchPanel } from "./SearchPanel";
import { ApiStatus } from "./shared/ApiStatus";
import { PanelBoundary } from "./shared/PanelBoundary";
import { MapControlButton } from "./shared/MapControlButton";
import { OperationLogPanel } from "./OperationLogPanel";
import { UserManagementPanel } from "./UserManagementPanel";
import { I18nProvider, useI18n } from "./i18n";

type View = "explore" | "favorites" | "estates" | "users" | "review" | "history";
type AuthMode = "login" | "register";
type EstateSearchContext = { institution?: EducationInstitution; institutionDistanceM?: number };
const labels: Record<View, string> = { explore: "探索屋苑", favorites: "收藏与比较", estates: "屋苑管理", users: "用户管理", review: "信息审核", history: "操作记录" };

function readSession(): AuthResult | null {
  try {
    const stored = sessionStorage.getItem("school-net-property-matcher.session");
    return stored ? JSON.parse(stored) as AuthResult : null;
  } catch { return null; }
}

function AppShell() {
  const { locale, t, toggle } = useI18n();
  const [session, setSession] = useState<AuthResult | null>(readSession);
  const [view, setView] = useState<View>("explore");
  const [message, setMessage] = useState("");
  const [workspaceClosed, setWorkspaceClosed] = useState(false);
  const [contentClosed, setContentClosed] = useState(false);
  const [detail, setDetail] = useState<EstateDetail | null>(null);
  const [mapEstates, setMapEstates] = useState<EstateDetail[]>([]);
  const [mapEstateContexts, setMapEstateContexts] = useState<Record<number, EstateSearchContext>>({});
  const [mapInstitution, setMapInstitution] = useState<EducationInstitution | null>(null);
  const [mapInstitutionDistanceM, setMapInstitutionDistanceM] = useState<number | null>(null);
  const [showAllStations, setShowAllStations] = useState(false);
  const [detailClosed, setDetailClosed] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authMessage, setAuthMessage] = useState("");
  const admin = session?.user.role === "ADMIN";
  const signed = Boolean(session);
  const displayName = session?.user.display_name === "Demo Administrator" ? "Administrator" : session?.user.display_name;

  const save = (result: AuthResult) => {
    sessionStorage.setItem("school-net-property-matcher.session", JSON.stringify(result));
    setSession(result); setMessage(""); setAuthMessage(""); setAuthOpen(false);
  };
  const logout = () => {
    sessionStorage.removeItem("school-net-property-matcher.session");
    setSession(null); setView("explore"); setDetail(null); setMapEstates([]); setMapEstateContexts({}); setMapInstitution(null); setMapInstitutionDistanceM(null);
  };
  async function authenticate(event: FormEvent<HTMLFormElement>, mode: AuthMode) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    try {
      save(mode === "login"
        ? await login({ username: String(data.get("username")), password: String(data.get("password")) })
        : await register({ username: String(data.get("username")), display_name: String(data.get("name")), password: String(data.get("password")) }));
    } catch (error) { setAuthMessage(error instanceof Error ? error.message : t("操作失败。")); }
  }
  const navigation: View[] = ["explore", "favorites", ...(admin ? ["estates", "users", "review", "history"] as View[] : [])];
  const chooseView = (next: View) => { setView(next); setContentClosed(false); setDetail(null); setDetailClosed(false); setMapEstates([]); setMapEstateContexts({}); setMapInstitution(null); setMapInstitutionDistanceM(null); };
  const openEstate = (estate: EstateDetail, institution?: EducationInstitution, institutionDistanceM?: number) => {
    const context = mapEstateContexts[estate.id];
    const resolvedInstitution = institution || context?.institution;
    const resolvedDistance = institutionDistanceM ?? context?.institutionDistanceM;
    setDetail(estate); setDetailClosed(false); setMapEstates([estate]); setMapInstitution(resolvedInstitution || null); setMapInstitutionDistanceM(resolvedDistance ?? null); setWorkspaceClosed(true); setContentClosed(true);
  };
  const handleSearchEstates = (estates: EstateDetail[], contexts?: Record<number, EstateSearchContext>, institution?: EducationInstitution) => { setMapEstates(estates); setMapEstateContexts(contexts || {}); setMapInstitution(institution || null); setMapInstitutionDistanceM(null); };
  const closeDetail = () => { setDetail(null); setDetailClosed(false); setMapEstates([]); setMapEstateContexts({}); setMapInstitution(null); setMapInstitutionDistanceM(null); };

  return <div className={`map-app layered-app ${workspaceClosed ? "workspace-closed" : ""} ${detail ? "detail-open" : ""}`}>
    <header className="topbar"><b className="brand"><i>N</i>Netwise</b><span className="top-search">{t("香港屋苑 · 校网匹配")}</span><span className="topbar-actions"><button className="language-toggle" onClick={toggle} aria-label={locale === "zh" ? "切换至英文" : "Switch to Chinese"}>{locale === "zh" ? "EN" : "中文"}</button>{signed ? <><em>{displayName}</em><button className="auth-entry" onClick={logout}>{t("退出")}</button></> : <><em>guest</em><button className="auth-entry" onClick={() => { setAuthMode("login"); setAuthOpen(true); }}>{t("登录 / 注册")}</button></>}</span></header>
    <main className="map-stage"><MapBackground estates={mapEstates} institution={mapInstitution} showAllStations={showAllStations} showNearestStation={Boolean(detail)} onEstateClick={openEstate} /><div className="map-controls"><MapControlButton active={showAllStations} aria-label={showAllStations ? t("隐藏全部港铁站") : t("显示全部港铁站")} onClick={() => setShowAllStations((value) => !value)}>{t("港铁")}</MapControlButton></div></main>
    <aside className="sidebar workspace-layer"><p>{t("工作区")}</p>{navigation.map((item) => <button key={item} className={`nav-item ${view === item ? "active" : ""}`} disabled={!signed && item === "favorites"} onClick={() => chooseView(item)}>{t(labels[item])}{item === "history" && <small>Admin</small>}</button>)}<ApiStatus /><button className="workspace-tab" onClick={() => setWorkspaceClosed((value) => !value)} aria-label={t("收起或展开工作区")}>{workspaceClosed ? "›" : "‹"}</button></aside>
    <section className={`content-drawer ${contentClosed ? "closed" : ""}`}><button className="content-tab" onClick={() => setContentClosed((value) => !value)} aria-label={t("收起或展开内容页")}>{contentClosed ? "›" : "‹"}</button><div className="drawer-scroll">
      {view === "explore" && <SearchPanel token={session?.access_token} onOpenEstate={openEstate} onSearchEstates={handleSearchEstates} />}
      {view === "favorites" && session && <PanelBoundary><ParentPanel token={session.access_token} onCompareEstates={setMapEstates} /></PanelBoundary>}
      {view === "review" && session && <AdminPanel token={session.access_token} />}
      {view === "estates" && session && <EstateManagementPanel token={session.access_token} />}
      {view === "users" && session && <UserManagementPanel token={session.access_token} currentUserId={session.user.id} />}
      {view === "history" && admin && session && <OperationLogPanel token={session.access_token} />}
      {message && <p className="toast">{message}</p>}
    </div></section>
    <EstateDrawer estate={detail} institution={mapInstitution} institutionDistanceM={mapInstitutionDistanceM} token={session?.access_token} collapsed={detailClosed} onToggle={() => setDetailClosed((value) => !value)} onClose={closeDetail} />
    {authOpen && <div className="auth-modal-backdrop" onMouseDown={() => setAuthOpen(false)}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onMouseDown={(event) => event.stopPropagation()}><div className="auth-modal-head"><h2 id="auth-title">{authMode === "login" ? t("登录") : t("注册家长账号")}</h2><button className="ghost" onClick={() => setAuthOpen(false)}>{t("关闭")}</button></div><div className="auth-switch"><button className={authMode === "login" ? "active" : "ghost"} onClick={() => setAuthMode("login")}>{t("登录")}</button><button className={authMode === "register" ? "active" : "ghost"} onClick={() => setAuthMode("register")}>{t("注册")}</button></div>{authMode === "login" ? <form className="auth-form" onSubmit={(event) => authenticate(event, "login")}><label>{t("用户名")}<input name="username" placeholder={t("用户名")} required autoFocus /></label><label>{t("密码")}<input name="password" type="password" placeholder={t("密码")} required /></label><button>{t("登录")}</button></form> : <form className="auth-form" onSubmit={(event) => authenticate(event, "register")}><label>{t("用户名")}<input name="username" minLength={2} placeholder={t("至少 2 位")} required autoFocus /></label><label>{t("显示名称")}<input name="name" placeholder={t("显示名称")} required /></label><label>{t("密码")}<input name="password" minLength={8} type="password" placeholder={t("至少 8 位")} required /></label><button>{t("注册并登录")}</button></form>}{authMessage && <p className="notice">{authMessage}</p>}</section></div>}
  </div>;
}

export default function App() {
  return <I18nProvider><AppShell /></I18nProvider>;
}
