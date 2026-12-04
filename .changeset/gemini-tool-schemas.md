---
"@smolagents-ts/core": patch
"@smolagents-ts/models": patch
---

Fix two Gemini-only defects: tool schemas now travel as parametersJsonSchema, and the thoughtSignature is replayed on tool calls. Also price Gemini runs instead of reporting zero cost.
