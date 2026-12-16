import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import LoanEmiCalculator from './LoanEmiCalculator.jsx';
import './index.css';

const rootEl = document.getElementById('root');
if (rootEl) {
  ReactDOM.createRoot(rootEl).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

class LoanEmiElement extends HTMLElement {
  constructor() {
    super();
    this.container = document.createElement('div');
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    const baseStyle = document.createElement('style');
    baseStyle.textContent = `
      :host {
        display: block;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
    `;
    this.shadowRoot.appendChild(baseStyle);
    this.shadowRoot.appendChild(this.container);

    const amount = Number(this.getAttribute('default-amount')) || 500000;
    const rate = Number(this.getAttribute('default-rate')) || 8.5;
    const tenure = Number(this.getAttribute('default-tenure')) || 60;

    this.root = ReactDOM.createRoot(this.container);
    this.root.render(
      <LoanEmiCalculator
        defaultAmount={amount}
        defaultRate={rate}
        defaultTenure={tenure}
        inlineStyles={true}
      />
    );
  }

  disconnectedCallback() {
    if (this.root) {
      this.root.unmount();
    }
  }
}

if (!customElements.get('loan-emi-calculator')) {
  customElements.define('loan-emi-calculator', LoanEmiElement);
}
