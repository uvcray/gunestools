"use client";
import { useMemo, useState } from "react";
import { Calculator, Info } from "lucide-react";
import { ageAt } from "@/tools/age-calculator/logic";
import { businessDaysBetween } from "@/tools/business-days-calculator/logic";
import { compoundInterest, type Frequency } from "@/tools/compound-interest-calculator/logic";
import { dateDifference } from "@/tools/date-difference-calculator/logic";
import { loanResult } from "@/tools/loan-calculator/logic";
import { timeDuration } from "@/tools/time-duration-calculator/logic";
type Props = { slug: string; locale: "en" | "tr" };
const labels = {
  en: {
    start: "Start date",
    end: "End date",
    principal: "Initial amount",
    annualRate: "Annual interest rate (%)",
    years: "Duration (years)",
    frequency: "Compounding frequency",
    annual: "Annually",
    quarterly: "Quarterly",
    monthly: "Monthly",
    daily: "Daily",
    result: "Result",
    days: "Elapsed days",
    finalAmount: "Final amount",
    interest: "Interest earned",
    assumptions:
      "Assumes a constant annual rate, no additional deposits, taxes or fees. Results are estimates.",
    empty: "Enter valid values to calculate.",
    local: "Calculations run locally in your browser.",
    birth: "Date of birth",
    asOf: "Calculate age on",
    yearsLabel: "Years",
    monthsLabel: "Months",
    daysLabel: "Days",
    loanAmount: "Loan amount",
    loanRate: "Monthly interest rate (%)",
    loanMonths: "Installments (months)",
    monthlyPayment: "Monthly installment",
    totalPayment: "Total repayment",
    totalInterest: "Total interest",
    startTime: "Start time",
    endTime: "End time",
    hours: "Hours",
    minutes: "Minutes",
    businessDays: "Business days",
    calendarDays: "Calendar days",
  },
  tr: {
    start: "Başlangıç tarihi",
    end: "Bitiş tarihi",
    principal: "Başlangıç tutarı",
    annualRate: "Yıllık faiz oranı (%)",
    years: "Süre (yıl)",
    frequency: "Faiz işletme sıklığı",
    annual: "Yıllık",
    quarterly: "Üç aylık",
    monthly: "Aylık",
    daily: "Günlük",
    result: "Sonuç",
    days: "Geçen gün",
    finalAmount: "Son tutar",
    interest: "Faiz getirisi",
    assumptions:
      "Sabit yıllık oran, ek ödeme, vergi ve masraf olmadığı varsayılır. Sonuçlar tahminidir.",
    empty: "Hesaplama için geçerli değerleri gir.",
    local: "Hesaplamalar tarayıcında yapılır.",
    birth: "Doğum tarihi",
    asOf: "Hangi tarihe göre?",
    yearsLabel: "Yıl",
    monthsLabel: "Ay",
    daysLabel: "Gün",
    loanAmount: "Kredi tutarı",
    loanRate: "Aylık faiz oranı (%)",
    loanMonths: "Vade (ay)",
    monthlyPayment: "Aylık taksit",
    totalPayment: "Toplam geri ödeme",
    totalInterest: "Toplam faiz",
    startTime: "Başlangıç saati",
    endTime: "Bitiş saati",
    hours: "Saat",
    minutes: "Dakika",
    businessDays: "İş günü",
    calendarDays: "Takvim günü",
  },
};
const parseNumber = (value: string) => (value.trim() === "" ? NaN : Number(value));
function Field({
  label,
  value,
  onChange,
  min = 0,
  step = "any",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  step?: string;
}) {
  return (
    <label className="calc-field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
function Result({
  label,
  value,
  primary = false,
}: {
  label: string;
  value: string;
  primary?: boolean;
}) {
  return (
    <div className={primary ? "calc-result calc-result-primary" : "calc-result"}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
export function CalculatorWorkspace({ slug, locale }: Props) {
  const t = labels[locale];
  const [a, setA] = useState("100"),
    [b, setB] = useState(slug === "compound-interest-calculator" ? "5" : ""),
    [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [years, setYears] = useState("5"),
    [frequency, setFrequency] = useState<Frequency>("monthly"),
    [birth, setBirth] = useState(""),
    [asOf, setAsOf] = useState(new Date().toISOString().slice(0, 10)),
    [loanMonths, setLoanMonths] = useState("12"),
    [startTime, setStartTime] = useState("09:00"),
    [endTime, setEndTime] = useState("17:00");
  const fmt = (n: number) =>
    Number.isFinite(n)
      ? new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", {
          maximumFractionDigits: 2,
          minimumFractionDigits: 2,
        }).format(n)
      : "—";
  const data = useMemo<{ valid: boolean; items: [string, number][] }>(() => {
    const x = parseNumber(a);
    if (slug === "date-difference-calculator") {
      const days = dateDifference(start, end);
      return { valid: days !== null, items: [["days", days ?? 0]] };
    }
    if (slug === "compound-interest-calculator") {
      const rate = parseNumber(b),
        duration = parseNumber(years),
        r = compoundInterest(x, rate, duration, frequency);
      return {
        valid:
          Number.isFinite(x) &&
          Number.isFinite(rate) &&
          Number.isFinite(duration) &&
          x >= 0 &&
          rate >= 0 &&
          duration >= 0,
        items: [
          ["finalAmount", r.finalAmount],
          ["interest", r.interest],
        ],
      };
    }
    if (slug === "loan-calculator") {
      const rate = parseNumber(b),
        months = parseNumber(loanMonths),
        r = loanResult(x, rate, months);
      return {
        valid:
          Number.isFinite(x) &&
          Number.isFinite(rate) &&
          Number.isFinite(months) &&
          x > 0 &&
          rate >= 0 &&
          months > 0 &&
          Number.isInteger(months),
        items: [
          ["monthlyPayment", r.monthlyPayment],
          ["totalPayment", r.totalPayment],
          ["totalInterest", r.totalInterest],
        ],
      };
    }
    if (slug === "age-calculator") {
      const r = ageAt(birth, asOf);
      return r
        ? {
            valid: true,
            items: [
              ["yearsLabel", r.years],
              ["monthsLabel", r.months],
              ["daysLabel", r.days],
            ],
          }
        : { valid: false, items: [] };
    }
    if (slug === "business-days-calculator") {
      const r = businessDaysBetween(start, end);
      return r
        ? {
            valid: true,
            items: [
              ["businessDays", r.businessDays],
              ["calendarDays", r.calendarDays],
            ],
          }
        : { valid: false, items: [] };
    }
    if (slug === "time-duration-calculator") {
      const r = timeDuration(startTime, endTime);
      return r
        ? {
            valid: true,
            items: [
              ["hours", r.hours],
              ["minutes", r.minutes],
            ],
          }
        : { valid: false, items: [] };
    }
    return { valid: false, items: [] };
  }, [slug, a, b, start, end, years, frequency, birth, asOf, loanMonths, startTime, endTime]);
  const field = (key: string) => t[key as keyof typeof t] ?? key;
  return (
    <div className="workspace-card calculator-card">
      <div className="calc-fields">
        {slug === "date-difference-calculator" || slug === "business-days-calculator" ? (
          <>
            <label className="calc-field">
              <span>{t.start}</span>
              <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
            </label>
            <label className="calc-field">
              <span>{t.end}</span>
              <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
            </label>
          </>
        ) : null}
        {slug === "compound-interest-calculator" ? (
          <>
            <Field label={t.principal} value={a} onChange={setA} />
            <Field label={t.annualRate} value={b} onChange={setB} />
            <Field label={t.years} value={years} onChange={setYears} />
            <label className="calc-field">
              <span>{t.frequency}</span>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)}>
                <option value="annual">{t.annual}</option>
                <option value="quarterly">{t.quarterly}</option>
                <option value="monthly">{t.monthly}</option>
                <option value="daily">{t.daily}</option>
              </select>
            </label>
          </>
        ) : null}
        {slug === "age-calculator" ? (
          <>
            <label className="calc-field">
              <span>{t.birth}</span>
              <input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} />
            </label>
            <label className="calc-field">
              <span>{t.asOf}</span>
              <input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
            </label>
          </>
        ) : null}
        {slug === "loan-calculator" ? (
          <>
            <Field label={t.loanAmount} value={a} onChange={setA} />
            <Field label={t.loanRate} value={b} onChange={setB} />
            <Field
              label={t.loanMonths}
              value={loanMonths}
              onChange={setLoanMonths}
              min={1}
              step="1"
            />
          </>
        ) : null}
        {slug === "time-duration-calculator" ? (
          <>
            <label className="calc-field">
              <span>{t.startTime}</span>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </label>
            <label className="calc-field">
              <span>{t.endTime}</span>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </label>
          </>
        ) : null}
      </div>
      <div className="calc-output">
        <div className="calc-output-heading">
          <Calculator size={17} />
          <span>{t.result}</span>
        </div>
        {!data.valid ? (
          <p className="calc-empty">{t.empty}</p>
        ) : (
          data.items.map(([key, value], i) => (
            <Result
              key={key}
              label={field(key)}
              value={fmt(value)}
              primary={i === data.items.length - 1}
            />
          ))
        )}
      </div>
      {slug === "compound-interest-calculator" ? (
        <p className="calc-assumption">
          <Info size={14} />
          {t.assumptions}
        </p>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
