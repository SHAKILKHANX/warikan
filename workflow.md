# Wise Balance App Workflow (V1)

This document is your practical build workflow for the Wise Balance web app.
Goal: ship a minimal, fast, non-technical-friendly app using HTML, CSS, and JavaScript.

## 1) Product Goal and Constraints

- Use case: split travel/event expenses across friends, family, and team members.
- Platform: web app.
- Stack: HTML, CSS, JavaScript (no framework).
- Currency: JPY only.
- Auth: no login in V1.
- Categories: event-only custom categories.
- Expense payers: multiple payers supported.
- Collector: fixed per event.
- Rounding: JPY remainder goes to payer set.
- Include JSON export/import in V1.

## 2) Definition of Done (V1)

V1 is done when all are true:

1. User can create group, event, members, and categories quickly.
2. User can add expense with equal or percentage split.
3. Multiple payers per expense are supported and validated.
4. Balances correctly show who owes whom.
5. Settlement statuses are clear: unsettled, partial, settled.
6. Fixed event collector is visible in event summary.
7. Monthly reporting works by category and member totals.
8. Data persists in localStorage and supports export/import JSON.

## 3) Build Milestones

## Milestone 1: App Shell + Core CRUD

Deliverables:

- Home screen with groups list.
- Group detail with events list.
- Event dashboard shell with tabs.
- Member CRUD per event.
- Category CRUD per event.
- localStorage persistence layer.

Exit checks:

- Refresh does not lose data.
- Can create at least 2 groups and 2 events each.
- Can add/edit/remove members and categories.

## Milestone 2: Expense Entry + Split Engine

Deliverables:

- Expense form with amount, date, category, note.
- Multiple payer inputs (member + paid amount).
- Participant selection.
- Split modes: equal and percentage.
- Validation rules for payer sum and percentage total.

Exit checks:

- Sum(payers) equals expense amount.
- Percentage totals exactly 100.
- Equal/percentage split stores share records correctly.

## Milestone 3: Balances + Settlement Suggestions

Deliverables:

- Per-member paid/share/net view.
- Owes graph: debtor -> creditor amount.
- Suggested minimal settlement transactions.

Exit checks:

- Sum(all member net) = 0 for every event.
- Owes list is understandable for non-technical users.

## Milestone 4: Settlement Tracking + Collector Flow

Deliverables:

- Settlement records with statuses: unsettled, partial, settled.
- Update paid amount and auto status updates.
- Fixed collector setting per event.
- Collector emphasized in summary and settlement guidance.

Exit checks:

- Marking settlements updates status correctly.
- Collector remains fixed and visible for that event.

## Milestone 5: Reports + Backup

Deliverables:

- Monthly summary totals.
- Category breakdown for selected month.
- Member paid vs share vs net report.
- Export full app data to JSON.
- Import JSON with schema validation.

Exit checks:

- Imported data reproduces the same totals.
- Invalid import shows clear error message.

## 4) Suggested File Structure

- index.html
- styles.css
- app.js
- storage.js
- models.js
- calculations.js
- groups.js
- members-categories.js
- expenses.js
- settlements.js
- reports.js
- backup.js

## 5) Development Workflow (Daily)

1. Pick one milestone task only.
2. Implement UI + logic for that task.
3. Test with a realistic event dataset.
4. Fix edge cases before moving forward.
5. Commit milestone progress.

Recommended test dataset:

- Event: Osaka Trip
- Members: 5
- Categories: food, transport, hotel, tickets, misc
- Add 10 to 20 expenses including:
  - equal splits
  - percentage splits
  - multiple payers
  - partial settlements

## 6) Validation Rules (Must Enforce)

- Amount is positive integer (JPY).
- At least one payer and one participant.
- Payer total must equal expense total.
- Percentage split total must be exactly 100.
- Settlement paid amount cannot exceed settlement amount.
- Member/category names cannot be empty.

## 7) Rounding and Calculation Policy

Equal split:

- baseShare = floor(total / participantsCount)
- remainder = total mod participantsCount
- assign remainder to payer set

Percentage split:

- each share = floor(total * percent / 100)
- remaining yen assigned to payer set

Balance:

- net = totalPaid - totalShare

Settlement suggestion:

- match debtors to creditors greedily using min(debt, credit)

## 8) UX Rules for Simplicity

- Keep one clear primary button per screen.
- Use plain labels and avoid finance jargon.
- Large touch-friendly controls.
- Show event name and collector at top.
- Use text + color for statuses.
- Keep forms short and prefilled where possible.

## 9) Risk Checklist

- Incorrect rounding creates balance mismatch.
- Multi-payer validation bugs.
- Confusing settlement status transitions.
- Importing malformed JSON.
- localStorage quota limits for very large datasets.

Mitigation:

- Add consistency checks after each save.
- Keep a small internal validator module.
- Add helpful user-facing error messages.

## 10) Launch-Ready Checklist

- No console errors in normal flow.
- Mobile and desktop layouts both usable.
- Empty-state screens are clear and actionable.
- Data survives page reload.
- Export/import tested with a fresh browser session.
- At least one full end-to-end scenario validated.

## 11) Immediate Next Step

Start Milestone 1 now:

1. Create app shell files.
2. Implement localStorage model layer.
3. Build group and event CRUD screens.
4. Add member and category CRUD in event settings.

When Milestone 1 is done, move directly to Milestone 2 without redesigning structure.