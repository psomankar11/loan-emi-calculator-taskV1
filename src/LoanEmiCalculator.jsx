import React, { useState, useMemo } from 'react';

const MAX_AMOUNT = 1000000000;
const MAX_RATE = 100;

export default function LoanEmiCalculator({
  defaultAmount = 500000,
  defaultRate = 8.5,
  defaultTenure = 60,
  currency = '₹',
  inlineStyles = false,
}) {
  const [amount, setAmount] = useState(String(defaultAmount));
  const [rate, setRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenure));
  const [tenureType, setTenureType] = useState('months');

  const validation = useMemo(() => {
    const errors = {};
    const p = parseFloat(amount);
    const r = parseFloat(rate);
    const t = parseFloat(tenure);

    if (!amount.trim() || Number.isNaN(p) || p <= 0) {
      errors.amount = 'Enter a loan amount greater than 0.';
    } else if (p > MAX_AMOUNT) {
      errors.amount = 'Loan amount cannot exceed 1,000,000,000.';
    }

    if (!rate.trim() || Number.isNaN(r) || r < 0) {
      errors.rate = 'Enter a valid interest rate (0% or higher).';
    } else if (r > MAX_RATE) {
      errors.rate = 'Interest rate cannot exceed 100%.';
    }

    if (!tenure.trim() || Number.isNaN(t) || t <= 0 || !Number.isInteger(t)) {
      errors.tenure = 'Enter a whole number for tenure.';
    } else {
      const maxTenure = tenureType === 'years' ? 40 : 480;
      if (t > maxTenure) {
        errors.tenure = `Tenure cannot exceed ${maxTenure} ${tenureType}.`;
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }, [amount, rate, tenure, tenureType]);

  const results = useMemo(() => {
    if (!validation.isValid) return null;

    const principal = parseFloat(amount);
    const annualRate = parseFloat(rate);
    const rawTenure = parseInt(tenure, 10);
    const months = tenureType === 'years' ? rawTenure * 12 : rawTenure;

    if (annualRate === 0) {
      return {
        emi: principal / months,
        totalInterest: 0,
        totalPayment: principal,
        principalPercent: 100,
        interestPercent: 0,
      };
    }

    const monthlyRate = annualRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, months);
    const emi = (principal * monthlyRate * factor) / (factor - 1);
    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    return {
      emi,
      totalInterest,
      totalPayment,
      principalPercent: (principal / totalPayment) * 100,
      interestPercent: (totalInterest / totalPayment) * 100,
    };
  }, [amount, rate, tenure, tenureType, validation]);

  const formatMoney = (val) =>
    `${currency}${val.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const styles = inlineStyles
    ? {
        card: {
          maxWidth: '460px',
          margin: '0 auto',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 10px 25px rgba(15, 23, 42, 0.08)',
          border: '1px solid #e2e8f0',
          color: '#0f172a',
        },
        header: { marginBottom: '20px' },
        title: { margin: 0, fontSize: '1.35rem', fontWeight: 700, color: '#0f172a' },
        subtitle: { margin: '4px 0 0', fontSize: '0.875rem', color: '#64748b' },
        field: { marginBottom: '16px' },
        labelRow: {
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '6px',
          fontSize: '0.875rem',
          fontWeight: 600,
        },
        input: {
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid #cbd5e1',
          fontSize: '1rem',
        },
        error: { color: '#dc2626', fontSize: '0.78rem', marginTop: '4px' },
        resultsBox: {
          marginTop: '20px',
          padding: '16px',
          background: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #e2e8f0',
        },
        emiRow: {
          textAlign: 'center',
          paddingBottom: '12px',
          borderBottom: '1px solid #e2e8f0',
          marginBottom: '12px',
        },
        emiLabel: {
          fontSize: '0.8rem',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          color: '#64748b',
        },
        emiValue: {
          fontSize: '1.75rem',
          fontWeight: 800,
          color: '#2563eb',
          marginTop: '4px',
        },
        grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
        statLabel: { fontSize: '0.78rem', color: '#64748b' },
        statVal: { fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' },
      }
    : {};

  return (
    <section className="emi-card" style={styles.card} aria-label="Loan EMI Calculator">
      <header className="emi-header" style={styles.header}>
        <h2 className="emi-title" style={styles.title}>Loan EMI Calculator</h2>
        <p className="emi-subtitle" style={styles.subtitle}>
          Calculate your monthly installment and total interest payable
        </p>
      </header>

      <div className="emi-form">
        <div className="emi-field" style={styles.field}>
          <div className="emi-label-row" style={styles.labelRow}>
            <label htmlFor="emi-amount">Loan Amount ({currency})</label>
          </div>
          <input
            id="emi-amount"
            type="number"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`emi-input ${validation.errors.amount ? 'has-error' : ''}`}
            style={styles.input}
            placeholder="500000"
          />
          {validation.errors.amount && (
            <p className="emi-error" style={styles.error} role="alert">
              {validation.errors.amount}
            </p>
          )}
        </div>

        <div className="emi-field" style={styles.field}>
          <div className="emi-label-row" style={styles.labelRow}>
            <label htmlFor="emi-rate">Annual Interest Rate (%)</label>
          </div>
          <input
            id="emi-rate"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className={`emi-input ${validation.errors.rate ? 'has-error' : ''}`}
            style={styles.input}
            placeholder="8.5"
          />
          {validation.errors.rate && (
            <p className="emi-error" style={styles.error} role="alert">
              {validation.errors.rate}
            </p>
          )}
        </div>

        <div className="emi-field" style={styles.field}>
          <div className="emi-label-row" style={styles.labelRow}>
            <label htmlFor="emi-tenure">Loan Tenure</label>
            <div className="tenure-toggle">
              <button
                type="button"
                className={tenureType === 'months' ? 'active' : ''}
                onClick={() => setTenureType('months')}
              >
                Months
              </button>
              <button
                type="button"
                className={tenureType === 'years' ? 'active' : ''}
                onClick={() => setTenureType('years')}
              >
                Years
              </button>
            </div>
          </div>
          <input
            id="emi-tenure"
            type="number"
            min="1"
            step="1"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
            className={`emi-input ${validation.errors.tenure ? 'has-error' : ''}`}
            style={styles.input}
            placeholder={tenureType === 'months' ? '60' : '5'}
          />
          {validation.errors.tenure && (
            <p className="emi-error" style={styles.error} role="alert">
              {validation.errors.tenure}
            </p>
          )}
        </div>
      </div>

      {results ? (
        <div className="emi-results" style={styles.resultsBox} aria-live="polite">
          <div className="emi-primary" style={styles.emiRow}>
            <span className="emi-result-label" style={styles.emiLabel}>Monthly EMI</span>
            <div className="emi-result-value" style={styles.emiValue}>
              {formatMoney(results.emi)}
            </div>
          </div>

          <div className="emi-breakdown-bar" title="Principal vs Interest Ratio">
            <div
              className="bar-principal"
              style={{ width: `${results.principalPercent}%` }}
            />
            <div
              className="bar-interest"
              style={{ width: `${results.interestPercent}%` }}
            />
          </div>

          <div className="emi-stats-grid" style={styles.grid}>
            <div className="emi-stat">
              <span className="stat-label" style={styles.statLabel}>Total Interest</span>
              <div className="stat-value interest-text" style={styles.statVal}>
                {formatMoney(results.totalInterest)}
              </div>
            </div>
            <div className="emi-stat">
              <span className="stat-label" style={styles.statLabel}>Total Payment</span>
              <div className="stat-value" style={styles.statVal}>
                {formatMoney(results.totalPayment)}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="emi-placeholder">
          Fix the input errors above to view your EMI breakdown.
        </div>
      )}
    </section>
  );
}
