---
type: llm
focus: trace
weight: 1
---

The endpoint handles a payload whose `values` is an array of {field, value} changes and one whose `values` is a single such object: posting either shape stores the event(s), every change in the array is processed, and neither shape crashes or is silently dropped.
