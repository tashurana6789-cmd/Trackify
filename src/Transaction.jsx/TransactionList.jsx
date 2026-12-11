import axios from 'axios';
import React, { useEffect, useState } from 'react';

const TransactionList = ({
  transactions: propTransactions,
  onDeleteSuccess,
  onEdit
}) => {
  const [internalTransactions, setInternalTransactions] = useState([]);
  const [loading, setLoading] = useState(!propTransactions);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [typeFilter, setTypeFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Delete confirmation modal state
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch internally if not passed as prop
  useEffect(() => {
    if (!propTransactions) {
      setLoading(true);
      axios.get('http://localhost:3000/transactions')
        .then((response) => {
          setInternalTransactions(response.data);
          setError(null);
        })
        .catch((err) => {
          console.error('Error fetching transactions:', err);
          setError('Could not connect to JSON-Server. Make sure it is running on port 3000.');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [propTransactions]);

  const allTransactions = propTransactions || internalTransactions;

  // Execute deletion after modal confirmation
  const confirmDelete = () => {
    if (!pendingDelete) return;

    setIsDeleting(true);
    axios.delete(`http://localhost:3000/transactions/${pendingDelete.id}`)
      .then(() => {
        if (!propTransactions) {
          setInternalTransactions((prev) =>
            prev.filter((item) => item.id !== pendingDelete.id)
          );
        }
        if (onDeleteSuccess) {
          onDeleteSuccess(pendingDelete.id);
        }
        setPendingDelete(null);
      })
      .catch((err) => {
        console.error('Error deleting transaction:', err);
        alert('Failed to delete transaction. Please try again.');
      })
      .finally(() => {
        setIsDeleting(false);
      });
  };

  // Filter and search logic
  const filteredTransactions = allTransactions.filter((transaction) => {
    // 1. Type match
    const matchesType =
      typeFilter === 'All' || transaction.type === typeFilter;

    // 2. Category match
    const matchesCategory =
      categoryFilter === 'All' || transaction.category === categoryFilter;

    // 3. Search query match
    const matchesSearch =
      !searchQuery.trim() ||
      (transaction.title &&
        transaction.title.toLowerCase().includes(searchQuery.toLowerCase().trim()));

    return matchesType && matchesCategory && matchesSearch;
  });

  // Extract unique categories available in current transactions
  const availableCategories = Array.from(
    new Set(allTransactions.map((t) => t.category).filter(Boolean))
  );

  const formatCurrency = (val) => {
    return Number(val || 0).toLocaleString('en-IN');
  };

  return (
    <div className="transactions-section">
      <div className="transactions-header">
        <div>
          <p className="section-label">TRANSACTION HISTORY</p>
          <h2>All Transactions</h2>
          <p className="section-subtitle">
            Showing {filteredTransactions.length} of {allTransactions.length} entries
          </p>
        </div>

        <div className="filter-buttons">
          <button
            className={typeFilter === 'All' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setTypeFilter('All')}
          >
            All
          </button>
          <button
            className={typeFilter === 'Income' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setTypeFilter('Income')}
          >
            Income
          </button>
          <button
            className={typeFilter === 'Expense' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setTypeFilter('Expense')}
          >
            Expense
          </button>
        </div>
      </div>

      {/* SEARCH AND CATEGORY FILTER BAR */}
      <div className="transactions-toolbar">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            placeholder="Search by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className="clear-search-btn"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div className="category-filter-box">
          <label htmlFor="cat-filter">Category:</label>
          <select
            id="cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ERROR STATE */}
      {error && (
        <div className="form-alert error-alert" style={{ marginBottom: '20px' }}>
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* LOADING STATE */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading transactions...</p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        /* EMPTY STATE */
        <div className="empty-state">
          <div className="empty-icon">📂</div>
          <h3>No transactions found</h3>
          {allTransactions.length === 0 ? (
            <p>You haven't recorded any transactions yet. Use "+ Add Transaction" to start.</p>
          ) : (
            <p>No transactions match your current filters or search query.</p>
          )}
          {(typeFilter !== 'All' || categoryFilter !== 'All' || searchQuery) && (
            <button
              className="secondary-btn reset-filter-btn"
              onClick={() => {
                setTypeFilter('All');
                setCategoryFilter('All');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* TRANSACTION LIST */
        <div className="transaction-list">
          {filteredTransactions.map((transaction) => (
            <div className="transaction-card" key={transaction.id}>
              <div className="transaction-main">
                <h3>{transaction.title}</h3>
                <p>
                  <span className="category-pill">{transaction.category || 'General'}</span>
                  {' • '}
                  <span className="date-text">{transaction.date || 'No Date'}</span>
                </p>
              </div>

              <div className="transaction-info">
                <span
                  className={
                    transaction.type === 'Income'
                      ? 'transaction-type income'
                      : 'transaction-type expense'
                  }
                >
                  {transaction.type}
                </span>

                <strong
                  className={
                    transaction.type === 'Income'
                      ? 'amount income-amount'
                      : 'amount expense-amount'
                  }
                >
                  {transaction.type === 'Income' ? '+' : '-'}₹
                  {formatCurrency(transaction.amount)}
                </strong>
              </div>

              <div className="transaction-actions">
                <button
                  type="button"
                  className="edit-btn"
                  onClick={() => onEdit && onEdit(transaction)}
                  title="Edit transaction"
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="delete-btn"
                  onClick={() => setPendingDelete(transaction)}
                  title="Delete transaction"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CUSTOM CONFIRMATION MODAL POPUP */}
      {pendingDelete && (
        <div className="modal-backdrop" onClick={() => !isDeleting && setPendingDelete(null)}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-icon-badge">🗑️</div>
            <h3 id="modal-title">Delete Transaction?</h3>
            <p>
              Are you sure you want to delete <strong>"{pendingDelete.title}"</strong> (
              {pendingDelete.type === 'Income' ? '+' : '-'}₹
              {formatCurrency(pendingDelete.amount)})?
            </p>
            <p className="modal-warning">This action cannot be undone.</p>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                disabled={isDeleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="confirm-delete-btn"
                disabled={isDeleting}
                onClick={confirmDelete}
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionList;
