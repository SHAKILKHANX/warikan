# Wise Balance

Wise Balance is a lightweight web app for splitting event expenses in JPY.

It helps you:
- create events
- manage members and categories
- add expenses with per-member share assignment
- track who owes whom
- record installment payments
- review category analytics and transaction history

## Tech Stack

- HTML
- CSS
- JavaScript (vanilla)
- localStorage (client-side persistence)

## Project Files

- `welcome.html`: landing page
- `events.html` + `events.js`: event management
- `index.html` + `app.js`: main dashboard (expenses, balances, history)
- `styles.css`: UI styles
- `workflow.md`: implementation workflow notes
- `testflow.md`: manual QA flow

## How to Run

1. Open the project folder in VS Code.
2. Open `welcome.html` in a browser.
3. Start by creating an event on the Events page.
4. Open the dashboard for that event.

No backend setup is required.

## Core Functional Flow

1. Create or open an event
2. Add members
3. Add categories (or use defaults)
4. Add expenses and assign shares
5. Verify balances and dues
6. Record installment payments
7. Check Expense Snapshot and Transaction History

## Data Persistence

Data is saved in browser localStorage.

Current primary keys:
- `wisebalance.v1.data`
- `wisebalance.selectedEventId`

Legacy fallback keys are still supported for migration:
- `warikan.v1.data`
- `warikan.selectedEventId`

## Notes

- JPY only (whole numbers)
- V1 is client-side only (no authentication, no cloud sync)
