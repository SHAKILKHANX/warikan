# Test Flow (Manual QA)

This document defines a basic manual test flow for Wise Balance.

## Preconditions

- Open the app in a browser (`welcome.html`).
- Clear localStorage if you want a clean start.

## 1. Navigation and Page Load

1. Open welcome page.
2. Click `Start Wise Balance`.
3. Confirm Events page opens.
4. Open Dashboard page.

Expected:
- All pages load without errors.
- Navigation links work.

## 2. Event Management

1. Create a new event (e.g., `Tokyo Trip`).
2. Edit the event name.
3. Open the event.
4. Delete an event (optional validation).

Expected:
- Event is created and visible in list.
- Edit updates event name immediately.
- Open sets selected event and goes to dashboard.
- Delete removes related event data.

## 3. Members and Categories

1. Add 3 members.
2. Edit one member name.
3. Add 2 custom categories.
4. Click `Use Defaults`.

Expected:
- Members/categories appear in lists.
- Duplicate categories are prevented.
- Defaults add only missing categories.

## 4. Expense Create Validation

1. Enter expense amount.
2. Assign shares that do not match total.
3. Try save.
4. Fix shares so assigned total equals amount.
5. Save expense.

Expected:
- Invalid assignment is blocked with hint.
- Valid assignment is saved successfully.
- Expense appears in expenses list.

## 5. Expense Edit/Delete

1. Edit an existing expense.
2. Change amount/category/note/shares.
3. Save changes.
4. Delete an expense.

Expected:
- Edited values are reflected in list and totals.
- Deleted expense is removed from list and recalculations update.

## 6. Balances and Dues

1. Add multiple expenses with different payers.
2. Check `Per user breakdown`.
3. Check `Who pays whom?` table.

Expected:
- To Pay / To Receive values are consistent with entered expenses.
- Dues table is generated correctly.

## 7. Installment Payments

1. In dues table, enter a partial payment.
2. Submit installment.
3. Repeat until settled.

Expected:
- Paid/Remaining update instantly.
- Overpayment is blocked.
- Settled rows show as settled.

## 8. Expense Snapshot

1. Add expenses in multiple categories.
2. Check metric cards, strip, and bars.

Expected:
- Categories are sorted by amount.
- Percentages and totals are correct.
- Empty/low data states display appropriate message.

## 9. Transaction History

1. Add expenses and installment payments.
2. Open `Transaction History` section.

Expected:
- Both expense and payment entries are listed.
- Each row has date/time, type, details, and amount.
- Newest transactions appear first.

## 10. Persistence

1. Refresh the browser tab.
2. Reopen app pages.

Expected:
- Data remains available after refresh.
- Selected event is restored.

## 11. Responsive Check

1. Resize browser to mobile width.
2. Review forms, tables, and cards.

Expected:
- Layout remains readable and usable.
- No overlapping text/buttons.

## Regression Checklist

- Event CRUD still works
- Member/category CRUD still works
- Expense add/edit/delete still works
- Dues and installment flow still works
- Snapshot and history render without console errors
