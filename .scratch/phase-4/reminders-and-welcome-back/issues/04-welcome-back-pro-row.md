# 04: Welcome back Pro row

**What to build:** Welcome back shows a Pro row with four states: checking (the launch check is running), found (Pro unlocked), not found, and could not check (offline or a store error). Not found and could not check show **Restore purchase**, which runs the existing restore purchase flow and updates the row. The state comes from one pure decision mapped from the existing entitlement check, so no purchase logic is added. Copy is a first draft for the owner to approve. Tested at seam B.

**Blocked by:** 03 (Welcome back screen and Restore row)

**Status:** ready-for-agent

- [ ] The row says checking until the check has an answer, never "not found" early
- [ ] Pro found shows an unlocked state and no Restore purchase
- [ ] Not found shows Restore purchase
- [ ] Could not check (offline or store error) says so and shows Restore purchase
- [ ] A successful Restore purchase turns the row to found
- [ ] The pure decision has seam B tests for all four states; lint and typecheck pass
