# 04. Design system findings

Read-only audit on 2026-12-17. Nothing in Figma or the component library was changed.

## Code side: React Storybook

Base URL: https://ktspl-library.khelo.tech/ (public, no login). Read from the Storybook's `index.json`.

- **32 components, 256 stories**, all under one `Components/` group. Every component has an auto-generated docs page and a source path (for example `src/components/Badge/Badge.stories.tsx`).
- Components: Badge, Breadcrumb, Button, CardWrapper, Checkbox, Chip, ChipSelect, Column, Dialog, Divider, FileUpload, Icon, ImageUpload, Input, Loader, Modal, NoContent, Pagination, Popover, ProgressBar, Radio, Row, SearchBar, Select, SidebarModal, Snackbar, Table, Tabs, Textarea, Toggle, Tooltip, Typography.
- **Not in the index:** page shell, side bar, top bar, form-field layout, date, time or calendar picker, stepper, a foundations or tokens page.
- The index gives the agent a machine-readable list of what exists in code, with variants and file paths.

## Design side: Figma "Design System" file

22 pages: Icons, Color, Typography, Shadows, Border Radius, Buttons, Input Fields, Alerts, Checkbox & Radio Button, Toggle, Badges, Tabs, Breadcrumb, Pagination, Empty State, Extra, Dashboard Components, Module Logos, New Components, New Popups, plus two separator pages. The Icons page was not examined in detail. On Dashboard Components only top-level names were read.

**Strengths**
- **Tokens exist and are bound to components**: Purple, Yellow and Gray scales (50 to 900), status colors (Highlight, Success, Warning, Alert), Base White and Black, and a Satoshi type scale (H1 to H7, S1 to S3, B1 to B4 with Medium variants, C1 to C2, and Button Small, Medium, Large). Checked on button and input components: no hard-coded values.
- **Radius and shadow scales exist.** Radius: 2, 4, 8, 12, 16, 20, 24 px and full. Shadows xs to 3xl.
- **Components use variant properties**, for example `Size x State x Icon Left x Icon Right`.
- **Page-level pieces exist in Figma:** Top Bar, Side bar (expanded and collapsed), Module Switcher, Desktop Template, Bottom bar, Sign In, Sign Up, Stepper, Calendar (date, range, month, year), Rating & Review, Notification, Profile Card, Timeline, tournament format cards (single and double elimination, round robin, Swiss, ladder, leaderboard, time based, league plus elimination).

**Problems that block reliable generation**
1. **Duplicates.** Button exists as Primary, Secondary and Tertiary plus two separate sets both named "Buttons-extra". Inputs and badges also exist twice (own page and the Extra page, with different property names). The agent cannot tell which is canonical.
2. **Inconsistent naming.** Default names (`Property 1=Step123`, `Frame 1707484646`, "Component 1vd"), a page header that reads "Input Fields" on the Alerts page, the page name "Typoraphy", a section named after a person, and mixed casing (`Colour=green` against `Color=Purple`).
3. **No spacing tokens** found.
4. **Many-to-one mapping.** Figma has three button sets, Storybook has one `Button` with variants. A mapping table is needed. No Code Connect mappings were seen in search results (not fully verified).

## Figma against Storybook (names only, not verified component by component)

- **In both:** Badge, Breadcrumb, Button, Checkbox, Radio, Toggle, Input, Tabs, Pagination, Loader, empty state (NoContent). Alerts, popups and dropdown probably correspond to Snackbar, Modal, Dialog and Select, but this was not confirmed.
- **In Figma, not in the Storybook index:** Top Bar, Side bar, Stepper, Calendar, Notification, Profile Card, Timeline, tournament cards, Rating & Review, Module Switcher, Page Control.
- **In Storybook, not seen on the Figma pages read:** Chip, ChipSelect, Table, Textarea, Tooltip, Popover, ProgressBar, FileUpload, ImageUpload, Divider, Row, Column, CardWrapper. They may be inside the unexpanded "Atom Components" section.

## Modules named on the Module Logos page (19)

Organisation, Projects, Profiling, Communication, Credentials, Roster, Flow Builder, Grievance, Tournament, Grant Scheme, Fan Engagement, Venue Management, Booking Management, Ticketing Management, Attendance Management, Digital Certificate, Content Management System, Multi Media Management, Form Builder.

This is 19 against the "about 18" in `02`. It can seed `owners.yml`, but the PM should confirm the real module list.

Sources: see `sources.md` (S4, S5).
