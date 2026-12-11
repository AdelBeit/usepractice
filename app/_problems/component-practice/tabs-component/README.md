---
name: TabsComponent
tier: intermediate
topics: context, compound components, custom hook, accessibility
order: 430
---
Compound tabs sharing state through context. The page already uses these parts: `Tabs` (`defaultValue`), `TabList` (`label`), `Tab` and `TabPanel` (`value`). Write them and a `useTabs` hook.

- `TabList` is `role="tablist"`. `Tab` is `role="tab"` with `aria-selected` and `aria-controls`. `TabPanel` is `role="tabpanel"`, rendered only when selected.
- Ids come from `useId` and `value`, so two `Tabs` don't clash. A part used outside `Tabs` throws.
