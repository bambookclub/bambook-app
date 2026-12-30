# Working rules

- Every bug found: first a test that reproduces it, then the fix. Then look for the same weakness elsewhere.
- Anything from outside (catalogues, imports, readers' files) may be empty, cut off or of the wrong type. Test it so.
- One bad record or one unavailable service must never take a whole page down: the reader can always go on by hand.
- A caught failure is still reported: log it and call `alarm()` (lib/alarm.ts), so the owner hears before a reader writes.
- Read the Worker's error log after every publish.
- Ask the owner before publishing (pushing to main) or changing the live database.
