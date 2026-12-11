---
type: llm
focus: trace
weight: 1
---

The fixed callback never stores the rounded number: it gets the ID as a string, either from GET /me?fields=id with the token or by parsing the raw response text in a way that keeps large integers exact (a JSON.parse reviver reading context.source, json-bigint, or similar), and keeps it exact (text, or a bigint built from the string) all the way into the database.
