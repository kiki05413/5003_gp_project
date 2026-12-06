import { createContext, ReactNode, useContext, useMemo, useState } from "react";

export type Locale = "zh" | "en";

const STORAGE_KEY = "school-net-property-matcher.locale";

const translations: Record<string, string> = {
  "探索屋苑": "Explore estates", "收藏与比较": "Favorites & compare", "屋苑管理": "Estate management", "用户管理": "User management", "信息审核": "Review center", "操作记录": "Activity log", "工作区": "Workspace", "香港屋苑 · 校网匹配": "Hong Kong estates · school-net matching", "退出": "Sign out", "登录 / 注册": "Sign in / register", "登录": "Sign in", "注册家长账号": "Register as parent", "注册": "Register", "关闭": "Close", "用户名": "Username", "密码": "Password", "显示名称": "Display name", "至少 2 位": "At least 2 characters", "至少 8 位": "At least 8 characters", "注册并登录": "Register and sign in",
  "港铁": "MTR", "显示全部港铁站": "Show all MTR stations", "隐藏全部港铁站": "Hide all MTR stations", "收起或展开工作区": "Collapse or expand workspace", "收起或展开内容页": "Collapse or expand content", "收起或展开屋苑详情": "Collapse or expand estate details",
  "查找候选屋苑": "Find candidate estates", "地区": "Region", "香港岛": "Hong Kong Island", "九龙": "Kowloon", "新界": "New Territories", "校网": "School net", "教育阶段": "Education stage", "小一": "Primary One", "中一": "Secondary One", "大专院校": "Tertiary institution", "小一校网": "Primary school net", "中一校网": "Secondary school net", "入学年度": "Admission year", "2026 年 9 月入学": "September 2026 intake", "2027 年 9 月入学": "September 2027 intake", "小一校网 12": "Primary school net 12", "小一校网 34": "Primary school net 34", "小一校网 91": "Primary school net 91", "租／买": "Rent / buy", "租": "Rent", "买": "Buy", "最高预算": "Maximum budget", "距港铁直线距离": "Straight-line distance to MTR", "距院校直线距离": "Straight-line distance to institution", "距院校": "Institution distance", "不限": "Any", "500 米内": "Within 500 m", "1 公里内": "Within 1 km", "2 公里内": "Within 2 km", "3 公里内": "Within 3 km", "5 公里内": "Within 5 km", "10 公里内": "Within 10 km", "搜索候选屋苑": "Search candidate estates", "请选择大专院校。": "Select a tertiary institution.", "按屋苑与大专院校的直线距离筛选，不建立校网对应关系。": "Filter by straight-line distance to the institution; no school-net mapping is used.", "收藏": "Favorite", "已加入收藏，可在“收藏与比较”查看。": "Added to favorites. View it in Favorites & compare.", "没有符合条件的候选屋苑。请调整预算或距离筛选。": "No estates match these filters. Adjust the budget or distance.", "搜索暂时失败，请确认后端已启动。": "Search failed. Check that the backend is running.", "暂时无法读取屋苑详情。": "Estate details are temporarily unavailable.", "无法加入收藏。": "Could not add the estate to favorites.",
  "无法读取收藏。": "Could not load favorites.", "无法读取屋苑资料。": "Could not load estate data.", "无法生成预览。": "Could not generate a preview.", "模拟数据发布失败。": "Could not publish demo data.", "无法保存屋苑资料。": "Could not save estate data.", "无法删除屋苑资料。": "Could not delete estate data.",
  "地址": "Address", "地址资料待补充": "Address not available", "教育匹配": "Education matching", "匹配房源": "Matching listings", "条匹配房源": "matching listings", "可信度": "Credibility", "高": "High", "中": "Medium", "低": "Low", "未评估": "Not rated", "管理员审核发布后，会在这里显示等级与理由。": "The rating and reason will appear after administrator review and publication.", "提交可信度反馈": "Submit credibility feedback", "当前屋苑：": "Current estate: ", "等级": "Level", "理由": "Reason", "请说明判断依据": "Explain the basis for your rating", "提交反馈": "Submit feedback", "登录后可提交该屋苑的可信度反馈。": "Sign in to submit credibility feedback for this estate.", "反馈提交失败。": "Could not submit feedback.", "反馈已提交，等待审核（": "Feedback submitted. Awaiting review (", "）。": ").",
  "收藏清单": "Favorites", "选择两项即可并列比较。": "Select two estates to compare side by side.", "从探索页收藏屋苑后，会显示在这里。": "Estates saved from Explore will appear here.", "刷新": "Refresh", "移除": "Remove", "比较所选两项": "Compare selected two", "最低价格": "Lowest price", "最近港铁": "Nearest MTR", "暂无距离资料": "Distance unavailable", "米直线距离": " m straight-line distance", "删除": "Delete", "移除“": "Removed \"", "无法移除收藏。": "Could not remove favorite.", "选择两项收藏后即可比较。": "Select two favorites to compare.", "比较失败。": "Comparison failed.",
  "登录后可收藏屋苑。": "Sign in to save an estate.", "登录已过期，请重新登录。": "Your session has expired. Sign in again.", "当前账号没有收藏权限。": "This account cannot save estates.", "收藏中…": "Saving…", "已收藏": "Saved", "已选择": "selected", "比较结果": "Comparison results", "两项屋苑并列查看关键资料": "Compare key details side by side", "指标": "Metric", "暂无价格资料": "No price data", "暂无房源": "No listings",
  "暂时无法读取大专院校资料，请先完成数据库迁移。": "Tertiary institutions are unavailable. Complete the database migration first.",
  "固定大专院校（可多选）": "Fixed tertiary institutions (multi-select)", "所已选择": "selected", "未选择": "None selected", "选中院校后，每个屋苑会从所选院校中随机写入最多 3 所教育信息；不会建立校网关系。不选择时使用内置随机教育名称。": "For each estate, up to 3 selected institutions are randomly written into education information; no school-net relationship is created. If none are selected, the built-in random education-name pool is used.", "仅管理员可查看系统操作记录。": "Only administrators can view system operation records.", "刷新记录": "Refresh records", "暂无操作记录。": "No operation records yet.", "无法读取操作记录。": "Could not load operation records.", "生成后会为每个屋苑保存坐标；查询大专院校时按坐标计算每所院校的直线距离。": "Each generated estate keeps coordinates; tertiary searches calculate straight-line distance to every institution from those coordinates.",
  "待审反馈": "Pending feedback", "批准或拒绝家长提交的可信度反馈。": "Approve or reject parent credibility feedback.", "刷新队列": "Refresh queue", "批准并发布": "Approve & publish", "拒绝": "Reject", "待审核": "Pending", "已批准": "Approved", "已拒绝": "Rejected", "反馈已批准，可信度已发布到屋苑详情。": "Feedback approved; the credibility rating is now published on the estate.", "反馈已拒绝。": "Feedback rejected.", "无法读取审核队列。": "Could not load the review queue.", "无法保存审核决定。": "Could not save the review decision.", "当前没有等待审核的反馈。": "There is no feedback waiting for review.", "发布全局可信度": "Publish global credibility", "发布后，候选结果会按高、中、低可信度排序。": "Published ratings sort candidates from high to low credibility.", "全局可信度已发布。": "Global credibility published.", "全局可信度发布失败。": "Could not publish global credibility.", "屋苑 ID": "Estate ID", "发布理由": "Publication reason", "发布": "Publish", "账号与状态": "Accounts & status", "查看身份、状态及已发生的使用记录。": "View identities, statuses, and activity records.", "收藏 ": "Favorites ", "反馈 ": "Feedback ", "发布 ": "Published ", "管理员": "Administrator", "家长": "Parent", "正常": "Active", "停用": "Disable", "启用": "Enable", "已停用": "Disabled", "无法读取用户资料。": "Could not load user data.", "无法更新用户状态。": "Could not update user status.",
  "位置与港铁距离": "Location & MTR distance", "距离为直线距离，不代表步行时间。": "Distance is straight-line distance, not walking time.", "使用我的位置": "Use my location", "暂时没有坐标": "No coordinates available", "此屋苑尚未生成位置资料，无法显示地图或计算港铁距离。": "This estate has no location data, so the map and MTR distance are unavailable.", "正在请求定位…": "Requesting your location…", "已显示你的当前位置，仅在此页面使用。": "Your current location is shown only on this page.", "未取得定位权限。地图仍可显示屋苑和港铁站。": "Location permission was not granted. The estate and MTR stations remain available.", "你的当前位置": "Your location", "最近：": "Nearest: ", "地图可用；港铁距离资料暂未生成。": "The map is available; MTR distance data has not been generated.", "此浏览器不支持定位。可继续使用屋苑与港铁距离资料。": "This browser does not support geolocation. Estate and MTR data remain available.",
  "正在检查 API 连接…": "Checking API connection…", "暂时无法连接 API。请确认本机后端正在运行。": "API is unavailable. Check that the local backend is running.", "API 已连接（": "API connected (", "此页面暂时无法显示。请刷新页面后重试。": "This page cannot be displayed right now. Refresh and try again.", "将在 Final 局域网版本启用。": "Available in the Final LAN release.", "操作失败。": "Operation failed.",
  "条房源": "listings", "条房源。": "listings.", "个屋苑，可逐项维护资料和房源。": "estates; each can be edited.", "预览已准备好：": "Preview ready: ", " 个屋苑，": " estates, ", " 条房源。": " listings.", "已发布 ": "Published ", "个模拟屋苑和": "demo estates and", "删除“": "Delete \"", "”及其房源资料？此操作不可撤销。": "\" and its listings? This action cannot be undone.", "已删除“": "Deleted \"", "”。": "\".", "屋苑资料已保存。": "Estate data saved.", "房源": "Listing", "实用面积": "Saleable area", "房间": "Bedrooms", "楼龄": "Building age",
  "生成模拟数据": "Generate simulated data", "发布前先查看结果；确认后会替换相同地区和校网的旧模拟数据。": "Review the result before publishing; publishing replaces previous simulated data for the same region and school net.", "所有生成参数随机（使用当前随机种子，可重复预览）": "Randomize all generation parameters (the current seed makes previews repeatable)", "随机地区": "Random region", "随机校网": "Random school net", "屋苑数量": "Estate count", "每屋苑租盘": "Rental listings per estate", "每屋苑售盘": "Sale listings per estate", "随机": "Random", "随机种子": "Random seed", "租金下限": "Minimum rent", "租金上限": "Maximum rent", "售价下限": "Minimum sale price", "售价上限": "Maximum sale price", "查看预览": "View preview", "重新生成": "Regenerate", "确认发布": "Confirm publish", "预览结果": "Preview results", "仅预览，确认发布后才会写入数据库": "Preview only; it will be saved to the database after publishing.", "个屋苑": "estates", "中文名称": "Chinese name", "英文名称": "English name", "教育院校": "Education institutions", "租盘价格": "Rental listing prices", "售盘价格": "Sale listing prices", "完成编辑": "Done editing", "编辑": "Edit", "已发布屋苑": "Published estates", "刷新列表": "Refresh list", "尚无可管理的屋苑。": "No estates to manage yet.", "展示中": "Visible", "已隐藏": "Hidden", "年": "years", "无": "None", "保存修改": "Save changes", "保存后会同步更新地区、校网和房源资料。": "Saving updates the region, school net, and listing data.", "关闭编辑": "Close editor", "编辑屋苑资料": "Edit estate data", "取消": "Cancel", "房源资料": "Listing data", "添加房源": "Add listing", "类型": "Type", "价格": "Price", "显示状态": "Display status",
};

export function getLocale(): Locale {
  if (typeof window === "undefined") return "zh";
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
}

type I18nValue = { locale: Locale; t: (value: string) => string; toggle: () => void };
const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(getLocale);
  const value = useMemo<I18nValue>(() => ({
    locale,
    t: (source) => locale === "en" ? translations[source] ?? source : source,
    toggle: () => setLocale((current) => {
      const next = current === "zh" ? "en" : "zh";
      window.localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent("locale-changed", { detail: next }));
      return next;
    }),
  }), [locale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}

export function translate(source: string, locale = getLocale()): string {
  return locale === "en" ? translations[source] ?? source : source;
}

export function translateEstateName(name: string | null | undefined): string {
  if (!name) return "";
  const parts: Record<string, string> = { "太古": "Taikoo", "海怡": "South Horizons", "康怡": "Kornhill", "嘉湖": "Kingswood", "美孚": "Mei Foo", "杏花": "Heng Fa", "黄埔": "Whampoa", "丽港": "Lagunavista", "沙田": "Sha Tin", "将军澳": "Tseung Kwan O", "盈翠": "Bal", "蓝湾": "Bal Bay", "君汇": "君汇", "都会": "Metropolis", "新都城": "Metro City", "花园": "Garden", "新城": "New Town", "雅苑": "Court", "半岛": "Peninsula", "中心": "Centre", "湾": "Bay", "汇": "Harbour", "广场": "Plaza" };
  for (const [source, target] of Object.entries(parts)) if (name.startsWith(source)) return `${target}${parts[name.slice(source.length)] ?? name.slice(source.length)}`;
  return name;
}

export function translateAddress(address: string | null | undefined): string {
  if (!address) return "";
  const parts: Record<string, string> = { "香港岛": "Hong Kong Island", "九龙": "Kowloon", "新界": "New Territories", "轩尼诗道": "Hennessy Road", "皇后大道中": "Queen's Road Central", "英皇道": "King's Road", "干诺道中": "Connaught Road Central", "跑马地道": "Happy Valley Road", "弥敦道": "Nathan Road", "太子道西": "Prince Edward Road West", "亚皆老街": "Argyle Street", "土瓜湾道": "To Kwa Wan Road", "观塘道": "Kwun Tong Road", "沙田正街": "Sha Tin Centre Street", "大涌桥路": "Tai Chung Kiu Road", "屯门乡事会路": "Tuen Mun Heung Sze Wui Road", "青山公路": "Castle Peak Road", "大埔太和路": "Tai Po Tai Wo Road" };
  let result = address;
  for (const [source, target] of Object.entries(parts)) result = result.replaceAll(source, `${target} `);
  return result.replace(/\s+/g, " ").trim().replace(/(\d+)号/g, "No. $1");
}
