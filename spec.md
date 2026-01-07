# Project Specification: SmartBudget (Dynamic Daily Tracker)

## 1. Project Overview
A mobile-first web application for personal finance management designed to solve the "running out of money before month-end" problem. The core feature is a **Dynamic Daily Budget** calculation that updates in real-time based on spending habits. It includes fixed cost management, ad-hoc income additions, and an automated savings rollover system.

**Core Philosophy:** "Spend whatever you want today, as long as it fits the daily dynamic allowance."

---

## 2. Tech Stack & Infrastructure
* **Frontend:** Next.js (React) or Vue.js 3
    * *Focus:* High performance, server-side rendering (SSR) capabilities.
* **Styling:** Tailwind CSS + Framer Motion
    * *Focus:* Mobile-first responsive design, modern glass-morphism or flat design, smooth micro-interactions.
* **Authentication:** Firebase Authentication (Google Sign-In Provider Only)
* **Database:** Firebase Cloud Firestore (NoSQL)
* **Backend Logic:** Firebase Cloud Functions (For scheduled notifications and end-of-month processing)
* **Hosting:** Vercel (Recommended for Next.js) or Firebase Hosting

---

## 3. User Flow & Key Features

### 3.1 Authentication (Entry Point)
* **Login Screen:** Minimalist design featuring a single **"Continue with Google"** button.
* **Onboarding Flow (New Users):**
    * After the first login, prompt the user for:
        1. Monthly Income (Salary).
        2. Payday/Cut-off Date (e.g., the 25th of every month).
        3. Current Total Savings.
        4. Setup of initial Fixed Costs (e.g., Rent, Subscriptions).

### 3.2 Dashboard (Home Screen)
* **Hero Section:** Large, clear display of **"Today's Budget"** (The calculated daily allowance).
    * *Visual Feedback:* Color-coded (Green = Safe, Yellow = Caution, Red = Over Budget).
* **Progress Bar:** Visual representation of the monthly budget consumption.
* **Quick Actions:** A prominent Floating Action Button (FAB) `(+)` to add transactions quickly.

### 3.3 Transaction Management
* **Add Transaction:**
    * Input Amount.
    * Select Type: `Expense`, `Extra Income`, or `Fixed Cost Payment`.
    * Select Category (Icons).
* **Extra Income Logic:** Adding money during the month (e.g., a freelance job or bonus) immediately increases the `Net Disposable Income`, recalculating and boosting the daily budget for the remaining days.

### 3.4 Fixed Costs & Notifications
* **Recurring Expenses Manager:** List view for items like Netflix, Rent, Internet.
    * Fields: Name, Amount, Due Date (Day of Month).
* **Smart Notifications:**
    * Trigger alerts 1 day before and on the due date.
    * *Example:* "Netflix payment of 100 THB is due tomorrow."
    * Logic: These amounts are deducted from the "Disposable Income" calculation at the start of the month, ensuring the user doesn't accidentally spend bill money.

### 3.5 End-of-Month Logic (Rollover)
* **The Rollover:** On the cut-off date (Payday):
    * If `Remaining Budget > 0`: The surplus is automatically transferred to the **"Total Savings"** pool.
    * If `Remaining Budget <= 0`: The cycle resets.
    * Use Firebase Cloud Functions to automate this state change at midnight.

---

## 4. UI/UX Specifications

### Design Principles
* **Mobile First:** All interactive elements must be within the "thumb zone."
* **Modern UI:** Use generous whitespace, rounded corners (Card UI), and sans-serif typography.
* **Data Visualization:** Simple charts for savings growth and category breakdowns.

### Color Palette
* **Primary:** Mint Green or Teal (Financial Health).
* **Warning:** Amber/Orange (Approaching limit).
* **Danger:** Soft Red (Over budget/Expense).
* **Background:** Off-white (Light Mode) / Deep Charcoal (Dark Mode).

---

## 5. Logic & Algorithms

### A. Net Disposable Income Calculation
$$NetDisposable = (MonthlySalary + ExtraIncome) - \sum(ActiveFixedCosts)$$

### B. Dynamic Daily Budget Formula
This formula runs every time the dashboard loads or a transaction is made:

$$DailyBudget = \frac{NetDisposable - TotalVariableSpent}{DaysRemainingInMonth}$$

* **Scenario A (Under Budget):** If the user spends less than the daily allowance today, the unspent amount is distributed across the remaining days, slightly increasing the future daily budget.
* **Scenario B (Over Budget):** If the user overspends today, the deficit is divided across the remaining days, slightly decreasing the future daily budget to recover the loss.

---

## 6. Database Schema (Firestore)

### Collection: `users`
Stores user profile and global settings.
```json
{
  "uid": "google_auth_uid",
  "email": "user@example.com",
  "displayName": "John Doe",
  "photoURL": "https://...",
  "settings": {
    "monthlyIncome": 30000,
    "salaryDay": 25,
    "currency": "THB"
  },
  "financials": {
    "totalSavings": 150000,
    "lastRollover": "2023-10-25"
  }
}
Collection: transactions (Sub-collection of users)
Stores individual financial records.

JSON

{
  "id": "auto_gen_id",
  "amount": 250,
  "type": "expense", // or "income", "fixed_payment"
  "category": "Food",
  "note": "Lunch",
  "createdAt": "Timestamp"
}
Collection: recurring_expenses (Sub-collection of users)
Stores fixed cost templates.

JSON

{
  "id": "auto_gen_id",
  "name": "Netflix",
  "amount": 100,
  "dueDay": 9,
  "isActive": true
}
7. Development Roadmap
Phase 1: Foundation

Initialize Next.js project.

Setup Firebase Project (Auth & Firestore).

Implement Google Login.

Create "Onboarding" forms.

Phase 2: Core Logic

Implement transactions CRUD.

Develop the Dynamic Daily Budget algorithm.

Build the Dashboard UI.

Phase 3: Fixed Costs & Automation

Implement recurring_expenses management.

Set up Logic for deducting fixed costs from disposable income.

Implement End-of-Month Rollover (Savings).

Phase 4: Polish

Add Animations (Framer Motion).

Implement Dark Mode.

Testing & Deployment.