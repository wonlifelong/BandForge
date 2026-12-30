# Learning memory and scheduling

IELTSForge uses ts-fsrs 6.0.1 with the FSRS-7 model, desired retention 0.90, preset model weights, and fuzzing disabled. The library supplies its default short-term learning/relearning and interval policies. The four manual grades Again, Hard, Good and Easy feed the scheduler review function. Both its returned card and review log are stored locally. New and legacy cards without FSRS state start as new cards at their first explicit rating; their historical counts are preserved and no historic ratings are fabricated. Existing due dates remain until a new rating. Backup JSON restores date fields before scheduling.

The planner limits its allocation to the lesser of available daily minutes and 15, 45, or 90 minutes for the selected workload. It allocates a bounded review block, prioritizes recent marked errors, unresolved mistakes, self-reported gap to the target, and selected skills, and selects timed practice when the exam is within 14 days. No forecast of band gain is made.

Measured accuracy is sourced from submitted examinations with explicit user-supplied keys. Self-rated recall is the fraction of Good/Easy ratings, distinct from FSRS target retention. Speaking transcript counts and session duration are recorded, but validated fluency measurement is unavailable. Writing revisions record saved drafts and word counts. Grammar labels and self-reported weaknesses are user-editable; no automated diagnoses are invented. Export learning memory as JSON from Study Planner, or use the full library backup for files and all session data.

Node.js 24+ is required by ts-fsrs 6.
