"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { encodeCsv } from "@/lib/csv";
import {
  AlertBanner,
  BarBreakdown,
  ExportButton,
  KpiCard,
  KpiGrid,
  MethodologyNote,
  SectionCard,
} from "@/components/ui";
import { calculateBreakEvenCvr, calculateProfitability } from "./logic.ts";

export function ProfitabilityAnalysisWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("ProfitabilityAnalysis");
  const tr = locale === "tr";
  const [grossRevenue, setGrossRevenue] = useState("12000");
  const [productCost, setProductCost] = useState("5000");
  const [adSpend, setAdSpend] = useState("2000");
  const [sessions, setSessions] = useState("1000");
  const [orders, setOrders] = useState("100");
  const [canceled, setCanceled] = useState("5");
  const [returned, setReturned] = useState("4");
  const [overlap, setOverlap] = useState("2");
  const [vat, setVat] = useState("20");
  const [commission, setCommission] = useState("10");
  const [discount, setDiscount] = useState("5");
  const [payment, setPayment] = useState("2");
  const [previousCvr, setPreviousCvr] = useState("2");
  const [oldContribution, setOldContribution] = useState("100");
  const [newContribution, setNewContribution] = useState("80");

  const result = useMemo(() => {
    try {
      return calculateProfitability({
        grossRevenue: Number(grossRevenue),
        productCost: Number(productCost),
        adSpend: Number(adSpend),
        sessions: Number(sessions),
        orders: Number(orders),
        canceledOrders: Number(canceled),
        returnedOrders: Number(returned),
        canceledAndReturnedOrders: Number(overlap),
        vatRate: Number(vat) / 100,
        commissionRate: Number(commission) / 100,
        discountRate: Number(discount) / 100,
        paymentRate: Number(payment) / 100,
      });
    } catch {
      return null;
    }
  }, [
    grossRevenue,
    productCost,
    adSpend,
    sessions,
    orders,
    canceled,
    returned,
    overlap,
    vat,
    commission,
    discount,
    payment,
  ]);

  const breakEven = useMemo(() => {
    try {
      return calculateBreakEvenCvr({
        previousCvr: Number(previousCvr) / 100,
        previousUnitContribution: Number(oldContribution),
        newUnitContribution: Number(newContribution),
      });
    } catch {
      return null;
    }
  }, [previousCvr, oldContribution, newContribution]);

  const currency = (value: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
      style: "decimal",
      maximumFractionDigits: 2,
    }).format(value);
  const percent = (value: number) =>
    new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(value);

  const csvExport = useMemo(() => {
    if (!result) return "";
    const profitAfterAds = result.contributionBeforeAds - Number(adSpend);
    return encodeCsv(
      [
        ["metric", "value"],
        ["revenue_ex_vat", result.revenueExVat.toFixed(2)],
        ["discount_amount", result.discountAmount.toFixed(2)],
        ["commission_cost", result.commissionCost.toFixed(2)],
        ["payment_cost", result.paymentCost.toFixed(2)],
        ["product_cost", Number(productCost).toFixed(2)],
        ["ad_spend", Number(adSpend).toFixed(2)],
        ["contribution_before_ads", result.contributionBeforeAds.toFixed(2)],
        ["profit_after_ads", profitAfterAds.toFixed(2)],
        ["poas", result.poas === null ? "" : result.poas.toFixed(4)],
        ["net_orders", String(result.netOrders)],
        ["net_cvr", result.netCvr.toFixed(6)],
      ],
      ",",
    );
  }, [adSpend, productCost, result]);

  const field = (label: string, value: string, set: (value: string) => void, suffix = "") => (
    <label className="calc-field">
      <span>{label}</span>
      {suffix ? (
        <span className="el-input-group">
          <input
            type="number"
            min="0"
            value={value}
            onChange={(event) => set(event.target.value)}
          />
          <span className="el-input-suffix" aria-hidden="true">
            {suffix}
          </span>
        </span>
      ) : (
        <input type="number" min="0" value={value} onChange={(event) => set(event.target.value)} />
      )}
    </label>
  );

  const breakEvenLabel = `${new Intl.NumberFormat(tr ? "tr-TR" : "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(1)}x`;

  const adSpendValue = Number(adSpend);
  const profitAfterAds = result ? result.contributionBeforeAds - adSpendValue : 0;

  return (
    <div className="gen-workspace ui-cockpit">
      <SectionCard title={t("inputs")} subtitle={t("overlapHint")}>
        <div className="field-grid">
          {field(t("revenue"), grossRevenue, setGrossRevenue)}
          {field(t("cost"), productCost, setProductCost)}
          {field(t("spend"), adSpend, setAdSpend)}
          {field(t("sessions"), sessions, setSessions)}
          {field(t("orders"), orders, setOrders)}
          {field(t("canceled"), canceled, setCanceled)}
          {field(t("returned"), returned, setReturned)}
          {field(t("overlap"), overlap, setOverlap)}
        </div>
      </SectionCard>

      <SectionCard title={t("assumptions")}>
        <div className="field-grid">
          {field(t("vat"), vat, setVat, "%")}
          {field(t("commission"), commission, setCommission, "%")}
          {field(t("discount"), discount, setDiscount, "%")}
          {field(t("payment"), payment, setPayment, "%")}
        </div>
      </SectionCard>

      <SectionCard
        title={t("results")}
        ariaLive="polite"
        actions={
          <ExportButton
            label={t("exportCsv")}
            filename="profitability-analysis.csv"
            content={csvExport}
            mimeType="text/csv;charset=utf-8"
            disabled={!result}
          />
        }
      >
        {result ? (
          <>
            <KpiGrid>
              <KpiCard
                label={t("contribution")}
                value={currency(result.contributionBeforeAds)}
                tone={result.contributionBeforeAds >= 0 ? "positive" : "negative"}
              />
              <KpiCard
                label={t("netProfit")}
                value={currency(profitAfterAds)}
                tone={profitAfterAds >= 0 ? "positive" : "negative"}
              />
              <KpiCard
                label={t("poas")}
                value={result.poas === null ? t("noPoas") : `${currency(result.poas)}x`}
                tone={result.poas === null ? "warning" : result.poas >= 1 ? "positive" : "negative"}
              />
              <KpiCard label={t("breakEven")} value={breakEvenLabel} />
              <KpiCard label={t("netOrders")} value={currency(result.netOrders)} />
              <KpiCard label={t("netCvr")} value={percent(result.netCvr)} />
            </KpiGrid>

            <h4 className="ui-card-title" style={{ marginTop: 18 }}>
              {t("chartTitle")}
            </h4>
            <BarBreakdown
              ariaLabel={t("chartTitle")}
              items={[
                {
                  id: "revenueExVat",
                  label: t("revenueExVat"),
                  value: result.revenueExVat,
                  formattedValue: currency(result.revenueExVat),
                  tone: "neutral",
                },
                {
                  id: "productCost",
                  label: t("cost"),
                  value: Number(productCost),
                  formattedValue: `-${currency(Number(productCost))}`,
                  tone: "warning",
                },
                {
                  id: "commissionCost",
                  label: t("commissionCost"),
                  value: result.commissionCost,
                  formattedValue: `-${currency(result.commissionCost)}`,
                  tone: "warning",
                },
                {
                  id: "paymentCost",
                  label: t("paymentCost"),
                  value: result.paymentCost,
                  formattedValue: `-${currency(result.paymentCost)}`,
                  tone: "warning",
                },
                {
                  id: "adSpend",
                  label: t("spend"),
                  value: adSpendValue,
                  formattedValue: `-${currency(adSpendValue)}`,
                  tone: "warning",
                },
                {
                  id: "netProfit",
                  label: t("netProfit"),
                  value: profitAfterAds,
                  formattedValue: currency(profitAfterAds),
                  tone: profitAfterAds >= 0 ? "positive" : "negative",
                },
              ]}
            />
          </>
        ) : (
          <AlertBanner tone="danger" role="alert">
            {t("invalid")}
          </AlertBanner>
        )}
      </SectionCard>

      <SectionCard title={t("breakEvenTitle")}>
        <div className="field-grid">
          {field(t("previousCvr"), previousCvr, setPreviousCvr, "%")}
          {field(t("oldUnit"), oldContribution, setOldContribution)}
          {field(t("newUnit"), newContribution, setNewContribution)}
        </div>
        <div style={{ marginTop: 12 }}>
          {breakEven ? (
            breakEven.reachable ? (
              <AlertBanner tone="success">
                {t("required")}: <strong>{percent(breakEven.requiredCvr!)}</strong>
              </AlertBanner>
            ) : (
              <AlertBanner tone="warning" role="alert">
                {t("unreachable")}
              </AlertBanner>
            )
          ) : (
            <AlertBanner tone="danger" role="alert">
              {t("invalid")}
            </AlertBanner>
          )}
        </div>
      </SectionCard>

      <MethodologyNote localText={t("local")} noteText={t("note")} />
    </div>
  );
}
