# UI-004 report page

Implemented the dedicated `/report` page with the UI-004 hero and report body.

- Added the recent 7-day default and a month picker for a specific past or current month; future months are rejected.
- Added the weight trend chart, change amount and rate, goal progress, normal-meal rate, treat count, insights, and rapid-loss guidance.
- Added empty and single-weight-record guidance with a direct route to weight logging.
- Reused the chart on the home page and preserved its existing rolling-period behavior.
- No API or database changes.

Validation: `npm.cmd run build` passed. Browser checks covered period switching, past-month selection, future-month rejection, and desktop/mobile layouts without horizontal overflow. Report calculations were checked against fixture data for weekly, monthly, single-record, and empty states.
