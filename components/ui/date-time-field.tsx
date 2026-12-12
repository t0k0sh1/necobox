"use client";

import {
  getLocalTimeZone,
  type CalendarDate,
  type Time,
} from "@internationalized/date";
import { useLocale, useTranslations } from "next-intl";
import {
  DateField as AriaDateField,
  DateInput as AriaDateInput,
  DateSegment as AriaDateSegment,
  FieldError as AriaFieldError,
  I18nProvider,
  Label as AriaLabel,
  TimeField as AriaTimeField,
} from "react-aria-components";

import { cn } from "@/lib/utils";

// Input コンポーネントと見た目を揃えた入力枠
const inputClass =
  "flex h-9 w-full items-center rounded-md border border-input bg-card px-3 text-sm shadow-xs transition-[color,box-shadow] data-[focus-within]:border-ring data-[focus-within]:ring-[3px] data-[focus-within]:ring-ring/50 data-[invalid]:border-destructive data-[invalid]:ring-destructive/20 data-[disabled]:opacity-50";

// 年・月・日などの各区画。フォーカス中はアクセント色で塗る
const segmentClass =
  "rounded px-0.5 tabular-nums caret-transparent outline-none data-[placeholder]:text-muted-foreground data-[type=literal]:px-0 data-[type=literal]:text-muted-foreground data-[focused]:bg-primary data-[focused]:text-primary-foreground";

const labelClass = "text-sm font-medium leading-none";

// 範囲外などの検証エラー
const errorClass = "text-sm text-destructive";

interface DateFieldProps {
  label: string;
  value: CalendarDate | null;
  onChange: (value: CalendarDate | null) => void;
  /** 入力できる最小・最大の日付。範囲外は不正な入力として表示する */
  minValue?: CalendarDate;
  maxValue?: CalendarDate;
  className?: string;
}

/** ロケールに合わせた並び・区切りで日付を入力する（↑↓ で増減できる） */
export function DateField({
  label,
  value,
  onChange,
  minValue,
  maxValue,
  className,
}: DateFieldProps) {
  const locale = useLocale();
  const t = useTranslations("common");
  // React Aria 既定の範囲エラー文言はブラウザの言語で作られ、サイトのロケールと
  // 食い違うことがあるため、next-intl の翻訳で組み立てる
  const formatDate = (date: CalendarDate) =>
    new Intl.DateTimeFormat(locale).format(date.toDate(getLocalTimeZone()));
  return (
    <I18nProvider locale={locale}>
      <AriaDateField
        value={value}
        onChange={onChange}
        minValue={minValue}
        maxValue={maxValue}
        // フォーム送信を待たず、入力した時点で範囲外を知らせる
        validationBehavior="aria"
        className={cn("flex flex-col gap-2", className)}
      >
        <AriaLabel className={labelClass}>{label}</AriaLabel>
        <AriaDateInput className={inputClass}>
          {(segment) => (
            <AriaDateSegment segment={segment} className={segmentClass} />
          )}
        </AriaDateInput>
        <AriaFieldError className={errorClass}>
          {({ validationDetails, validationErrors }) =>
            validationDetails.rangeUnderflow && minValue
              ? t("dateTooEarly", { min: formatDate(minValue) })
              : validationDetails.rangeOverflow && maxValue
                ? t("dateTooLate", { max: formatDate(maxValue) })
                : validationErrors.join(" ")
          }
        </AriaFieldError>
      </AriaDateField>
    </I18nProvider>
  );
}

interface TimeFieldProps {
  label: string;
  value: Time | null;
  onChange: (value: Time | null) => void;
  /** 12 時間表記か 24 時間表記か。省略時はロケールに従う */
  hourCycle?: 12 | 24;
  className?: string;
}

/** ロケールに合わせて時刻を入力する（↑↓ で増減できる） */
export function TimeField({
  label,
  value,
  onChange,
  hourCycle,
  className,
}: TimeFieldProps) {
  const locale = useLocale();
  return (
    <I18nProvider locale={locale}>
      <AriaTimeField
        value={value}
        onChange={onChange}
        hourCycle={hourCycle}
        className={cn("flex flex-col gap-2", className)}
      >
        <AriaLabel className={labelClass}>{label}</AriaLabel>
        <AriaDateInput className={inputClass}>
          {(segment) => (
            <AriaDateSegment segment={segment} className={segmentClass} />
          )}
        </AriaDateInput>
        <AriaFieldError className={errorClass} />
      </AriaTimeField>
    </I18nProvider>
  );
}
