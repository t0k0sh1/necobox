import { fireEvent, render, screen, within } from "@testing-library/react";
import { GregorianDateInput } from "../date-input";

function setup(year = "2026", month = "1", day = "31") {
  const handlers = {
    onYearChange: jest.fn(),
    onMonthChange: jest.fn(),
    onDayChange: jest.fn(),
  };
  render(
    <GregorianDateInput
      year={year}
      month={month}
      day={day}
      label="Date of birth"
      {...handlers}
    />
  );
  return handlers;
}

function segment(name: RegExp) {
  const group = screen.getByRole("group", { name: "Date of birth" });
  return within(group)
    .getAllByRole("spinbutton")
    .find((el) => el.getAttribute("aria-label")?.match(name))!;
}

describe("GregorianDateInput", () => {
  it("ラベル付きの日付フィールドとして年・月・日の区画を表示する", () => {
    setup();
    const group = screen.getByRole("group", { name: "Date of birth" });
    expect(within(group).getAllByRole("spinbutton")).toHaveLength(3);
    expect(segment(/year/i)).toHaveAttribute("aria-valuenow", "2026");
    expect(segment(/month/i)).toHaveAttribute("aria-valuenow", "1");
    expect(segment(/day/i)).toHaveAttribute("aria-valuenow", "31");
  });

  it("↑キーで日を増やすと、年・月・日を文字列で通知する", () => {
    const h = setup("2026", "1", "30");
    fireEvent.keyDown(segment(/day/i), { key: "ArrowUp" });

    expect(h.onYearChange).toHaveBeenLastCalledWith("2026");
    expect(h.onMonthChange).toHaveBeenLastCalledWith("1");
    expect(h.onDayChange).toHaveBeenLastCalledWith("31");
  });

  it("値が揃っていないときは空の日付フィールドとして表示する", () => {
    setup("", "", "");
    expect(segment(/year/i)).not.toHaveAttribute("aria-valuenow");
  });

  it("範囲外のときはエラーメッセージを文字で表示し、フィールドと結び付ける", () => {
    setup("1800", "1", "1");
    // サイトのロケール（テストでは en）の文言で出す。ブラウザの言語には左右されない
    const message = screen.getByText("Enter a date on or after 1/25/1868.");
    expect(message).toBeInTheDocument();

    // スクリーンリーダーがフィールドの説明として読み上げられるよう、id で参照されている
    const group = screen.getByRole("group", { name: "Date of birth" });
    expect(group.getAttribute("aria-describedby")).toContain(message.id);
  });

  it("上限は設けず、未来の年も受け付ける（扱いは各ページの処理に任せる）", () => {
    setup("2051", "1", "1");
    expect(segment(/year/i)).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByText(/Enter a date/)).not.toBeInTheDocument();
  });

  it("明治の開始日より前は、同じ 1868 年でも範囲外にする", () => {
    setup("1868", "1", "24");
    expect(
      screen.getByText("Enter a date on or after 1/25/1868.")
    ).toBeInTheDocument();
  });

  it("範囲内のときはエラーメッセージを表示しない", () => {
    setup("2000", "1", "1");
    expect(screen.queryByText(/1868/)).not.toBeInTheDocument();
  });

  it("対応範囲外の年は不正な入力として扱う", () => {
    setup("1800", "1", "1");
    // 支援技術には各区画の aria-invalid で伝わり、枠の赤表示は data-invalid で切り替わる
    expect(segment(/year/i)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("group", { name: "Date of birth" })).toHaveAttribute(
      "data-invalid",
      "true"
    );
  });
});
