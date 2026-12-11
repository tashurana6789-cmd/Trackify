import axios from 'axios';
import React, { useEffect, useState } from 'react'

const SummaryCards = ({ transactions: propTransactions }) => {
  const [internalTransactions, setInternalTransactions] = useState([]);

  // Use props if passed from parent (Single Source of Truth), otherwise fetch internally
  useEffect(() => {
    if (!propTransactions) {
      axios.get("http://localhost:3000/transactions")
        .then((response) => {
          setInternalTransactions(response.data);
        })
        .catch((error) => {
          console.error("Error fetching summary data:", error);
        });
    }
  }, [propTransactions]);

  const activeTransactions = propTransactions || internalTransactions;

  const totalIncome = activeTransactions
    .filter((transaction) => transaction.type === "Income")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  const totalExpense = activeTransactions
    .filter((transaction) => transaction.type === "Expense")
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0);

  const balance = totalIncome - totalExpense;

  const formatCurrency = (num) => {
    return Number(num || 0).toLocaleString("en-IN");
  };

  return (
    <div className="summary-cards">
      <div className="summary-card income-card">
        <div className="card-header-row">
          <div className="card-title">TOTAL INCOME</div>
          <span className="card-icon income-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
          </span>
        </div>
        <h3>₹{formatCurrency(totalIncome)}</h3>
        <p className="card-subtext">Money received</p>
      </div>

      <div className="summary-card expense-card">
        <div className="card-header-row">
          <div className="card-title">TOTAL EXPENSE</div>
          <span className="card-icon expense-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <polyline points="19 12 12 19 5 12"></polyline>
            </svg>
          </span>
        </div>
        <h3>₹{formatCurrency(totalExpense)}</h3>
        <p className="card-subtext">Money spent</p>
      </div>

      <div className="summary-card balance-card">
        <div className="card-header-row">
          <div className="card-title">CURRENT BALANCE</div>
          <span className="card-icon balance-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2"></rect>
              <line x1="2" y1="10" x2="22" y2="10"></line>
            </svg>
          </span>
        </div>
        <h3 className={balance < 0 ? "negative-balance" : ""}>₹{formatCurrency(balance)}</h3>
        <p className="card-subtext">Available balance</p>
      </div>
    </div>
  );
};

export default SummaryCards
