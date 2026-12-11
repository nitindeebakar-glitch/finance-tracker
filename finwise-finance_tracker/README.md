# FinWise — AI-Inspired Personal Finance Tracker

A responsive, intermediate-level front-end project built with **HTML5, CSS3 and Vanilla JavaScript**.

## Features
- Dashboard with balance, monthly income, expenses and savings rate.
- Add income and expense transactions with category, date and note.
- Data persistence using browser `localStorage`.
- Expense category breakdown with a CSS conic-gradient donut chart.
- Income vs expense chart for the last 3 or 6 months.
- Rule-based, AI-inspired financial insights.
- Recent transaction list and show-all toggle.
- Export transactions to CSV.
- Responsive sidebar and mobile layout.

## Run the project
1. Extract `FinWise-Project.zip`.
2. Open the `finwise-ai-finance-tracker` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code **Live Server** extension.
4. Add transactions using **Add transaction**.

No backend, API key, package installation or build step is required.

## Project structure
```
finwise-ai-finance-tracker/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How it works
- `index.html` defines the dashboard, transaction form and content sections.
- `style.css` provides the responsive blue-and-white interface.
- `script.js` stores transactions in `localStorage`, calculates totals, draws charts, generates rule-based insights and exports CSV data.

## Important note
The “AI insights” are generated using transparent JavaScript rules based on transaction data. This is an AI-inspired demonstration, not a connection to a real AI model or financial institution. All data stays in the current browser profile. Clearing browser storage may remove saved transactions.

## Suggested future enhancements
- User authentication and cloud database.
- Monthly budget creation and alerts.
- Recurring transactions.
- Real AI API integration with user consent.
- PDF reports and multi-account support.

## Academic project summary
**Title:** FinWise — AI-Inspired Personal Finance Tracker  
**Developer:** Nitin  
**Objective:** To develop a browser-based application that helps users record, organize and understand personal income and expenses.  
**Technologies:** HTML, CSS, JavaScript, DOM manipulation, LocalStorage, CSV export.  
**Scope:** Front-end educational prototype; it does not connect to banks or provide regulated financial advice.
