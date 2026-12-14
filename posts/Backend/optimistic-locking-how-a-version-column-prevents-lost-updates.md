---
title: "Optimistic Locking: How a Version Column Prevents Lost Updates"
date: 2026-10-11
status: post
category: Backend Engineering
excerpt: "How version checks detect conflicting writes and what an application should do when an update loses the race."
lang: en
---

Open the same draft in two tabs. In the first tab, change the title from “Travel notes” to “Kyoto by train” and save. In the second tab, change it to “A week in Kyoto” and save. Both tabs might show a green checkmark. Only one title can be in the database.

The green checkmark bothers me more than the missing title. The second tab just told me its edit was safe without checking what happened after I opened it.

## 1. Follow the two saves

Both tabs read the same row. For now, the save operation only checks the primary key.

```sql
UPDATE drafts SET title = 'Kyoto by train' WHERE id = 17;
-- Later, from the second tab:
UPDATE drafts SET title = 'A week in Kyoto' WHERE id = 17;
```

| Step        | First tab                 | Second tab      | Stored title    |
| ----------- | ------------------------- | --------------- | --------------- |
| Read        | Travel notes              | Travel notes    | Travel notes    |
| First save  | Kyoto by train            | Still editing   | Kyoto by train  |
| Second save | Shows its earlier success | A week in Kyoto | A week in Kyoto |

Each statement updated exactly the row it was asked to update. The second save could even start well after the first transaction committed. The missing piece is that the second tab prepared its edit against an older copy.

## 2. Send back the version that was on screen

Give each draft a revision counter. For this PostgreSQL example, existing drafts start at 1.

```sql
ALTER TABLE drafts
ADD COLUMN version bigint NOT NULL DEFAULT 1;
```

When the editor loads draft 17 it now receives both `title` and `version`. Suppose both tabs saw version 1. The first tab sends its proposed title and that same 1. The server issues one statement with the expected version in its condition:

```sql
UPDATE drafts
SET title = 'Kyoto by train', version = version + 1
WHERE id = 17 AND version = 1
RETURNING id, title, version;
```

**Output:** one row, `(17, 'Kyoto by train', 2)`. Once the transaction commits, those are the stored values.

If the application checked the version with a separate `SELECT` and then updated by ID alone, another writer could slip between the two statements. Putting the comparison and the increment in the same write closes that gap. Every path that edits the protected content needs to advance the version.

## 3. Try the second save with its original input

```sql
UPDATE drafts
SET title = 'A week in Kyoto', version = version + 1
WHERE id = 17 AND version = 1
RETURNING id, title, version;
```

**Output:** zero rows. Draft 17 is now at version 2. If the two updates overlap, PostgreSQL at its default Read Committed isolation level can wait for the first writer and then recheck the condition against the committed row. The stale version still fails. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)

“Optimistic” describes when we check. The editor can stay open for an hour without holding a database lock. The short update still takes the locks the database needs to perform a write.

```mermaid
sequenceDiagram
    accTitle: Two saves against version one
    accDescr: Both tabs read version one. The first conditional write commits version two. The second still expects version one and updates zero rows.
    participant A as First tab
    participant D as Draft 17
    participant B as Second tab
    D-->>A: Read version 1
    D-->>B: Read version 1
    A->>D: Save with version 1
    D-->>A: Commit version 2
    B->>D: Save with version 1
    D-->>B: Conflict (0 rows)
```

## 4. Give the second editor a useful choice

Zero rows means the ID and version didn't match a current row. In this example we know the first tab advanced it. In an API, the draft might also have been deleted. Fetch the latest draft if it still exists and keep the user's unsaved text.

For the two-tab case, the editor can now show:

```text
Current title (version 2): Kyoto by train
Your proposed title:       A week in Kyoto
```

If the user chooses their title after seeing both, submit it with expected version 2. If someone edits the draft again in the meantime, run the same check. Quietly fetching the newest version and retrying the original title would recreate the lost update we set out to prevent.

What I want the green checkmark to mean is quite specific: the edit I made against this version was accepted and committed. A conflict is useful information for the person who still has something to save.
