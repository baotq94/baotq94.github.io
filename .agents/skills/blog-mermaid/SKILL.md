---
name: blog-mermaid
description: Use when drafting or reviewing Mermaid diagrams for this Astro blog, choosing a diagram for a passage, or checking whether newer Mermaid syntax works on the site.
---

# Write a blog diagram

## Diagram syntax and use cases

1. [Flowchart](https://mermaid.js.org/syntax/flowchart.html) — Trace a cache lookup through hit, miss, and refill paths.
2. [Grid Layout](https://mermaid.js.org/syntax/grid-layout.html) — Align the old and new checkout flows in fixed rows and columns so readers can compare the same step on each side. This flowchart layout requires Mermaid 12.3.0 or later.
3. [Swimlanes (beta)](https://mermaid.js.org/syntax/swimlanes.html) — Follow a refund across customer support, billing, and the bank. Each lane shows who owns a step.
4. [Sequence Diagram](https://mermaid.js.org/syntax/sequenceDiagram.html) — Show two clients saving the same version of a record and the order in which the server replies.
5. [Class Diagram](https://mermaid.js.org/syntax/classDiagram.html) — Explain how two storage adapters implement the same repository interface and which service depends on it.
6. [State Diagram](https://mermaid.js.org/syntax/stateDiagram.html) — Show which events move an order from pending to paid, cancelled, or refunded.
7. [Entity Relationship Diagram](https://mermaid.js.org/syntax/entityRelationshipDiagram.html) — Show how one order can contain many line items and how each item refers to a product.
8. [User Journey](https://mermaid.js.org/syntax/userJourney.html) — Walk through a first-time contributor’s experience and show where confidence drops or recovers.
9. [Gantt](https://mermaid.js.org/syntax/gantt.html) — Plan a migration with overlapping work, dependencies, and a cutover date.
10. [Pie Chart](https://mermaid.js.org/syntax/pie.html) — Show what share of a fixed monthly hosting bill comes from compute, storage, and traffic.
11. [Quadrant Chart](https://mermaid.js.org/syntax/quadrantChart.html) — Compare proposed improvements on two axes, such as implementation effort and reader impact.
12. [Requirement Diagram](https://mermaid.js.org/syntax/requirementDiagram.html) — Trace a requirement such as keyboard navigation to the component that satisfies it and the test that verifies it.
13. [Use Case Diagram (beta)](https://mermaid.js.org/syntax/usecase.html) — Show which actions a reader, author, and editor can perform in a publishing system.
14. [GitGraph](https://mermaid.js.org/syntax/gitgraph.html) — Explain why a hotfix appears on two release branches by tracing the branch and merge history.
15. [C4 Diagram](https://mermaid.js.org/syntax/c4.html) — Introduce a system in context, then zoom in to its containers or components at a consistent level of detail.
16. [Mindmap](https://mermaid.js.org/syntax/mindmap.html) — Organize the questions in a debugging guide into branches for storage, network, and application behavior.
17. [Timeline](https://mermaid.js.org/syntax/timeline.html) — Reconstruct an outage from the first alert through mitigation and recovery.
18. [ZenUML](https://mermaid.js.org/syntax/zenuml.html) — Walk through a nested service call with a retry loop using code-like sequence notation.
19. [Sankey](https://mermaid.js.org/syntax/sankey.html) — Trace a measured volume of requests from ingress to cache or origin, with link widths showing how many take each path.
20. [XY Chart](https://mermaid.js.org/syntax/xyChart.html) — Plot measured response time against concurrent users to show where latency starts rising.
21. [Block Diagram](https://mermaid.js.org/syntax/block.html) — Lay out the fixed stages of a processor pipeline when their relative positions help explain how data moves.
22. [Packet](https://mermaid.js.org/syntax/packet.html) — Show the bit offsets and widths of fields in a binary header so readers can decode a sample.
23. [Kanban](https://mermaid.js.org/syntax/kanban.html) — Show which migration tasks are queued, in progress, or complete at a particular point in the project.
24. [Architecture (beta)](https://mermaid.js.org/syntax/architecture.html) — Map a deployment’s gateway, services, database, and network boundaries.
25. [Radar (beta)](https://mermaid.js.org/syntax/radar.html) — Compare several systems across the same scored dimensions when the scales and scoring method are explicit.
26. [Event Modeling](https://mermaid.js.org/syntax/eventmodeling.html) — Trace a booking from the user’s command through the recorded event to the availability view the next user sees.
27. [Treemap](https://mermaid.js.org/syntax/treemap.html) — Break down bundle size by package and module, using nested areas sized by bytes.
28. [Venn (beta)](https://mermaid.js.org/syntax/venn.html) — Show which permissions two roles share and which belong to just one role.
29. [Ishikawa](https://mermaid.js.org/syntax/ishikawa.html) — Group possible causes of slow builds under dependencies, tooling, code, and infrastructure during an investigation.
30. [Wardley (beta)](https://mermaid.js.org/syntax/wardley.html) — Map the services a reader-facing feature depends on and how far each has evolved toward a commodity.
31. [Cynefin (beta)](https://mermaid.js.org/syntax/cynefin.html) — Explain why a routine deployment follows a checklist while an unfamiliar failure calls for investigation or experiments.
32. [TreeView (beta)](https://mermaid.js.org/syntax/treeView.html) — Show where a contributor adds a post and which configuration file defines its front matter.
33. [Agentflow](https://mermaid.js.org/syntax/agentflow.html) — Describe how a writing agent takes a brief, drafts text, invokes a checker, and routes the result for review.

## Look up and try the syntax

Use the **Diagram Syntax** sidebar to discover additions to this list. Open the linked page for the chosen diagram and check its declaration, smallest example, and version notes. [Official syntax index](https://mermaid.js.org/intro/syntax-reference.html)

Paste the diagram source, without the Markdown fence, into the [Mermaid Live Editor](https://mermaid.live/). Start with the documented example and replace its nodes, messages, or values with facts from the post. Check the result again in the blog using the steps below.

## Write the fenced block

Use a Markdown fence labeled `mermaid`. Match the language, names, and level of detail of the surrounding post. Use a short accessible title and description where the grammar supports them. Keep the conclusion understandable in the surrounding text.

For example, a post explaining a stale update could show the version numbers on the competing requests:

```mermaid
sequenceDiagram
    accTitle: Two editors save version 4
    accDescr: Ana saves first. Ben's update still expects version 4, so it conflicts.
    participant A as Ana
    participant S as Server
    participant B as Ben
    A->>S: Save using version 4
    S-->>A: Saved as version 5
    B->>S: Save using version 4
    S-->>B: Version conflict
```

## Check it in the blog

1. Check the resolved package version with `npm ls mermaid`. The online reference and Live Editor can be newer than the site's installed renderer. For beta syntax or diagrams requiring plugins, check the version notes and the site's [renderer configuration](../../../src/lib/diagrams.ts).
2. Preview the post locally with `npm start`. Look for a rendered SVG in `figure.mermaid-diagram`. A visible Mermaid code block is the site's fallback when rendering fails.
3. Check labels, arrows, and reading order at a narrow and a wide viewport. If the diagram fails, try the smallest documented example of that type using the installed version, then restore the article's details. If the type needs an unavailable renderer, choose a supported form that answers the same question.
4. For a changed post, run the repository's [content checks](../local-development/SKILL.md#verify-the-result).
