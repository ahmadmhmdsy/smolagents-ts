## What and why

<!-- One concern per pull request. Link the issue agreed before the patch, if one was. -->

## How it was tested

<!-- Name the commands you ran. pnpm gate is the whole proof; name the targeted runs used while working. -->

- [ ] `pnpm gate` exits 0, or the parts the change touches were run and the rest is unchanged
- [ ] A test fails before this change and passes after it, or the change is documentation only
- [ ] A changeset is included when a published package's behaviour changed (`pnpm changeset`)
- [ ] The guides and package READMEs that described the old behaviour are updated
- [ ] A new guide example is copied from a gate test, as `docs/guides/README.md` requires, if a guide was added or changed
- [ ] No key, token or captured private response is in the diff
- [ ] AI assistance is disclosed below, if used, and a person can explain every line

## Notes for the reviewer

<!-- Frozen surfaces (SOUL.md, the rule modules, _templates, the licence files and README line one) stay untouched unless the owner approved the change. Say what you could not verify and why. -->
