---
name: Tooltip
tier: intermediate
topics: portals, layout effects, aria, union props
order: 1070
---
`Tooltip` wraps one trigger element (`children`). Props `content`, `placement` (`top` default, `bottom`, `left`, `right`), `align` (`start`, `center` default, `end`) and `delayMs` (300).

- Hovering the trigger shows the tooltip after `delayMs`, and leaving first cancels it. Focus shows it at once. Blur, leaving and Escape hide it. So does scrolling.
- Add the handlers with `cloneElement` and still call the ones the trigger already has. While visible, the trigger has `aria-describedby` pointing to the tooltip.
- The tooltip is a `role="tooltip"` `<div>` portaled to `document.body`, `position: fixed`, 8px from the trigger. `align` moves it along the trigger's edge: `start` lines up the near edges, `end` the far ones. `left` and `right` center it vertically.
- Measure it before it shows, in a layout effect, so it never paints at the wrong spot. When the chosen side has no room in the viewport, use the opposite side.
- `align` is only allowed with `top` or `bottom`. At the bottom of the starter, every `@ts-expect-error` line must be an error, and nothing else may be.
