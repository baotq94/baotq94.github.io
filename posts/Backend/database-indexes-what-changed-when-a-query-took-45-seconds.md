---
title: "Database Indexes: What Changed When a Query Took 45 Seconds"
date: 2026-10-11
status: post
category: Backend Engineering
excerpt: "An exploration of slow queries, execution plans, and the tradeoffs involved in choosing a useful database index."
lang: en
---

Imagine opening an order history page and waiting 45 seconds for twenty rows. My first question would be how the database managed to stay busy for that long. Twenty rows fit on one screen. How many rows did it have to read to find them?

Let's use PostgreSQL and a worked example. The 45 seconds is the symptom we're investigating. The plans below are sketches so you can compare the work without treating a made-up timing as a benchmark.

## 1. Read the question the SQL is asking

```sql
SELECT id, created_at, total_yen
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC, id DESC
LIMIT 20;
```

**Input:** customer 42.

**Output:** up to twenty of that customer's orders, newest first. If two orders have the same timestamp, the larger ID comes first.

`LIMIT 20` tells PostgreSQL when it has enough answers. To stop early, it also needs a way to know that the _next_ order it finds won't belong ahead of those twenty.

## 2. Look at what happened below the limit

On a representative database, put `EXPLAIN (ANALYZE, BUFFERS)` in front of that same `SELECT`. This executes the query. Start by reading the plan from the deepest indented operation back up toward the result.

```text
Limit
  -> Sort on created_at DESC, id DESC
       -> Seq Scan on orders, filtering by customer_id
```

With this plan, the scan visits the table and passes the customer's rows up to the sort. PostgreSQL can keep just the best twenty candidates during sorting, but the scan still has to finish. The last page of the table might contain yesterday's order.

In the actual plan I look at rows returned, rows removed by the filter, and buffer hits and reads. If the database finishes the query quickly while the page still takes 45 seconds, I'd time the connection wait and the rest of the request before touching the schema. [Reading a PostgreSQL execution plan](https://www.postgresql.org/docs/current/using-explain.html)

## 3. Give the database a useful starting point

```sql
CREATE INDEX orders_customer_recent_idx
ON orders (customer_id, created_at DESC, id DESC);
```

Think of the index entries as sorted first into customers, then into newest-first order within each customer. PostgreSQL can seek to customer 42. From there, the first twenty visible matches are already in page order, even when timestamps tie. The table still supplies `total_yen` because we didn't put that value in the index. [PostgreSQL multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)

Run the original query with the same plan options. Here's the shape I'd look for:

```text
Limit
  -> Index Scan using orders_customer_recent_idx
       Index Cond: customer_id = 42
```

The separate sort has disappeared. An index on `customer_id` alone could find this customer's rows, but the database might still have thousands of them to sort. An index on time alone could walk backward through recent orders from every customer before finding twenty belonging to ours.

```mermaid
flowchart TB
    accTitle: Two ways to find the latest twenty orders
    accDescr: A table scan filters the whole table before sorting. The composite index starts at customer 42 and visits matching orders newest first, allowing the limit to stop the scan.
    subgraph scan["Table scan"]
        direction TB
        allRows["Visit all orders"] --> filter["Keep customer 42"]
        filter --> sort["Sort newest first"]
        sort --> take["Return up to 20"]
    end
    subgraph idx["Composite index scan"]
        direction TB
        seek["Seek to customer 42"] --> walk["Read newest matches first"]
        walk --> stop["Stop at 20 or end of matches"]
    end
```

## 4. Decide whether the index earned its place

I would compare the returned IDs first, then execution time and buffers for the same customers before and after. Include one frequent buyer and one occasional buyer. Repeat the runs so a warm cache doesn't get all the credit.

Every new order also needs an index entry. That costs storage and write work. On a small table a sequential scan might still be cheaper, and PostgreSQL is free to choose it. For this page, the evidence I'd want is simple: the same twenty orders, fewer pages visited, and a faster request under representative conditions.
