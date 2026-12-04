import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./App";

function renderApp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
}

describe("App", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    window.localStorage.removeItem("school-net-property-matcher.locale");
    window.history.replaceState({}, "", "/");
  });

  it("shows the connected API state", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string) => ({
        ok: true,
        json: async () => {
          return { status: "ok", environment: "test", timestamp: "2026-11-21T00:00:00Z" };
        },
      })),
    );

    renderApp();

    expect(await screen.findByText("API 已连接（test）")).toBeInTheDocument();
    expect(screen.getByText("Netwise")).toBeInTheDocument();
  });

  it("shows a readable API error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    renderApp();

    expect(await screen.findByRole("alert")).toHaveTextContent("暂时无法连接 API");
  });

  it("keeps parent navigation unavailable for a guest", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    renderApp();

    expect(await screen.findByRole("button", { name: "收藏与比较" })).toBeDisabled();
  });

  it("moves authentication into the header and removes map mode", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    renderApp();

    expect(await screen.findByRole("button", { name: "登录 / 注册" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /地图模式/ })).not.toBeInTheDocument();
  });

  it("uses readable labels while preserving filter controls", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    renderApp();

    expect(await screen.findByRole("option", { name: "香港岛" })).toHaveValue("HKI");
    expect(screen.getByRole("option", { name: "小一校网 12" })).toHaveValue("12");
  });

  it("switches the visible UI to English", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    renderApp();

    fireEvent.click(await screen.findByRole("button", { name: "切换至英文" }));

    expect(screen.getByText("Explore estates")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Switch to Chinese" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Hong Kong Island" })).toHaveValue("HKI");
  });
});
