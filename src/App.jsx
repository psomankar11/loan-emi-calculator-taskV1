import React from 'react';
import LoanEmiCalculator from './LoanEmiCalculator.jsx';

export default function App() {
  return (
    <main className="app-wrapper">
      <LoanEmiCalculator defaultAmount={500000} defaultRate={8.5} defaultTenure={60} />
    </main>
  );
}
