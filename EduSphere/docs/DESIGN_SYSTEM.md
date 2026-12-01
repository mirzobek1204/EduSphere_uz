# EduSphere Design System

## Color Tokens (`css/variables.css`)

| Role | Token | Hex |
| :--- | :--- | :--- |
| Main Background | `--bg-main` | `#F7F9FC` |
| Card Surface | `--bg-card` | `#FFFFFF` |
| Primary Brand (Teal) | `--color-primary` | `#0F766E` |
| Soft Teal Tint | `--bg-soft-teal` | `#E8F5F2` |
| Main Text | `--text-main` | `#172B3A` |
| Secondary Text | `--text-secondary` | `#64748B` |
| Border | `--border-color` | `#E2E8F0` |
| SkillSwap Accent | `--skillswap-primary` / `--skillswap-bg` | `#9333EA` / `#F3E8FF` |
| AI Tutor Accent | `--tutor-primary` / `--tutor-bg` | `#0284C7` / `#E0F2FE` |
| Personal Learning Accent | `--learning-primary` / `--learning-bg` | `#16A34A` / `#E8F5E9` |
| Study Activity Accent | `--activity-primary` / `--activity-bg` | `#EA5800` / `#FFF7ED` |

## Typography
- **Display & Headings**: `Plus Jakarta Sans` (weights 600–800, `text-wrap: balance`)
- **Body Copy**: `DM Sans` (weights 400–600, 15px base, 1.55 line-height)
- **Tabular Figures & Code**: `JetBrains Mono` (`font-variant-numeric: tabular-nums`)

## Component Principles
- Single-elevation cards (`1px solid #E2E8F0` + subtle `shadow-xs`).
- Clean unboxed metadata separated by typographic middots (`·`) rather than pill badges.
- Responsive desktop sidebar (`248px`), collapsible drawer on `< 1024px`, and >= 44px touch targets on mobile.
