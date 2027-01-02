# Plainday design rules

Read this before changing the interface. Values live at the top of `css/app.css`. `test/design.test.js` checks corners, shadows and text sizes.

## Character

A paper planner: quiet, flat, mostly black on white. The user's own plans are the loudest thing on the page.

## Color

Use variables only, so every look works, including colors people type in.

| Variable | Use |
| --- | --- |
| `--bg` | Page |
| `--soft` | Inputs, selected rows, pale blocks |
| `--line` | Dividers |
| `--mid` | Empty checkboxes, decoration. Never text |
| `--mute` | Secondary text |
| `--ink` | Main text, the main button |
| `--inv` | Text on `--ink` |

- Text contrast is at least 4.5:1 in every look.
- To-do colors and notebook covers are the only other colors. People choose them.
- Color is never the only sign of a state. Add text, a shape or an icon.

## Text

System fonts. Reading sizes are 13, 14, 15, 16 and 17px, titles are 20, 24 and 28px, and large numbers are bigger. Multiply by `--z` so the text size setting works. Nothing below 13px.

## Corners

| Variable | Size | Use |
| --- | --- | --- |
| `--r1` | 4px | Progress bars, small marks |
| `--r2` | 8px | Chips, timeline blocks, parts inside a control |
| `--r3` | 12px | Inputs, menu rows, controls |
| `--r4` | 16px | Cards, messages |
| `--r5` | 24px | Buttons, dialogs, bottom sheets |

Round icon buttons and checkboxes use 50%, and switches use 99px. The corner setting scales the five sizes through `--k`.

## Depth

Lists use dividers and cards use a 1px outline. Shadows are only for things that float.

| Variable | Use |
| --- | --- |
| `--s1` | The moving part of a control |
| `--s2` | Messages, pull to sync |
| `--s3` | Dialogs, the input sheet |

## Space

Use 4, 8, 12, 16, 24 and 32px for new work. Tappable things are 44px on phones where they fit.

## Motion

State changes take about 0.2s and movement 0.25–0.5s, with `--e`. Everything must still work with `.calm`, which removes movement.

Dragging is a mouse shortcut. Anything it does must also work by opening the item.

## Words

Say what a button does or what happened. No reassurance, no slogans. Every string exists in all four languages.

## Avoid

- Gradients, glows and decorative shadows
- More than one filled `--ink` button in a group
- A new size when one above is close enough
- Hiding an action behind hover only

Structure inspired by [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) (MIT).
