---
"@smolagents-ts/exec-remote": patch
---

Fix the E2B backend's guest-output handling: the vendor's stream callbacks deliver chunks, not lines, so two lines could arrive in one chunk or a frame be split across chunks and be lost. The backend now buffers and splits chunks before parsing frames.
