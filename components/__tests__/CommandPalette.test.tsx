import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { CommandPalette } from "../CommandPalette";

const push = jest.fn();
jest.mock("@/i18n/routing", () => ({
  useRouter: () => ({ push }),
}));

// localStorage モック（最近使ったツールの記録用）
const store: Record<string, string> = {};
Object.defineProperty(window, "localStorage", {
  value: {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => {
      store[k] = v;
    },
    removeItem: (k: string) => {
      delete store[k];
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k];
    },
  },
});

function openWithShortcut(modifier: "metaKey" | "ctrlKey" = "metaKey") {
  fireEvent.keyDown(window, { key: "k", [modifier]: true });
}

describe("CommandPalette", () => {
  beforeEach(() => {
    push.mockClear();
    window.localStorage.clear();
  });

  it("⌘K で開く", () => {
    render(<CommandPalette />);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();

    openWithShortcut("metaKey");
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("Ctrl+K でも開く", () => {
    render(<CommandPalette />);
    openWithShortcut("ctrlKey");
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("ヘッダーのボタンから開ける", () => {
    render(<CommandPalette />);
    fireEvent.click(screen.getByRole("button", { name: /Search tools/ }));
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("入力に一致するツールだけを候補に出す", () => {
    render(<CommandPalette />);
    openWithShortcut();
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "jwt" },
    });

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveTextContent("JWT Decoder");
  });

  it("Enter で選択中のツールに移動し、最近使ったツールに記録する", () => {
    render(<CommandPalette />);
    openWithShortcut();
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "jwt" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(push).toHaveBeenCalledWith("/jwt-decoder");
    expect(window.localStorage.getItem("necobox-recent-tools")).toContain(
      "jwt-decoder"
    );
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("日本語入力の変換確定の Enter では移動しない", () => {
    render(<CommandPalette />);
    openWithShortcut();
    const input = screen.getByRole("combobox");
    // テストは英語メッセージで動くため、候補が出る英語の語で試す
    fireEvent.change(input, { target: { value: "converter" } });
    expect(screen.getAllByRole("option").length).toBeGreaterThan(0);
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
  });

  it("矢印キーで選択を動かせる", () => {
    render(<CommandPalette />);
    openWithShortcut();
    const input = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");

    expect(options[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[1]).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getAllByRole("option")[1].id
    );

    fireEvent.keyDown(input, { key: "ArrowUp" });
    fireEvent.keyDown(input, { key: "ArrowUp" });
    // 先頭で上に移動すると末尾に回り込む
    const all = screen.getAllByRole("option");
    expect(all[all.length - 1]).toHaveAttribute("aria-selected", "true");
  });

  it("クリックでも移動できる", () => {
    render(<CommandPalette />);
    openWithShortcut();
    fireEvent.click(screen.getByRole("option", { name: /Base64/ }));
    expect(push).toHaveBeenCalledWith("/base64-converter");
  });

  it("一致しないときはメッセージを出す", () => {
    render(<CommandPalette />);
    openWithShortcut();
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "zzzz" },
    });
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No matching tools")).toBeInTheDocument();
  });
});
