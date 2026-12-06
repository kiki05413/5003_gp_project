import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./App";

vi.mock("./MapBackground", () => ({ MapBackground: () => null }));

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

  it("keeps the search page mounted when switching from a school net result to tertiary search", async () => {
    vi.stubGlobal("fetch", vi.fn(async (input: string) => {
      const path = new URL(input, "http://localhost").pathname;
      if (path.endsWith("/health")) return { ok: true, json: async () => ({ status: "ok", environment: "test", timestamp: "2026-11-21T00:00:00Z" }) };
      if (path.endsWith("/admission-years")) return { ok: true, json: async () => [{ admission_year: 2026, education_stages: ["PRIMARY"] }] };
      if (path.endsWith("/education-institutions")) return { ok: true, json: async () => [{ id: 1, name_zh: "香港理工大学", name_en: "The Hong Kong Polytechnic University", education_stage: "TERTIARY", is_simulated: false, source_name: "test", source_url: null, academic_year: 2026, latitude: 22.3048, longitude: 114.1793 }] };
      if (path.endsWith("/school-nets")) return { ok: true, json: async () => [{ net_code: "12", name_zh: "小一校网 12", name_en: "Primary School Net 12", education_stage: "PRIMARY", admission_year: 2026, coverage_summary: "", source_name: "test", source_url: null }] };
      if (path.endsWith("/candidates")) return { ok: true, json: async () => [{ id: 1, name_zh: "盈翠湾", name_en: null, region_code: "HKI", region_name: "香港岛", region_name_en: "Hong Kong Island", credibility_level: null, credibility_reason: null, lowest_matching_price: 18000, matching_listing_count: 1, nearest_mtr_distance_m: null }] };
      if (path.endsWith("/estates/1")) return { ok: true, json: async () => ({ id: 1, name_zh: "盈翠湾", name_en: null, region_code: "HKI", region_name: "香港岛", region_name_en: "Hong Kong Island", address_text: "香港岛英皇道1号", address_text_en: "1 King's Road", latitude: 22.29, longitude: 114.18, credibility_level: null, credibility_reason: null, lowest_matching_price: 18000, matching_listing_count: 1, listings: [], school_nets: [] }) };
      if (path.endsWith("/mtr-distances")) return { ok: true, json: async () => ({ estate_id: 1, status: "UNAVAILABLE", distances: [] }) };
      return { ok: true, json: async () => [] };
    }));

    renderApp();
    const stage = await screen.findByRole("combobox", { name: "教育阶段" });
    fireEvent.submit(stage.closest("form")!);
    expect(await screen.findByRole("button", { name: "盈翠湾" })).toBeInTheDocument();

    fireEvent.change(stage, { target: { value: "TERTIARY" } });
    expect(await screen.findByRole("combobox", { name: "大专院校" })).toBeInTheDocument();
    expect(screen.getByText("查找候选屋苑")).toBeInTheDocument();
  });
});
