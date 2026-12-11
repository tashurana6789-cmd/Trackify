import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';
import TransactionForm from './Transaction.jsx/TransactionForm';
import TransactionList from './Transaction.jsx/TransactionList';
import SummaryCards from './Transaction.jsx/SummaryCards';
import AnalyticsCharts from './Transaction.jsx/AnalyticsCharts';

const App = () => {
  // Central transactions state (Single Source of Truth / Lifting State Up)
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Active view: 'dashboard' | 'transactions' | 'add'
  const [activeTab, setActiveTab] = useState('dashboard');

  // Currently editing transaction (null when not editing)
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Fetch transactions from json-server
  const fetchTransactions = useCallback(() => {
    setLoading(true);
    axios.get('http://localhost:3000/transactions')
      .then((response) => {
        setTransactions(response.data);
        setApiError(null);
      })
      .catch((error) => {
        console.error('Error fetching transactions:', error);
        setApiError('Unable to connect to json-server. Please run "npm run server" in your terminal.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  // Handler: after new transaction is added
  const handleTransactionAdded = (newTx) => {
    // Optimistically update state and re-fetch to ensure sync
    setTransactions((prev) => [newTx, ...prev]);
    setActiveTab('transactions');
  };

  // Handler: after a transaction is edited
  const handleTransactionUpdated = (updatedTx) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === updatedTx.id ? updatedTx : tx))
    );
    setEditingTransaction(null);
    setActiveTab('transactions');
  };

  // Handler: after a transaction is deleted
  const handleDeleteSuccess = (deletedId) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== deletedId));
  };

  // Handler: start editing
  const handleStartEdit = (tx) => {
    setEditingTransaction(tx);
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingTransaction(null);
  };

  return (
    <div className="app-container">
      {/* PROFESSIONAL TOP NAVIGATION BAR */}
      <nav className="top-navbar" aria-label="Main Navigation">
        <div className="nav-brand">
          <div className="brand-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
              <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
              <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
            </svg>
          </div>
          <div>
            <span className="brand-name">Expense Tracker</span>
            <span className="brand-badge">Portfolio Edition</span>
          </div>
        </div>

        <div className="nav-actions">
          <button
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📊 Dashboard
          </button>
          <button
            className={`nav-btn ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            📋 All Transactions
          </button>
          <button
            className={`nav-btn primary-nav-btn ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => setActiveTab('add')}
          >
            + Add Transaction
          </button>
        </div>
      </nav>

      {/* HEADER SECTION */}
      <header className="app-header">
        <div>
          <p className="app-small-title">PERSONAL FINANCE DASHBOARD</p>
          <h1>Expense Tracker</h1>
          <p className="app-subtitle">
            Manage your money with clarity. Track your income, monitor expenses, and achieve your financial goals.
          </p>
        </div>
      </header>

      {/* GLOBAL API SERVER WARNING (IF OFFLINE) */}
      {apiError && (
        <div className="server-notice" role="alert">
          <div className="notice-icon">💡</div>
          <div>
            <strong>Backend Connection Notice:</strong> {apiError}
            <div className="notice-hint">
              Terminal command: <code>npm run server</code> or <code>npx json-server --watch db.json --port 3000</code>
            </div>
          </div>
        </div>
      )}

      {/* ALWAYS SYNCHRONIZED SUMMARY KPI CARDS */}
      <SummaryCards transactions={transactions} />

      {/* QUICK VIEW TAB SELECTOR */}
      <div className="action-buttons">
        <button
          className={activeTab === 'dashboard' ? 'primary-btn' : 'secondary-btn'}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard Overview
        </button>

        <button
          className={activeTab === 'transactions' ? 'primary-btn' : 'secondary-btn'}
          onClick={() => setActiveTab('transactions')}
        >
          View Transactions ({transactions.length})
        </button>

        <button
          className={activeTab === 'add' ? 'primary-btn' : 'secondary-btn'}
          onClick={() => {
            setEditingTransaction(null);
            setActiveTab('add');
          }}
        >
          + Add Transaction
        </button>
      </div>

      {/* MAIN CONTENT AREA */}
      <main className="content-area">
        {/* VIEW 1: DASHBOARD OVERVIEW (CHARTS + RECENT TRANSACTIONS) */}
        {activeTab === 'dashboard' && (
          <div className="dashboard-view">
            <AnalyticsCharts transactions={transactions} />

            <div className="recent-transactions-preview">
              <div className="preview-header">
                <div>
                  <p className="section-label">LATEST ACTIVITY</p>
                  <h3>Recent Transactions</h3>
                </div>
                {transactions.length > 0 && (
                  <button
                    className="link-btn"
                    onClick={() => setActiveTab('transactions')}
                  >
                    View All {transactions.length} Transactions →
                  </button>
                )}
              </div>

              {transactions.length === 0 ? (
                <div className="empty-state-card">
                  <p>No recent activity. Start by adding your first transaction!</p>
                  <button
                    className="primary-btn"
                    style={{ marginTop: '12px' }}
                    onClick={() => setActiveTab('add')}
                  >
                    + Add First Transaction
                  </button>
                </div>
              ) : (
                <div className="preview-list">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="preview-item">
                      <div className="preview-item-left">
                        <span className={`type-dot ${tx.type === 'Income' ? 'income-dot' : 'expense-dot'}`}></span>
                        <div>
                          <strong>{tx.title}</strong>
                          <span className="preview-meta">{tx.category} • {tx.date}</span>
                        </div>
                      </div>
                      <div className="preview-item-right">
                        <span className={`amount ${tx.type === 'Income' ? 'income-amount' : 'expense-amount'}`}>
                          {tx.type === 'Income' ? '+' : '-'}₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 2: TRANSACTIONS LIST (WITH SEARCH, FILTERS, EDIT, DELETE) */}
        {activeTab === 'transactions' && (
          <TransactionList
            transactions={transactions}
            onDeleteSuccess={handleDeleteSuccess}
            onEdit={handleStartEdit}
          />
        )}

        {/* VIEW 3: ADD TRANSACTION FORM */}
        {activeTab === 'add' && (
          <TransactionForm
            onTransactionAdded={handleTransactionAdded}
          />
        )}
      </main>

      {/* EDIT TRANSACTION MODAL */}
      {editingTransaction && (
        <div className="modal-backdrop" onClick={handleCancelEdit}>
          <div
            className="edit-modal-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <TransactionForm
              editingTransaction={editingTransaction}
              onTransactionUpdated={handleTransactionUpdated}
              onCancelEdit={handleCancelEdit}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;