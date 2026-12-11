# 💰 Expense Tracker - Personal Finance Manager

> **"Manage your money with clarity."**  
> A modern, responsive React web application to track income, monitor expenses, and gain visual insights into personal spending habits. Built as a portfolio project showcasing modern React fundamentals and clean architecture.

---

## 🌟 Key Features

* **Real-time Financial Summary Cards**: Instant calculation of **Total Income**, **Total Expenses**, and **Net Balance** (formatted in INR `₹`), updating dynamically on every transaction change.
* **Pure React & SVG Visual Analytics**:
  * **Monthly Income vs. Expense Bar Chart**: Visual comparison of monthly cash flow using lightweight SVG rendering (zero external chart dependencies).
  * **Category Spending Breakdown**: Visual distribution and percentage progress bars showing expenses across categories (Food, Travel, Shopping, Work, etc.).
* **Complete Transaction Management (CRUD)**:
  * **Add Transaction**: Clean form with validation, automatic date pre-filling, and instant feedback.
  * **Edit Transaction**: In-place edit modal that loads current data and updates records via HTTP PUT.
  * **Delete with Confirmation Modal**: Custom popup preventing accidental data loss before executing HTTP DELETE.
* **Search & Smart Filters**: Instant keyword search by title and filtering by transaction type (All, Income, Expense) and category.
* **REST API Integration**: Seamless asynchronous data flow using **Axios** connected to a local mock REST API powered by **JSON-Server**.
* **Modern & Responsive UI**: Clean dashboard aesthetics, custom modals, status badges, and mobile-friendly layouts without heavy CSS frameworks.

---

## 🛠️ Tech Stack

* **Frontend Library**: [React 19](https://react.dev/)
* **Build Tool**: [Vite](https://vitejs.dev/)
* **HTTP Client**: [Axios](https://axios-http.com/)
* **Mock Backend API**: [JSON-Server](https://github.com/typicode/json-server)
* **Styling**: Vanilla CSS (Responsive Flexbox/Grid, CSS Variables, SVG charts)

---

## 🚀 Getting Started

### 1. Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* `npm` or `yarn`

### 2. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 3. Run the Mock Backend Server
The app uses JSON-Server to persist transactions in `db.json`:
```bash
npm run server
```
*The API will start at:* `http://localhost:3000/transactions`

### 4. Run the React Development Server
In a separate terminal window:
```bash
npm run dev
```
*Open your browser and navigate to:* `http://localhost:5173`

### 5. Production Build
To create an optimized production bundle:
```bash
npm run build
```

---

## 🧠 Important React Concepts (Interview Highlights)

This project demonstrates core React concepts commonly discussed in technical internship interviews:

### 1. Lifting State Up (Single Source of Truth)
* **Challenge**: When a transaction is added, updated, or deleted, multiple separate components (`SummaryCards`, `AnalyticsCharts`, and `TransactionList`) must reflect the change immediately.
* **Solution**: Rather than each component managing its own disconnected copy of the data, the transaction state is lifted up to the parent component (`App.jsx`). The state and updater handlers are passed down via props, ensuring synchronization across the entire dashboard.

### 2. Controlled Components & Form Validation
* Form inputs in `TransactionForm.jsx` are fully controlled by React state (`useState`). Each keystroke updates local state via a reusable `handleChange` function. Submissions validate required fields, preventing empty titles or negative numbers before dispatching network requests.

### 3. Pure React & SVG Data Visualization
* Instead of adding a heavy third-party chart library, `AnalyticsCharts.jsx` dynamically computes SVG coordinate geometry (`<svg>`, `<rect>`, `<text>`) based on transaction amounts. This reduces bundle size, avoids third-party dependency conflicts, and showcases fundamental JavaScript math mapping.

### 4. Handling Asynchronous REST Operations & Lifecycle
* Utilizes `useEffect` and `useCallback` to fetch data asynchronously on mount.
* Implements robust state management for loading spinners, error alerts (e.g., when the backend server is offline), and optimistic updates.

### 5. Reusable Component Hierarchy
```text
App.jsx (Root & Central State)
├── Top Navigation Bar (Routing / View switcher)
├── SummaryCards.jsx (KPI Cards: Income, Expense, Balance)
├── AnalyticsCharts.jsx (Pure SVG Bar Chart & Category Breakdown)
├── TransactionForm.jsx (Controlled Add / Edit form)
└── TransactionList.jsx (Search, Filters, Cards, & Delete Confirmation Modal)
```

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
