# BMS Dashboard: PRD Section (Functional Requirements)

Status: Draft, 2026-11-19. Source: user feedback on the live dashboard (see BMS\Dashboard.png).

## Functional Requirements: Booking Dashboard

### 1. Purpose
The dashboard gives a booking admin a quick view of how their venues are performing: bookings, revenue and how fully slots are used. Every number and chart should be clear about what it shows, for which period and for which venues.

### 2. What the admin sees
The admin sees only the venues they have access to. A cluster admin sees all venues in their cluster. A venue admin sees only their own venue(s). All numbers, charts and filters follow this access.

### 3. Filters

| ID | Requirement |
|---|---|
| F-1 | The page has filters for **Date range**, **Venue** and **Sport**, placed at the top of the page. |
| F-2 | Date range options: Today, Last 7 days, Last 30 days, This month, This year, Custom range. Default is **Last 30 days**. |
| F-3 | Venue and Sport allow multiple selections. By default, all are selected. |
| F-4 | All charts and cards respond to the filters, except the cards marked "Today" (see 4.2). |
| F-5 | A one-line summary shows the active filters, e.g. "Last 30 days · All venues · All sports", with a Reset option. |
| F-6 | Every chart and card shows the period it covers, e.g. "Last 30 days", so the admin never has to guess. |
| F-7 | If a venue admin has only one venue, the venue filter is fixed to it and cannot be changed. |

### 4. Summary cards

| ID | Requirement |
|---|---|
| C-1 | The cards are: Total Published Slots, Open Slots, Ongoing Slots, Completed Slots, Full Slots, Cancelled Slots, Today's Revenue, Today's Bookings, Average Occupancy. |
| C-2 | Today's Revenue and Today's Bookings always show **today's** figures, whatever the date filter says. Their info text states this. |
| C-3 | Every card has an info icon with a one-line meaning. |

**Definitions (to confirm with the team)**
- **Average Occupancy** = seats or capacity booked ÷ total seats or capacity available, across the slots in the selected period.
- **Full Slots** = slots where all capacity is booked.

### 5. Info icon on every chart
- **I-1:** Every chart title has an info icon.
- **I-2:** The info text explains three things: what the chart shows, how it is measured or ranked, and which filters it follows.
- **I-3:** It opens on hover, and also on tap or keyboard focus, so it works on mobile.
- **I-4:** The text is in plain language, kept to two or three short lines.

### 6. Charts

**6.1 Peak Booking Hours**
- Shows the number of bookings for each hour of the day, based on slot start time.
- Hovering on a bar shows the hour, number of bookings and revenue.

**6.2 Top Sports**
- Ranks sports by **number of bookings**. The axis is labelled "Bookings".
- All bars use one colour. Colour does not carry meaning, because red and green suggest good and bad.
- Hovering shows the sport, bookings, revenue and share of total bookings.

**6.3 Top Venues by Revenue**
- Ranks venues by revenue.
- The **full venue name** must always be readable and never cut off.
- A bar must not grow oversized when only a few venues have data.
- Hovering shows venue, revenue, bookings and occupancy.
- **If only one venue is in view** (the venue admin, or the admin has filtered to one venue), the chart changes to **Revenue by Facility / Zone** for that venue. The title changes too, and a short note explains why.

**6.4 Highest Revenue Slots**
- Shows the top 7 slots by revenue.
- Each row shows **the venue name first**, then facility or zone, date and time. Time alone is not enough, because the same time range exists at many venues.
- Two different slots must never look identical in the list.
- Hovering shows venue, facility or zone, sport, date, time, revenue, bookings, capacity and occupancy %.

**6.5 Least Used Slots**
- Shows the 7 slots with the lowest occupancy.
- Only **completed slots** are considered. Upcoming or open slots are excluded, otherwise unbooked future slots would fill the list. The info text says this.
- If several slots have the same occupancy, the older slot comes first. (Confirm tie rule.)
- The row labels and hover details are the same as in 6.4.
- The scale fits the data, so small values are still visible. Occupancy % is shown as text next to each bar.

**6.6 Weekly Occupancy**
- Shows average occupancy for Monday to Sunday.
- Points are joined with straight lines. No smoothing, because a smooth curve suggests values that don't exist.
- Hovering shows the day, occupancy % and booked versus total capacity.

**6.7 Monthly Revenue**
- Shows revenue for each month of the selected year, as bars.
- **Future months are left empty, not shown as ₹0.** A zero looks like "no revenue", which is wrong for a month that hasn't happened.
- The current month is marked "so far".

**6.8 All charts**
- Axis numbers are round and evenly spaced (₹0, ₹2k, ₹4k, ₹6k), not uneven values like ₹2k, ₹3k, ₹5k.
- Money is shown in Indian format (₹16,324). Short form (₹26k) is used on axes.
- Hover details show complete, accurate information. Nothing is cut off or approximate.

### 7. Empty, loading and error states

| ID | Requirement |
|---|---|
| S-1 | While data loads, each chart shows a placeholder. |
| S-2 | If a chart has no data for the chosen filters, it shows a friendly message such as "No bookings for this period. Try a wider date range." It must not show an empty graph. |
| S-3 | If one chart fails to load, only that chart shows an error with a Retry option. The rest of the page keeps working. |

### 8. Mobile and tablet
- **M-1:** Cards and charts stack into a single column on small screens.
- **M-2:** Charts stay readable, with a minimum height, and labels are not squeezed or cut off.

### 9. Out of scope for this version
- Exporting the dashboard or charts.
- Comparing two periods side by side.
- Click-through from a chart to the detailed booking list.

### 10. Open points for the team to confirm

| # | Question |
|---|---|
| O-1 | Top Sports, Peak Hours: is a "booking" counted per booking, per seat or per person? |
| O-2 | Is revenue counted when a booking is made, when payment is received, or after refunds are deducted? The same rule must apply to every revenue number on this page. |
| O-3 | Does Average Occupancy count cancelled slots? Does it count slots that haven't happened yet? |
| O-4 | Should Highest Revenue Slots look at a single slot on a single date, or the same time slot combined across days? This document assumes a single slot on a single date. |
| O-5 | Weekly Occupancy shows 3% at most in the current data. Is this the true figure or a calculation issue? |
