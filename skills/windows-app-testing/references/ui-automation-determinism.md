# UI Automation Determinism

Flake usually comes from timing and environment variability.

## Stabilization Checklist

- wait on explicit UI-ready markers
- control window size and scaling
- disable or control animations in test mode
- seed deterministic data where possible
- fail fast on unhandled exceptions

## Screenshot-Driven UI Loop

1. Run one deterministic smoke path for the target workflow.
2. Capture screenshots at key states (entry, modal/dialog, action result, final state).
3. Review screenshots against expected UI outcomes and identify visual or flow gaps.
4. Apply UI fixes and rerun the same path.
5. Repeat until screenshots and assertions are both stable.

Use this as the default loop for desktop UI changes.

## Success Evidence

Capture on pass:
- step-by-step screenshots for the critical workflow
- automation trace when available

## Failure Evidence

Capture on failure:
- screenshot
- app logs
- automation trace
- relevant state snapshot
