"use client";

import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { DateField, TimeField } from "@/components/ui/date-time-field";
import { CalendarDate, Time } from "@internationalized/date";
import { Label } from "@/components/ui/label";
import { Copy, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslations } from 'next-intl';

interface ConvertedTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: string;
  timeZone: string;
  timeZoneAbbr: string;
  formatted: string;
  utcOffset: string;
}

interface TimeZoneInfo {
  ianaName: string;
  abbreviation: string;
  offset: string;
  displayName: string;
}

export default function TimeZoneConverterPage() {
  const t = useTranslations('timeZoneConverter');
  const tCommon = useTranslations('common');

  const [date, setDate] = useState<CalendarDate | null>(null);
  const [time, setTime] = useState<Time | null>(null);
  const [fromTimeZone, setFromTimeZone] = useState<string>("Asia/Tokyo");
  const [toTimeZone, setToTimeZone] = useState<string>("America/New_York");
  const [timeZones, setTimeZones] = useState<TimeZoneInfo[]>([]);
  const [result, setResult] = useState<ConvertedTime | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // マウント時に一度だけ、クライアントの現在時刻で初期化する（SSR との不一致を避けるため effect で実施）
  useEffect(() => {
    const now = new Date();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 初回マウント時の初期化
    setDate(new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate()));
    setTime(new Time(now.getHours(), now.getMinutes()));
  }, []);

  useEffect(() => {
    fetch("/api/v1/time-zone-converter")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setTimeZones(data.data.timeZones);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch timezones:", err);
        setError(t('error.loadFailed'));
      });
  }, [t]);

  const handleConvert = async () => {
    if (!date || !time) {
      setError(t('error.convertFailed'));
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/v1/time-zone-converter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          year: date.year,
          month: date.month,
          day: date.day,
          hour: time.hour,
          minute: time.minute,
          fromTimeZone,
          toTimeZone,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.data);
      } else {
        setError(data.error || t('error.convertFailed'));
      }
    } catch (err) {
      setError(t('error.processFailed'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;

    const text = `${result.formatted} ${result.timeZoneAbbr} ${result.utcOffset}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const swapTimeZones = () => {
    const temp = fromTimeZone;
    setFromTimeZone(toTimeZone);
    setToTimeZone(temp);
  };

  return (
    <div className="flex h-full items-start justify-center py-4 px-4">
      <div className="w-full max-w-2xl">
        <Breadcrumbs items={[{ label: t('breadcrumb') }]} />

        <div className="space-y-6 mt-6">
          <div>
            <h1 className="text-2xl font-bold">{t('title')}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {t('description')}
            </p>
          </div>

          {/* Input Form */}
          <div className="space-y-4">
            {/* Date and Time Input */}
            <div className="grid gap-4 sm:grid-cols-2">
              <DateField label={t('date')} value={date} onChange={setDate} />
              <TimeField
                label={t('time')}
                value={time}
                onChange={setTime}
                hourCycle={24}
              />
            </div>

            {/* Timezone Selection */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="from-timezone">{t('fromTimeZone')}</Label>
                <select
                  id="from-timezone"
                  value={fromTimeZone}
                  onChange={(e) => setFromTimeZone(e.target.value)}
                  className="w-full mt-2 px-3 py-2 border rounded-md bg-card text-foreground"
                >
                  {timeZones.map((tz) => (
                    <option key={tz.ianaName} value={tz.ianaName}>
                      {tz.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={swapTimeZones}
                  className="gap-2"
                >
                  <ArrowRight className="w-4 h-4 rotate-90" />
                  {tCommon('swap')}
                </Button>
              </div>

              <div>
                <Label htmlFor="to-timezone">{t('toTimeZone')}</Label>
                <select
                  id="to-timezone"
                  value={toTimeZone}
                  onChange={(e) => setToTimeZone(e.target.value)}
                  className="w-full mt-2 px-3 py-2 border rounded-md bg-card text-foreground"
                >
                  {timeZones.map((tz) => (
                    <option key={tz.ianaName} value={tz.ianaName}>
                      {tz.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button
              onClick={handleConvert}
              disabled={loading}
              className="w-full"
            >
              {loading ? tCommon('converting') : tCommon('convert')}
            </Button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md p-4">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Result Display */}
          {result && (
            <div className="space-y-4">
              <div className="bg-card border rounded-md p-6">
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {t('convertedTime')}
                  </p>
                  <p className="text-2xl font-semibold">
                    {result.formatted}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {result.timeZoneAbbr} {result.utcOffset}
                  </p>
                </div>
              </div>

              <Button
                onClick={handleCopy}
                variant="outline"
                className="w-full gap-2"
              >
                <Copy className="w-4 h-4" />
                {copied ? tCommon('copied') + "!" : t('copyToClipboard')}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

