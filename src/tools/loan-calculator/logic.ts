export function loanResult(amount: number, monthlyRatePercent: number, months: number) {
  const rate = monthlyRatePercent / 100;
  const monthlyPayment =
    rate === 0 ? amount / months : (amount * rate) / (1 - Math.pow(1 + rate, -months));
  const totalPayment = monthlyPayment * months;
  return { monthlyPayment, totalPayment, totalInterest: totalPayment - amount };
}
