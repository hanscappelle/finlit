import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("        const parseDate =");
const end = html.indexOf("        const monthKey", start);
assert.ok(start >= 0 && end > start, "Loan calculation not found");
const rateStart = html.indexOf("        function impliedLoanRate");
const rateEnd = html.indexOf("        function updateSuggestedRate", rateStart);
assert.ok(rateStart >= 0 && rateEnd > rateStart, "Loan rate calculation not found");
const { loanBalance, loanDurationLabel, loanPaymentScheduleError, impliedLoanRate } = runInNewContext(
  `${html.slice(start, end)}\n${html.slice(rateStart, rateEnd)}; ({ loanBalance, loanDurationLabel, loanPaymentScheduleError, impliedLoanRate })`,
);

test("berekent het saldo vanaf de begindatum per volledige maand", () => {
  const loan = { initialAmount: 10000, startDate: "2024-01-31", monthlyPayment: 100, amount: 1 };
  assert.equal(loanBalance(loan, "2024-01-30"), 10000);
  assert.equal(loanBalance(loan, "2024-02-28"), 10000);
  assert.equal(loanBalance(loan, "2024-02-29"), 9900);
  assert.equal(loanBalance(loan, "2024-03-30"), 9900);
  assert.equal(loanBalance(loan, "2024-03-31"), 9800);
});

test("respecteert nulaflossing, restbedrag en een ondergrens van nul", () => {
  assert.equal(loanBalance({ initialAmount: 1000, startDate: "2024-01-01", monthlyPayment: 0 }, "2025-01-01"), 1000);
  assert.equal(loanBalance({ initialAmount: 1000, startDate: "2024-01-01", monthlyPayment: 200, residual: 300 }, "2025-01-01"), 300);
  assert.equal(loanBalance({ initialAmount: 1000, startDate: "2024-01-01", monthlyPayment: 200 }, "2025-01-01"), 0);
});

test("behoudt de oude saldoberekening bij ontbrekende leninggegevens", () => {
  assert.equal(loanBalance({ amount: 1000, balanceDate: "2024-01-31", monthlyPayment: 100 }, "2024-02-29"), 900);
  assert.equal(loanBalance({ amount: 1000, monthlyPayment: 100 }, "2024-02-29"), 1000);
});

test("telt maandelijks rente bij en trekt daarna de volledige betaling af", () => {
  const loan = { initialAmount: 10000, startDate: "2024-01-01", monthlyPayment: 120, rate: 12 };
  assert.equal(loanBalance(loan, "2024-02-01"), 9980);
  assert.equal(loanBalance(loan, "2024-03-01"), 9959.8);
  assert.equal(loanBalance({ ...loan, monthlyPayment: 0 }, "2024-03-01"), 10201);
  assert.equal(loanDurationLabel({ ...loan, monthlyPayment: 100 }, "2024-02-01"), "Aflossing ontoereikend");
});

test("vervangt de gewone betalingen door de eerste en laatste betaling", () => {
  const loan = { initialAmount: 1000, startDate: "2024-01-01", date: "2024-04-15", monthlyPayment: 100, rate: 12, firstPayment: 250, lastPayment: 400 };
  assert.equal(loanBalance(loan, "2024-02-01"), 760);
  assert.equal(loanBalance(loan, "2024-04-01"), 667.6);
  assert.equal(loanBalance(loan, "2024-04-14"), 667.6);
  assert.equal(loanBalance(loan, "2024-04-15"), 274.28);
  assert.equal(loanBalance(loan, "2025-01-01"), 274.28);
});

test("controleert de einddatum en samenvallende afwijkende betalingen", () => {
  const loan = { initialAmount: 1000, startDate: "2024-01-31", monthlyPayment: 100, lastPayment: 200 };
  assert.ok(loanPaymentScheduleError(loan));
  assert.ok(loanPaymentScheduleError({ ...loan, date: "2024-02-28" }));
  assert.ok(loanPaymentScheduleError({ ...loan, date: "2024-02-29", firstPayment: 200 }));
  assert.equal(loanPaymentScheduleError({ ...loan, date: "2024-03-01", firstPayment: 200 }), "");
});

test("stelt nominale jaarrente voor met afwijkende betalingen", () => {
  const rate = impliedLoanRate(1000, 100, 0, "2024-01-01", "2024-04-01", 450, 450);
  assert.equal(rate, 0);
  const nominal = impliedLoanRate(1000, 100, 0, "2024-01-01", "2024-04-01", 450, 500);
  assert.ok(nominal > 0);
  assert.ok(Math.abs(loanBalance({ initialAmount: 1000, startDate: "2024-01-01", date: "2024-04-01", monthlyPayment: 100, firstPayment: 450, lastPayment: 500, rate: nominal }, "2024-04-01")) < 0.1);
});
