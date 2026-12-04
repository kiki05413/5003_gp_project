import { useQuery } from "@tanstack/react-query";

import { getHealth } from "../api/client";
import { useI18n } from "../i18n";

export function ApiStatus() {
  const { locale, t } = useI18n();
  const healthQuery = useQuery({
    queryKey: ["api-health"],
    queryFn: ({ signal }) => getHealth(signal),
    retry: false,
  });

  if (healthQuery.isPending) {
    return <p className="status status--loading">{t("正在检查 API 连接…")}</p>;
  }

  if (healthQuery.isError) {
    return (
      <p className="status status--error" role="alert">
        {t("暂时无法连接 API。请确认本机后端正在运行。")}
      </p>
    );
  }

  return (
    <p className="status status--ok" role="status">
      {locale === "en" ? `API connected (${healthQuery.data.environment})` : `API 已连接（${healthQuery.data.environment}）`}
    </p>
  );
}
