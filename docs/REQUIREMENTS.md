# GIKI Padel Court Booking System — Requirements

**Project**: Microsoft Club · Code2Launch  
**Location**: GIKI Campus (Ghulam Ishaq Khan Institute of Engineering Sciences and Technology)

---

## User Requirements

| # | Requirement |
|---|-------------|
| 1 | Players can sign up with full name, email, and password |
| 2 | Players can log in and log out |
| 3 | Players can browse all available padel courts |
| 4 | Players can view 1-hour time slots for a court on a chosen date |
| 5 | Taken slots (booked by any player) are shown as disabled |
| 6 | Past slots are shown as disabled |
| 7 | Players can confirm a booking for one 1-hour slot |
| 8 | The system prevents double-booking at the database level |
| 9 | Players can describe their preferred time in natural language and receive a court/slot suggestion |
| 10 | The AI suggestion pre-fills the booking form; the player must confirm explicitly |
| 11 | Players can view all their bookings (upcoming and past) |
| 12 | Players can edit the time and/or court of an upcoming booking |
| 13 | Players can cancel an upcoming booking (with a confirmation prompt) |
| 14 | All times are displayed in Asia/Karachi (PKT, UTC+5) |

---

## User Roles

There is **one** user role: **Player**.

No admin, no owner, no manager role. Every registered user has identical permissions limited to their own data via Row Level Security.

---

## User Journey

### Sign Up → Play → Manage

1. **Land on /auth** — presented with login / sign-up tabs.
2. **Sign Up** — enter full name, email, password → account created → directed to log in.
3. **Log In** — enter credentials → redirected to `/` (Courts page).
4. **Browse Courts** — see Court 1, 2, 3 cards. Select a court and date.
5. **Pick a Slot** — SlotPicker shows all 1-hour slots 08:00–22:00. Taken and past slots are disabled (greyed / strikethrough).
6. **AI Assist (optional)** — type a natural-language request (e.g. "tomorrow 7pm any court"). The AI suggests a court and slot which are pre-filled in the form.
7. **Confirm Booking** — click "Confirm Booking". A success toast appears.
8. **Manage Bookings** — navigate to `/bookings`. See upcoming and past bookings.
9. **Edit** — click "Edit" on an upcoming booking → modal opens with SlotPicker → choose new time/court → save.
10. **Cancel** — click "Cancel" → confirmation dialog → confirmed → booking deleted, success toast shown.
11. **Logout** — click "Logout" in the navbar → redirected to /auth.

---

## Screen Structure

### `/auth` — Authentication
- Tab toggle: Log In / Sign Up
- **Sign Up fields**: Full Name, Email, Password (≥6 chars)
- **Log In fields**: Email, Password
- Inline validation with field-level error messages
- Toast for success/error
- Redirect to `/` if already logged in

### `/` — Courts & Booking (protected)
- Court selector (dropdown)
- Date picker (minimum: today in Asia/Karachi)
- SlotPicker: 14 slots per day (08:00–21:00 start), color-coded:
  - 🟢 Free (clickable)
  - 🟩 Selected
  - 🔴 Taken (disabled, strikethrough)
  - ⬜ Past (disabled)
- Booking summary once slot is selected
- "Confirm Booking" button
- AI Assistant box:
  - Text input (max 300 chars)
  - "Ask AI" button
  - On response: pre-fills court, date, and slot
  - Yellow note banner explaining the pre-fill

### `/bookings` — My Bookings (protected)
- **Upcoming section**: Bookings with start_time > now
  - Edit button → opens edit modal
  - Cancel button → shows ConfirmDialog
- **Past section**: Bookings with end_time ≤ now (read-only)
- Empty states for each section
- Edit modal:
  - Court dropdown
  - Date picker
  - SlotPicker (current booking's slot excluded from "taken")
  - Save / Cancel buttons

### Navbar (all protected pages)
- Brand: 🎾 GIKI Padel
- Links: Courts | My Bookings
- User name (from auth metadata)
- Logout button

---

## Mermaid Flowchart — User Flow

```mermaid
flowchart TD
    A([Start]) --> B[Visit App]
    B --> C{Logged in?}
    C -- No --> D[/auth page]
    D --> E{Action}
    E -- Sign Up --> F[Fill name/email/password]
    F --> G{Valid?}
    G -- No --> H[Show field errors]
    H --> F
    G -- Yes --> I[Account created ✓]
    I --> D
    E -- Log In --> J[Enter email/password]
    J --> K{Auth OK?}
    K -- No --> L[Show error toast]
    L --> D
    K -- Yes --> M

    C -- Yes --> M[/ Courts page]
    M --> N[Select court + date]
    N --> O[SlotPicker loads available slots]
    O --> P{Use AI?}
    P -- Yes --> Q[Type natural-language prompt]
    Q --> R[Edge Function calls Gemini]
    R --> S{AI response valid?}
    S -- No --> T[Show error toast]
    T --> M
    S -- Yes --> U[Pre-fill court/date/slot]
    U --> V[Review suggestion]
    P -- No --> V[Pick slot manually]
    V --> W{Slot selected?}
    W -- No --> N
    W -- Yes --> X[Click Confirm Booking]
    X --> Y{DB insert OK?}
    Y -- Conflict --> Z[Toast: Slot just got taken!]
    Z --> O
    Y -- Success --> AA[Toast: Booking confirmed! 🎾]
    AA --> M

    M --> BB[/bookings page]
    BB --> CC{Action}
    CC -- Edit --> DD[Open Edit Modal]
    DD --> EE[Pick new court/date/slot]
    EE --> FF[Save Changes]
    FF --> BB
    CC -- Cancel --> GG[ConfirmDialog]
    GG -- Confirm --> HH[Delete booking]
    HH --> BB
    GG -- Cancel --> BB
    BB --> II[Logout]
    II --> D
```
