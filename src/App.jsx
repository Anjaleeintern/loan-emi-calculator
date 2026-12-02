import { useState } from "react";
import "./App.css";

const DEFAULT_AMOUNT = "500000";
const DEFAULT_RATE = "10";
const DEFAULT_TENURE = "5";

const AMOUNT_MIN = 10000;
const AMOUNT_MAX = 10000000;
const AMOUNT_STEP = 5000;

const RATE_MIN = 0;
const RATE_MAX = 100;
const RATE_STEP = 0.1;

const TENURE_MIN = 1;
const TENURE_MAX = 30;
const TENURE_STEP = 1;

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function formatCurrency(value) {
  const normalized = Math.abs(value) < 1e-9 ? 0 : value;
  return currencyFormatter.format(normalized);
}

function getSliderProps(rawValue, min, max) {
  const numeric = Number.isFinite(rawValue) ? rawValue : min;
  const clamped = Math.min(Math.max(numeric, min), max);
  const progress = ((clamped - min) / (max - min)) * 100;
  return {
    value: clamped,
    style: { "--slider-progress": `${progress}%` },
  };
}

function App() {
  const [amount, setAmount] = useState(DEFAULT_AMOUNT);
  const [rate, setRate] = useState(DEFAULT_RATE);
  const [tenure, setTenure] = useState(DEFAULT_TENURE);

  const loanAmount = Number(amount);
  const interestRate = Number(rate);
  const years = Number(tenure);

  const isAmountValid =
    amount.trim() !== "" && Number.isFinite(loanAmount) && loanAmount > 0;
  const isRateValid =
    rate.trim() !== "" &&
    Number.isFinite(interestRate) &&
    interestRate >= 0 &&
    interestRate <= 100;
  const isTenureValid =
    tenure.trim() !== "" &&
    Number.isFinite(years) &&
    years > 0 &&
    years <= 30;

  const valid = isAmountValid && isRateValid && isTenureValid;

  let emi = 0;
  let totalPayment = 0;
  let totalInterest = 0;

  if (valid) {
    const monthlyRate = interestRate / 12 / 100;
    const months = years * 12;

    if (monthlyRate === 0) {
      emi = loanAmount / months;
    } else {
      const power = Math.pow(1 + monthlyRate, months);
      emi = (loanAmount * monthlyRate * power) / (power - 1);
    }

    totalPayment = emi * months;
    totalInterest = Math.max(0, totalPayment - loanAmount);
  }

  const principalPercent =
    valid && totalPayment > 0
      ? Math.min(100, Math.max(0, (loanAmount / totalPayment) * 100))
      : 0;
  const interestPercent = valid && totalPayment > 0 ? 100 - principalPercent : 0;

  const amountSlider = getSliderProps(
    amount.trim() === "" ? AMOUNT_MIN : loanAmount,
    AMOUNT_MIN,
    AMOUNT_MAX
  );
  const rateSlider = getSliderProps(
    rate.trim() === "" ? RATE_MIN : interestRate,
    RATE_MIN,
    RATE_MAX
  );
  const tenureSlider = getSliderProps(
    tenure.trim() === "" ? TENURE_MIN : years,
    TENURE_MIN,
    TENURE_MAX
  );

  const isDefault =
    amount === DEFAULT_AMOUNT &&
    rate === DEFAULT_RATE &&
    tenure === DEFAULT_TENURE;

  const handleReset = () => {
    setAmount(DEFAULT_AMOUNT);
    setRate(DEFAULT_RATE);
    setTenure(DEFAULT_TENURE);
  };

  return (
    <div className="page">
      <main className="dashboard">
        <header className="dashboard-header">
          <div>
            <h1>Loan EMI Calculator</h1>
            <p className="subtitle">
              Plan your monthly installments and total loan repayment
            </p>
          </div>
          <button
            type="button"
            className="reset-btn"
            onClick={handleReset}
            disabled={isDefault}
          >
            Reset
          </button>
        </header>

        <div className="dashboard-grid">
          <section className="panel inputs-panel" aria-label="Loan parameters">
            <div className="input-group">
              <div className="input-header">
                <label htmlFor="loan-amount">Loan Amount</label>
                <div
                  className={`number-field ${!isAmountValid ? "is-invalid" : ""}`}
                >
                  <span className="unit prefix" aria-hidden="true">
                    ₹
                  </span>
                  <input
                    id="loan-amount"
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="500000"
                    aria-invalid={!isAmountValid}
                  />
                </div>
              </div>
              <input
                type="range"
                className="range-slider"
                aria-label="Loan Amount slider"
                min={AMOUNT_MIN}
                max={AMOUNT_MAX}
                step={AMOUNT_STEP}
                value={amountSlider.value}
                style={amountSlider.style}
                onChange={(e) => setAmount(e.target.value)}
              />
              <div className="range-scale">
                <span>₹10K</span>
                <span>₹1Cr</span>
              </div>
            </div>

            <div className="input-group">
              <div className="input-header">
                <label htmlFor="interest-rate">Annual Interest Rate</label>
                <div
                  className={`number-field ${!isRateValid ? "is-invalid" : ""}`}
                >
                  <input
                    id="interest-rate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    placeholder="10"
                    aria-invalid={!isRateValid}
                  />
                  <span className="unit suffix" aria-hidden="true">
                    %
                  </span>
                </div>
              </div>
              <input
                type="range"
                className="range-slider"
                aria-label="Annual Interest Rate slider"
                min={RATE_MIN}
                max={RATE_MAX}
                step={RATE_STEP}
                value={rateSlider.value}
                style={rateSlider.style}
                onChange={(e) => setRate(e.target.value)}
              />
              <div className="range-scale">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            <div className="input-group">
              <div className="input-header">
                <label htmlFor="loan-tenure">Loan Tenure</label>
                <div
                  className={`number-field ${!isTenureValid ? "is-invalid" : ""}`}
                >
                  <input
                    id="loan-tenure"
                    type="number"
                    min="1"
                    max="30"
                    value={tenure}
                    onChange={(e) => setTenure(e.target.value)}
                    placeholder="5"
                    aria-invalid={!isTenureValid}
                  />
                  <span className="unit suffix" aria-hidden="true">
                    Yrs
                  </span>
                </div>
              </div>
              <input
                type="range"
                className="range-slider"
                aria-label="Loan Tenure slider"
                min={TENURE_MIN}
                max={TENURE_MAX}
                step={TENURE_STEP}
                value={tenureSlider.value}
                style={tenureSlider.style}
                onChange={(e) => setTenure(e.target.value)}
              />
              <div className="range-scale">
                <span>1 Yr</span>
                <span>30 Yrs</span>
              </div>
            </div>

            <div className="validation-slot" role="status" aria-live="polite">
              {!valid && (
                <p className="error">
                  Please enter a valid loan amount, interest rate (0–100%) and
                  tenure (1–30 years).
                </p>
              )}
            </div>
          </section>

          <section
            className="panel summary-panel"
            aria-label="Repayment summary"
          >
            <div className="emi-hero">
              <span className="emi-label">Monthly EMI</span>
              <h2 className="emi-value">
                {valid ? formatCurrency(emi) : "—"}
              </h2>
              <span className="emi-meta">
                {valid
                  ? `${Math.round(years * 12)} monthly installments at ${interestRate}% p.a.`
                  : "Enter valid loan details to view EMI"}
              </span>
            </div>

            <div className="metrics-grid">
              <div className="metric-card">
                <span className="metric-label">Principal Amount</span>
                <strong className="metric-value">
                  {valid ? formatCurrency(loanAmount) : "—"}
                </strong>
              </div>

              <div className="metric-card">
                <span className="metric-label">Total Interest</span>
                <strong className="metric-value">
                  {valid ? formatCurrency(totalInterest) : "—"}
                </strong>
              </div>

              <div className="metric-card metric-card-wide">
                <span className="metric-label">Total Repayment</span>
                <strong className="metric-value metric-value-total">
                  {valid ? formatCurrency(totalPayment) : "—"}
                </strong>
              </div>
            </div>

            <div className="breakdown">
              <div className="breakdown-header">
                <span className="breakdown-title">
                  Principal vs. Interest Breakdown
                </span>
              </div>

              <div
                className="breakdown-bar"
                role="img"
                aria-label={
                  valid
                    ? `Principal ${principalPercent.toFixed(1)} percent, Total Interest ${interestPercent.toFixed(1)} percent`
                    : "Breakdown unavailable"
                }
              >
                <div
                  className="bar-segment bar-principal"
                  style={{ width: `${principalPercent}%` }}
                />
                <div
                  className="bar-segment bar-interest"
                  style={{ width: `${interestPercent}%` }}
                />
              </div>

              <div className="breakdown-legend">
                <div className="legend-item">
                  <span className="legend-label">
                    <span
                      className="legend-dot dot-principal"
                      aria-hidden="true"
                    />
                    Principal
                  </span>
                  <span className="legend-value">
                    {valid ? `${principalPercent.toFixed(1)}%` : "—"}
                  </span>
                </div>

                <div className="legend-item">
                  <span className="legend-label">
                    <span
                      className="legend-dot dot-interest"
                      aria-hidden="true"
                    />
                    Total Interest
                  </span>
                  <span className="legend-value">
                    {valid ? `${interestPercent.toFixed(1)}%` : "—"}
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
