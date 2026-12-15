# Notice period and dashboard lock

**Admin:** Exit documents > open an employee > *Notice period* card.

- **Issue notice:** enter the notice days and the start date. The last working day is start + days, or type your own. The employee is notified, and the dates appear (read only) on their registration form and dashboard, with a days-left counter.
- **Dashboard open:** the employee can sign in and use the dashboard all the way through the notice period, until the last working day.
- **Dashboard locked:** from the day after the last working day, sign-in is refused and a signed-in session is ended, with a message to contact HR. Documents HR released can still be handed over by HR.
- **Grace days:** Settings > *Days the employee dashboard stays open after the last working day* (0 by default) applies to everyone.
- **Extend one employee:** on the same card, set *Keep dashboard open until* a date. Clear it to go back to the standard date.
- **Withdraw notice:** clears the dates and keeps the dashboard open.
- Employees without any last working day are not locked.

Needs the *exit.manage* permission (HR manager and Administrator). All changes are written to the activity log.

## Extending the last working day
- Notice events (issued, withdrawn, access changed) appear in the admin bell and in the HR department panel bell.
- HR opens Notice periods in the department panel and sends a request with a new date and a reason. The admin gets a bell alert and approves or rejects it on the employee's exit page (rejecting needs a note).
- Approving moves the last working day, clears any access override and notifies the employee and HR. The admin can also extend directly.
- The bell refreshes about every 20 seconds, so changes show without reloading.
