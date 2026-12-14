---
title: "CompletableFuture vs Future: What Problem Are We Actually Solving?"
date: 2026-10-11
status: post
category: Backend Engineering
excerpt: "A look at waiting for results, composing asynchronous work, and handling failures with Future and CompletableFuture."
lang: en
---

Suppose a checkout page needs a delivery quote. I send the lookup to a worker thread, get a `Future` back, and immediately call `get()`. The worker is busy, but so am I: I'm sitting there waiting for the worker.

That made me wonder what I actually wanted from the asynchronous call. In this example, it's a way to say “when the price arrives, format it for the page.”

## 1. Ask a worker for a price

Here's a small stand-in for the lookup. It returns a price in yen so we can follow the same number through both versions. The examples use an application-managed `ExecutorService` named `pool`.

```java
Future<Integer> quote = pool.submit(() -> 580);

// The caller can do independent work here.
int yen = quote.get();
System.out.println(yen + " yen"); // 580 yen
```

`submit` hands the task to the executor. `get()` reads the result and waits if the task is still running. If it finished while we were doing other work, the value is already there. The calling method must handle or declare `InterruptedException` and `ExecutionException`.

For a batch job that needs this number before proceeding, that code reads fine to me. The awkward bit comes when a web handler wants to return a pending label to its caller. With this version, it waits for the number before it can even make the label.

## 2. Describe what comes next

```java
CompletableFuture<Integer> quote =
    CompletableFuture.supplyAsync(() -> 580, pool);

CompletableFuture<String> label =
    quote.thenApply(yen -> yen + " yen");
```

Follow the types: `quote` will contain an `Integer`, while `label` will contain a `String`. A handler whose framework accepts a completion stage can return `label` right here. When the quote succeeds, the formatting step produces `"580 yen"`.

`thenApply` doesn't promise a fresh thread. If the price is ready when we attach the function, formatting can happen on the calling thread. If it arrives later, the thread completing the price can do the formatting. That's fine for joining a number and a short string. Calling `label.join()` here would put a wait back into the handler.

## 3. What if the next step is asynchronous too?

Now suppose we have to look up a customer's delivery zone before we can request the price. Our two service methods already return futures.

```java
CompletableFuture<String> zone = findZone(customerId);
CompletableFuture<Integer> price = zone.thenCompose(z -> fetchQuote(z));
CompletableFuture<String> label = price.thenApply(yen -> yen + " yen");
```

For a customer in zone `"east"`, the first result becomes the argument to `fetchQuote("east")`. If that lookup returns a future for 580, `price` eventually holds 580. Using `thenApply` for the lookup would give us a `CompletableFuture<CompletableFuture<Integer>>`. The extra layer is a clue: our function already did the wrapping. `thenCompose` lets the next step work with the price directly.

## 4. Follow the failure as well

What should checkout display if the quote service is down? For an optional preview, an unavailable label makes sense. A zero-yen quote would tell the customer delivery is free.

```java
CompletableFuture<String> preview = price
    .thenApply(yen -> yen + " yen")
    .exceptionally(error -> "Delivery quote unavailable");
```

```mermaid
flowchart TD
    accTitle: How a delivery quote becomes preview text
    accDescr: The zone feeds the price lookup. Only a successful price reaches the formatter. Either lookup can fail and produce the unavailable label.
    zone["Find delivery zone"] -->|east| price["Fetch quote"]
    price -->|580| format["Format price"]
    format --> ready(["580 yen"])
    zone -. lookup fails .-> recover["Recover at preview boundary"]
    price -. lookup fails .-> recover
    recover --> unavailable(["Delivery quote unavailable"])
```

If the lookup fails, the normal formatting step is skipped. The final stage turns that failure into display text. I'd keep this recovery at the preview boundary. A checkout step that actually charges the customer still needs a valid price.

The question I ask now is whether the caller needs the value here or can hand the remaining work to a stage. That tells me where the wait belongs. [Java CompletableFuture API](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/CompletableFuture.html)
