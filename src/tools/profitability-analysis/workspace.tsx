"use client";
import { useMemo, useState } from "react";
import { calculateBreakEvenCvr, calculateProfitability } from "./logic.ts";

export function ProfitabilityAnalysisWorkspace({ locale }: { locale: "en" | "tr" }) {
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
  const t = tr
    ? {
        inputs: "Kampanya verileri",
        revenue: "Liste fiyatı toplamı (KDV dahil)",
        cost: "Ürün maliyeti toplamı",
        spend: "Reklam harcaması",
        sessions: "Oturum",
        orders: "Sipariş",
        canceled: "İptal edilen sipariş",
        returned: "İade edilen sipariş",
        overlap: "Hem iptal hem iade olan sipariş",
        assumptions: "Maliyet varsayımları",
        vat: "KDV (%)",
        commission: "Komisyon (%)",
        discount: "İndirim (%)",
        payment: "Ödeme maliyeti (%)",
        contribution: "Reklam öncesi katkı kârı",
        poas: "Gerçek ROAS (POAS)",
        breakEven: "Başabaş POAS",
        netOrders: "Net sipariş",
        netCvr: "Net CVR",
        noPoas: "Reklam harcaması sıfır olduğu için POAS hesaplanamaz.",
        breakEvenTitle: "Kampanya başabaş CVR",
        previousCvr: "Eski CVR (%)",
        oldUnit: "Eski birim katkı",
        newUnit: "Yeni birim katkı",
        required: "Gereken CVR",
        unreachable:
          "Yeni birim katkı sıfır/negatif veya gereken CVR %100'ü aşıyor. Başabaş CVR mümkün değil.",
        invalid: "Girdileri kontrol et. Sayılar geçerli ve sipariş sayıları tutarlı olmalı.",
        local: "Hesaplamalar tarayıcında yapılır. Girdiler sunucuya gönderilmez.",
        note: "Varsayım: liste fiyatı toplamı KDV dahil ve indirim öncesidir. Komisyon ve ödeme maliyeti, indirim sonrası tahsilat üzerinden hesaplanır. İptal ve iade sayıları yalnızca net sipariş ve net CVR metriklerini etkiler; ciro ve ürün maliyetinden otomatik düşülmez.",
        overlapHint:
          "Hem iptal hem iade olarak sayılan siparişleri burada belirt. Bu sayı net sipariş hesabında bir kez geri eklenir.",
      }
    : {
        inputs: "Campaign inputs",
        revenue: "List-price revenue total (incl. VAT)",
        cost: "Total product cost",
        spend: "Ad spend",
        sessions: "Sessions",
        orders: "Orders",
        canceled: "Canceled orders",
        returned: "Returned orders",
        overlap: "Orders both canceled and returned",
        assumptions: "Cost assumptions",
        vat: "VAT (%)",
        commission: "Commission (%)",
        discount: "Discount (%)",
        payment: "Payment cost (%)",
        contribution: "Contribution profit before ads",
        poas: "Actual ROAS (POAS)",
        breakEven: "Break-even POAS",
        netOrders: "Net orders",
        netCvr: "Net CVR",
        noPoas: "POAS cannot be calculated because ad spend is zero.",
        breakEvenTitle: "Campaign break-even CVR",
        previousCvr: "Previous CVR (%)",
        oldUnit: "Previous unit contribution",
        newUnit: "New unit contribution",
        required: "Required CVR",
        unreachable:
          "New unit contribution is zero/negative or required CVR exceeds 100%. Break-even CVR is unreachable.",
        invalid: "Check your inputs. Values must be valid and order counts consistent.",
        local: "Calculations run in your browser. Inputs are not sent to a server.",
        note: "Assumption: list-price revenue includes VAT and is before discounts. Commission and payment costs are calculated on collected revenue after discounts. Canceled and returned orders adjust net orders and net CVR only; they are not automatically deducted from revenue or product cost.",
        overlapHint:
          "Enter orders counted as both canceled and returned. They are added back once in the net-order calculation.",
      };

  const field = (label: string, value: string, set: (value: string) => void, suffix = "") => (
    <label className="calc-field">
      <span>{label}</span>
      <input type="number" min="0" value={value} onChange={(event) => set(event.target.value)} />
      {suffix ? <small>{suffix}</small> : null}
    </label>
  );

  return (
    <div className="gen-workspace">
      <section className="workspace-card">
        <h3>{t.inputs}</h3>
        <div className="field-grid">
          {field(t.revenue, grossRevenue, setGrossRevenue)}
          {field(t.cost, productCost, setProductCost)}
          {field(t.spend, adSpend, setAdSpend)}
          {field(t.sessions, sessions, setSessions)}
          {field(t.orders, orders, setOrders)}
          {field(t.canceled, canceled, setCanceled)}
          {field(t.returned, returned, setReturned)}
          {field(t.overlap, overlap, setOverlap)}
        </div>
        <p className="workspace-note">{t.overlapHint}</p>
      </section>
      <section className="workspace-card">
        <h3>{t.assumptions}</h3>
        <div className="field-grid">
          {field(t.vat, vat, setVat, "%")}
          {field(t.commission, commission, setCommission, "%")}
          {field(t.discount, discount, setDiscount, "%")}
          {field(t.payment, payment, setPayment, "%")}
        </div>
      </section>
      <section className="workspace-card">
        <h3>{tr ? "Sonuçlar" : "Results"}</h3>
        {result ? (
          <div className="field-grid">
            <div>
              <span>{t.contribution}</span>
              <strong>{currency(result.contributionBeforeAds)}</strong>
            </div>
            <div>
              <span>{t.poas}</span>
              <strong>{result.poas === null ? t.noPoas : `${currency(result.poas)}x`}</strong>
            </div>
            <div>
              <span>{t.breakEven}</span>
              <strong>1.00x</strong>
            </div>
            <div>
              <span>{t.netOrders}</span>
              <strong>{currency(result.netOrders)}</strong>
            </div>
            <div>
              <span>{t.netCvr}</span>
              <strong>{percent(result.netCvr)}</strong>
            </div>
            <div>
              <span>{tr ? "KDV hariç satış" : "Revenue excluding VAT"}</span>
              <strong>{currency(result.revenueExVat)}</strong>
            </div>
            <div>
              <span>{tr ? "İndirim tutarı" : "Discount amount"}</span>
              <strong>{currency(result.discountAmount)}</strong>
            </div>
            <div>
              <span>{tr ? "Komisyon maliyeti" : "Commission cost"}</span>
              <strong>{currency(result.commissionCost)}</strong>
            </div>
            <div>
              <span>{tr ? "Ödeme maliyeti" : "Payment cost"}</span>
              <strong>{currency(result.paymentCost)}</strong>
            </div>
          </div>
        ) : (
          <p role="alert">{t.invalid}</p>
        )}
      </section>
      <section className="workspace-card">
        <h3>{t.breakEvenTitle}</h3>
        <div className="field-grid">
          {field(t.previousCvr, previousCvr, setPreviousCvr, "%")}
          {field(t.oldUnit, oldContribution, setOldContribution)}
          {field(t.newUnit, newContribution, setNewContribution)}
        </div>
        <p>
          {breakEven
            ? breakEven.reachable
              ? `${t.required}: ${percent(breakEven.requiredCvr!)}`
              : t.unreachable
            : t.invalid}
        </p>
      </section>
      <p className="workspace-note">{t.note}</p>
      <p className="workspace-note">{t.local}</p>
    </div>
  );
}
