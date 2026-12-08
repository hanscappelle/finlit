import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const start = html.indexOf("        const parseDate =");
const end = html.indexOf("        function hasLoanTerms", start);
assert.ok(start >= 0 && end > start, "Investment calculation not found");
const forecastStart = html.indexOf("        function hasForecast");
const forecastEnd = html.indexOf("        function impliedLoanRate", forecastStart);
assert.ok(forecastStart >= 0 && forecastEnd > forecastStart, "Forecast calculation not found");
const { investmentValuationsError, latestInvestmentValuation, estimatedInvestmentValue } = runInNewContext(
  `${html.slice(start, end)}\n${html.slice(forecastStart, forecastEnd)}; ({ investmentValuationsError, latestInvestmentValuation, estimatedInvestmentValue })`,
);

test("kiest de recentste waarde ongeacht de invoervolgorde", () => {
  const entry = { valuations: [{ date: "2024-06-01", amount: 1500 }, { date: "2024-01-01", amount: 1000 }], forecastRate: 10 };
  assert.equal(latestInvestmentValuation(entry).amount, 1500);
  assert.equal(estimatedInvestmentValue(entry, "2024-06-01"), 1500);
  assert.equal(estimatedInvestmentValue(entry, "2024-05-01"), null);
});

test("berekent rendement per dag en periodieke inleg vanaf de waardedatum", () => {
  const entry = { valuations: [{ date: "2023-01-31", amount: 1000 }], forecastRate: 10, monthlyContribution: 100 };
  const expected = 1000 * 1.1 ** (59 / 365) + 100 * 1.1 ** (31 / 365) + 100;
  assert.ok(Math.abs(estimatedInvestmentValue(entry, "2023-03-31") - expected) < 1e-8);
  assert.equal(estimatedInvestmentValue({ ...entry, forecastRate: undefined }, "2023-03-31"), 1200);
  assert.equal(estimatedInvestmentValue({ ...entry, group: "Spaarrekening", rate: 0, forecastRate: 10 }, "2023-03-31"), 1200);
});

test("laat de schatting weg voor oudere waardes zonder datum", () => {
  assert.equal(estimatedInvestmentValue({ amount: 500 }, "2024-01-01"), null);
});

test("toont alleen een schatting bij ingevulde inleg of prognose", () => {
  const entry = { valuations: [{ date: "2024-01-01", amount: 1000 }] };
  assert.equal(estimatedInvestmentValue(entry, "2024-02-01"), null);
  assert.equal(estimatedInvestmentValue({ ...entry, rate: 10 }, "2024-02-01"), null);
  assert.equal(estimatedInvestmentValue({ ...entry, monthlyContribution: 100 }, "2024-02-01"), 1100);
  assert.equal(estimatedInvestmentValue({ ...entry, monthlyContribution: 0 }, "2024-02-01"), 1000);
  assert.equal(estimatedInvestmentValue({ ...entry, forecastRate: 0 }, "2024-02-01"), 1000);
  assert.equal(estimatedInvestmentValue({ ...entry, group: "Spaarrekening", rate: 0 }, "2024-02-01"), 1000);
  assert.ok(estimatedInvestmentValue({ ...entry, forecastRate: 10 }, "2024-02-01") > 1000);
});

test("verwerpt ongeldige en dubbele waardedatums", () => {
  assert.ok(investmentValuationsError([{ date: "2024-02-30", amount: 100 }]));
  assert.ok(investmentValuationsError([{ date: "2024-02-29", amount: 100 }, { date: "2024-02-29", amount: 200 }]));
  assert.ok(investmentValuationsError([{ date: "2024-02-29", amount: -1 }]));
  assert.equal(investmentValuationsError([{ date: "2024-02-29", amount: 0 }]), "");
});
