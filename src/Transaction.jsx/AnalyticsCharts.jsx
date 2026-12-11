import React, { useMemo } from 'react';

const CATEGORY_COLORS = {
  Food: '#f59e0b',
  Travel: '#3b82f6',
  Shopping: '#ec4899',
  Education: '#8b5cf6',
  Work: '#10b981',
  Utilities: '#06b6d4',
  Entertainment: '#f43f5e',
  Health: '#14b8a6',
  Other: '#64748b'
};

const AnalyticsCharts = ({ transactions = [] }) => {
  // 1. Process Monthly Income vs Expense Data
  const monthlyData = useMemo(() => {
    const monthsMap = {};

    transactions.forEach((tx) => {
      if (!tx.date) return;
      const dateObj = new Date(tx.date);
      if (isNaN(dateObj.getTime())) return;

      // Format key as YYYY-MM and label as "MMM YYYY"
      const key = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
      const label = dateObj.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

      if (!monthsMap[key]) {
        monthsMap[key] = { key, label, income: 0, expense: 0, sortVal: dateObj.getTime() };
      }

      const amount = Number(tx.amount || 0);
      if (tx.type === 'Income') {
        monthsMap[key].income += amount;
      } else if (tx.type === 'Expense') {
        monthsMap[key].expense += amount;
      }
    });

    // Sort chronologically and take up to the last 6 months
    return Object.values(monthsMap)
      .sort((a, b) => a.sortVal - b.sortVal)
      .slice(-6);
  }, [transactions]);

  // 2. Process Category Spending Breakdown (Expenses only)
  const categoryData = useMemo(() => {
    const expenses = transactions.filter((tx) => tx.type === 'Expense');
    const totalExpense = expenses.reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

    const catMap = {};
    expenses.forEach((tx) => {
      const cat = tx.category || 'Other';
      const amt = Number(tx.amount || 0);
      catMap[cat] = (catMap[cat] || 0) + amt;
    });

    return Object.entries(catMap)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
        color: CATEGORY_COLORS[category] || '#64748b'
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  // Format currency helper
  const formatCurrency = (val) => Number(val || 0).toLocaleString('en-IN');

  // Chart SVG scaling parameters
  const chartHeight = 220;
  const chartWidth = 560;
  const paddingX = 45;
  const paddingY = 30;

  const maxVal = useMemo(() => {
    if (monthlyData.length === 0) return 1000;
    const highest = Math.max(
      ...monthlyData.map((d) => Math.max(d.income, d.expense))
    );
    return highest > 0 ? highest * 1.15 : 1000;
  }, [monthlyData]);

  return (
    <div className="analytics-section">
      <div className="analytics-header">
        <div>
          <p className="section-label">FINANCIAL INSIGHTS</p>
          <h2>Analytics & Visual Reports</h2>
          <p className="section-subtitle">Visual overview of your income trends and expense categories</p>
        </div>
      </div>

      <div className="charts-grid">
        {/* CHART 1: MONTHLY COMPARISON (PURE SVG) */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Monthly Income vs Expense</h3>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-color income-bg"></span> Income
              </span>
              <span className="legend-item">
                <span className="legend-color expense-bg"></span> Expense
              </span>
            </div>
          </div>

          {monthlyData.length === 0 ? (
            <div className="chart-empty">
              <p>No dated transaction records available to build monthly chart.</p>
            </div>
          ) : (
            <div className="svg-container">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="analytics-svg"
                preserveAspectRatio="xMidYMid meet"
              >
                {/* Horizontal reference lines */}
                {[0, 0.33, 0.66, 1].map((ratio, i) => {
                  const y = paddingY + (1 - ratio) * (chartHeight - paddingY * 2);
                  const labelValue = Math.round(maxVal * ratio);
                  return (
                    <g key={i}>
                      <line
                        x1={paddingX}
                        y1={y}
                        x2={chartWidth - 15}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        x={paddingX - 6}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#94a3b8"
                      >
                        {labelValue >= 1000 ? `${Math.round(labelValue / 1000)}k` : labelValue}
                      </text>
                    </g>
                  );
                })}

                {/* Bars per month */}
                {monthlyData.map((item, index) => {
                  const availableWidth = chartWidth - paddingX - 20;
                  const groupWidth = availableWidth / monthlyData.length;
                  const groupX = paddingX + index * groupWidth;
                  const barWidth = Math.min(22, groupWidth * 0.32);

                  const chartUsableHeight = chartHeight - paddingY * 2;

                  const incomeHeight = Math.max(3, (item.income / maxVal) * chartUsableHeight);
                  const incomeY = chartHeight - paddingY - incomeHeight;

                  const expenseHeight = Math.max(3, (item.expense / maxVal) * chartUsableHeight);
                  const expenseY = chartHeight - paddingY - expenseHeight;

                  const incomeX = groupX + groupWidth / 2 - barWidth - 3;
                  const expenseX = groupX + groupWidth / 2 + 3;

                  return (
                    <g key={item.key} className="chart-bar-group">
                      {/* Income Bar */}
                      <rect
                        x={incomeX}
                        y={incomeY}
                        width={barWidth}
                        height={incomeHeight}
                        rx="4"
                        fill="#16a34a"
                      >
                        <title>{`${item.label} Income: ₹${formatCurrency(item.income)}`}</title>
                      </rect>

                      {/* Expense Bar */}
                      <rect
                        x={expenseX}
                        y={expenseY}
                        width={barWidth}
                        height={expenseHeight}
                        rx="4"
                        fill="#dc2626"
                      >
                        <title>{`${item.label} Expense: ₹${formatCurrency(item.expense)}`}</title>
                      </rect>

                      {/* Month Label */}
                      <text
                        x={groupX + groupWidth / 2}
                        y={chartHeight - 8}
                        textAnchor="middle"
                        fontSize="11"
                        fill="#64748b"
                        fontWeight="600"
                      >
                        {item.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* CHART 2: CATEGORY BREAKDOWN PROGRESS */}
        <div className="chart-card">
          <div className="chart-card-header">
            <h3>Spending by Category</h3>
            <span className="badge-pill">Expenses</span>
          </div>

          {categoryData.length === 0 ? (
            <div className="chart-empty">
              <p>No expense transactions recorded yet.</p>
            </div>
          ) : (
            <div className="category-bars-container">
              {categoryData.map((item) => (
                <div key={item.category} className="cat-bar-item">
                  <div className="cat-bar-label">
                    <span className="cat-name">
                      <span
                        className="cat-dot"
                        style={{ backgroundColor: item.color }}
                      ></span>
                      {item.category}
                    </span>
                    <span className="cat-amount">
                      ₹{formatCurrency(item.amount)}{' '}
                      <span className="cat-pct">({item.percentage}%)</span>
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
