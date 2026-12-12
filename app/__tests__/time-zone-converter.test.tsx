import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import TimeZoneConverterPage from "../[locale]/time-zone-converter/page";

// Date だけを固定し、タイマー類は本物のままにする
const NOW = new Date(2026, 0, 15, 9, 30);

const fetchMock = jest.fn();

beforeEach(() => {
  jest.useFakeTimers({
    now: NOW,
    doNotFake: [
      "nextTick",
      "setImmediate",
      "clearImmediate",
      "setInterval",
      "clearInterval",
      "setTimeout",
      "clearTimeout",
      "queueMicrotask",
      "hrtime",
      "performance",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      "requestIdleCallback",
      "cancelIdleCallback",
    ],
  });
  fetchMock.mockReset();
  fetchMock.mockImplementation((_url: string, init?: RequestInit) =>
    Promise.resolve({
      json: () =>
        Promise.resolve(
          init?.method === "POST"
            ? {
                success: true,
                data: {
                  year: 2026,
                  month: 1,
                  day: 14,
                  hour: 19,
                  minute: 30,
                  weekday: "Wednesday",
                  timeZone: "America/New_York",
                  timeZoneAbbr: "EST",
                  formatted: "2026-01-14 19:30",
                  utcOffset: "UTC-0500",
                },
              }
            : { success: true, data: { timeZones: [] } }
        ),
    })
  );
  global.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
});

function lastPostBody() {
  const call = fetchMock.mock.calls.find(([, init]) => init?.method === "POST");
  return JSON.parse(call![1].body as string);
}

describe("TimeZoneConverterPage - date and time fields", () => {
  it("日付と時刻がラベル付きのフィールドとして表示される", async () => {
    render(<TimeZoneConverterPage />);

    const date = await screen.findByRole("group", { name: "Date" });
    expect(within(date).getAllByRole("spinbutton")).toHaveLength(3);

    // 24 時間表記なので AM/PM の区画はない
    const time = screen.getByRole("group", { name: "Time" });
    expect(within(time).getAllByRole("spinbutton")).toHaveLength(2);
  });

  it("変換ボタンで現在の日時を API に送る", async () => {
    render(<TimeZoneConverterPage />);
    await screen.findByRole("group", { name: "Date" });

    fireEvent.click(screen.getByRole("button", { name: "Convert" }));

    await waitFor(() => expect(lastPostBody()).toBeTruthy());
    expect(lastPostBody()).toMatchObject({
      year: 2026,
      month: 1,
      day: 15,
      hour: 9,
      minute: 30,
    });
  });

  it("↑キーで月を増やすと送信される値も変わる", async () => {
    render(<TimeZoneConverterPage />);
    const date = await screen.findByRole("group", { name: "Date" });
    const month = within(date)
      .getAllByRole("spinbutton")
      .find((el) => el.getAttribute("aria-label")?.match(/month/i))!;

    fireEvent.keyDown(month, { key: "ArrowUp" });
    fireEvent.click(screen.getByRole("button", { name: "Convert" }));

    await waitFor(() => expect(lastPostBody()).toBeTruthy());
    expect(lastPostBody()).toMatchObject({ month: 2, day: 15 });
  });
});
