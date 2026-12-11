import axios from 'axios';
import React, { useState, useEffect } from 'react';

const TransactionForm = ({
  onTransactionAdded,
  editingTransaction = null,
  onTransactionUpdated,
  onCancelEdit
}) => {
  const getTodayDate = () => new Date().toISOString().split('T')[0];

  const initialState = {
    title: '',
    amount: '',
    type: 'Expense',
    category: 'Food',
    date: getTodayDate()
  };

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ error: '', success: '' });

  // Synchronize form when editingTransaction prop changes
  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        title: editingTransaction.title || '',
        amount: editingTransaction.amount || '',
        type: editingTransaction.type || 'Expense',
        category: editingTransaction.category || 'Food',
        date: editingTransaction.date || getTodayDate()
      });
      setFeedback({ error: '', success: '' });
    } else {
      setFormData(initialState);
    }
  }, [editingTransaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    // Clear error message when user starts typing
    if (feedback.error) {
      setFeedback((prev) => ({ ...prev, error: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Clean validation
    if (!formData.title.trim()) {
      setFeedback({ error: 'Please enter a transaction title.', success: '' });
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setFeedback({ error: 'Please enter a valid amount greater than 0.', success: '' });
      return;
    }

    if (!formData.date) {
      setFeedback({ error: 'Please select a date.', success: '' });
      return;
    }

    setLoading(true);
    setFeedback({ error: '', success: '' });

    const payload = {
      title: formData.title.trim(),
      amount: String(formData.amount),
      type: formData.type || 'Expense',
      category: formData.category || 'Food',
      date: formData.date
    };

    if (editingTransaction && editingTransaction.id) {
      // Edit existing transaction
      axios.put(`http://localhost:3000/transactions/${editingTransaction.id}`, payload)
        .then((response) => {
          setFeedback({ error: '', success: 'Transaction updated successfully!' });
          if (onTransactionUpdated) {
            onTransactionUpdated(response.data);
          }
        })
        .catch((error) => {
          console.error('Error updating transaction:', error);
          setFeedback({ error: 'Failed to update transaction. Is json-server running on port 3000?', success: '' });
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      // Create new transaction
      axios.post('http://localhost:3000/transactions', payload)
        .then((response) => {
          setFeedback({ error: '', success: 'Transaction added successfully!' });
          setFormData(initialState);
          if (onTransactionAdded) {
            onTransactionAdded(response.data);
          }
        })
        .catch((error) => {
          console.error('Error adding transaction:', error);
          setFeedback({ error: 'Failed to add transaction. Is json-server running on port 3000?', success: '' });
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const isEditMode = Boolean(editingTransaction);

  return (
    <div className="form-card">
      <div className="form-heading">
        <p className="form-label-top">
          {isEditMode ? 'UPDATE RECORD' : 'NEW TRANSACTION'}
        </p>
        <h2>{isEditMode ? 'Edit Transaction' : 'Add Transaction'}</h2>
        <p>
          {isEditMode
            ? 'Modify the details of your recorded transaction.'
            : 'Record your income or expense below.'}
        </p>
      </div>

      {feedback.error && (
        <div className="form-alert error-alert" role="alert">
          <span>⚠️ {feedback.error}</span>
        </div>
      )}

      {feedback.success && (
        <div className="form-alert success-alert" role="status">
          <span>✓ {feedback.success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="tx-title">Title</label>
          <input
            id="tx-title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Grocery Shopping, Client Project"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="tx-amount">Amount (₹)</label>
          <input
            id="tx-amount"
            type="number"
            name="amount"
            min="1"
            step="any"
            value={formData.amount}
            onChange={handleChange}
            placeholder="Enter amount"
            required
          />
        </div>

        <div className="form-row-2col">
          <div className="form-group">
            <label htmlFor="tx-type">Type</label>
            <select
              id="tx-type"
              name="type"
              value={formData.type}
              onChange={handleChange}
            >
              <option value="Expense">Expense</option>
              <option value="Income">Income</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="Food">Food</option>
              <option value="Travel">Travel</option>
              <option value="Shopping">Shopping</option>
              <option value="Education">Education</option>
              <option value="Work">Work</option>
              <option value="Utilities">Utilities</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Health">Health</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="tx-date">Date</label>
          <input
            id="tx-date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-actions-row">
          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading
              ? 'Saving...'
              : isEditMode
              ? 'Save Changes'
              : '+ Add Transaction'}
          </button>

          {isEditMode && onCancelEdit && (
            <button
              type="button"
              className="cancel-btn"
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;
