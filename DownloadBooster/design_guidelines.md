# Design Guidelines: Parallel Download Accelerator

## Design Approach

**Selected Approach:** Design System - Modern Developer Tool Aesthetic

Drawing inspiration from Linear, Vercel, and Railway's information-dense, developer-focused interfaces. This utility tool prioritizes clarity, real-time feedback, and efficient workflows over visual flourish.

**Core Principles:**
1. Information clarity above decoration
2. Purposeful hierarchy for real-time data
3. Professional, distraction-free workspace
4. Instant visual feedback for all actions

---

## Typography

**Font Stack:**
- Primary: Inter (Google Fonts) - exceptional readability for UI and data
- Monospace: JetBrains Mono (Google Fonts) - for logs, technical output, URLs

**Hierarchy:**
- Page Title (h1): 2rem (32px), font-weight 700, tracking tight (-0.02em)
- Section Headers: 1.125rem (18px), font-weight 600
- Body/Instructions: 0.9375rem (15px), font-weight 400, line-height 1.6
- Input Labels: 0.8125rem (13px), font-weight 500, uppercase, letter-spacing 0.05em
- Log Output: 0.8125rem (13px), monospace, line-height 1.5
- Stats Display: 0.875rem (14px), font-weight 500, tabular-nums

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 3, 4, 6, 8, 12, 16
- Micro spacing (form gaps, inline): p-2, gap-2, space-x-3
- Component padding: p-4, p-6
- Section spacing: py-8, py-12, mb-6
- Container margins: mx-auto with max-w-4xl

**Container Structure:**
- Single-page utility layout centered on viewport
- Maximum width: max-w-4xl (896px) for optimal readability
- Viewport padding: px-4 (mobile), px-6 (desktop)
- Vertical centering: min-h-screen flex items-center on outer wrapper

**Grid System:**
- Input row: Flexbox with gap-3 for URL input + parts input + button
- Stats section: Single row, left-aligned data display
- Progress: Full-width below stats
- Log panel: Full-width, fixed height with scroll

---

## Component Library

### Header Section
- **Page Title** with subtle descriptive tagline below
- Brief instruction text (1-2 sentences) explaining functionality
- Compact, efficient header - no decorative elements

### Input Controls
**URL Input:**
- Full flex-grow width, rounded-lg borders
- Placeholder text: "https://example.com/large-file.zip"
- Clear focus states with visible outline
- Height: h-11 for comfortable touch targets

**Parts Selector:**
- Number input, fixed width (w-24)
- Min/max indicators visible (1-16)
- Stepper controls clearly visible

**Download Button:**
- Primary action styling, h-11 to match inputs
- Icon: Download arrow or parallel lines symbol (Heroicons)
- Text: "Start Download"
- Disabled state when actively downloading

### Stats Display
**Real-time Metrics Panel:**
- Single horizontal row above progress bar
- Layout: Flex with gap-6 between stat pairs
- Each stat: Label (muted, smaller) + Value (prominent, tabular-nums)
- Display: Total Size / Received / Parts / Speed (bytes/sec)
- Updates in real-time without layout shift

### Progress Indicator
**Progress Bar:**
- Full-width, height h-3
- Rounded ends (rounded-full)
- Smooth transitions (transition-all duration-300)
- Percentage label positioned above right edge (absolute positioning)
- Indeterminate state for unknown total size

### Activity Log
**Log Panel:**
- Fixed height: h-64 or h-80 for scrollable area
- Monospace font for all log entries
- Auto-scroll to bottom on new entries
- Each log line: timestamp + message
- Subtle alternating row treatment for readability
- Border radius: rounded-lg with subtle border
- Padding: p-4

### Status Indicators
**Connection Status:**
- Small pill badge in top-right of log panel
- States: "Connected" / "Connecting" / "Disconnected"
- Icon + text label

**Download State Messaging:**
- Info notifications for: "No content-length fallback", "Range not supported"
- Success confirmation on completion with file size
- Error states with clear messaging
- Position: Above log panel, dismissible

---

## Information Architecture

**Visual Flow (Top to Bottom):**
1. **Header Zone** (compact)
   - Title + tagline
   - Brief instructions

2. **Action Zone** (prominent)
   - Input row (URL + Parts + Button)
   - Clear visual weight, primary focus area

3. **Feedback Zone** (real-time)
   - Stats display (single row)
   - Progress bar with percentage
   - Spacing: mb-6 after progress

4. **Detail Zone** (scrollable)
   - Activity log panel
   - Connection status indicator

**Spacing Rhythm:**
- Header to Action: mb-8
- Action to Stats: mb-6
- Stats to Progress: mb-3
- Progress to Log: mb-6

---

## Component Specifications

### Form Controls
- All inputs: rounded-lg, border thickness 1.5px, px-4 py-2.5
- Focus rings: ring-2 ring-offset-2
- Disabled states: reduced opacity (opacity-60) with cursor-not-allowed

### Cards/Panels
- Log panel: rounded-lg with border, subtle elevation via border treatment
- No heavy shadows - clean, flat aesthetic with defined edges
- Background separation through border and subtle fill

### Interactive States
- Buttons: Hover with subtle transform (scale-[1.02]), active with scale-[0.98]
- Inputs: Focus with visible ring, hover with subtle border emphasis
- All transitions: duration-150 ease-in-out

### Icons
**Icon Library:** Heroicons (outline style)
- Download icon for primary button
- Signal/wifi icon for connection status
- Play/pause for active download state
- Check circle for completion
- Alert triangle for errors
- Size: w-5 h-5 for buttons, w-4 h-4 for inline status

---

## Accessibility

- All form inputs have associated labels (sr-only if needed for visual design)
- Progress bar has aria-valuenow, aria-valuemin, aria-valuemax, aria-label
- Button disabled states with aria-disabled
- Log region marked as aria-live="polite" for screen reader updates
- Color contrast: All text meets WCAG AA standards minimum
- Focus indicators visible and clear on all interactive elements
- Keyboard navigation: Tab order follows visual flow

---

## Responsive Behavior

**Mobile (< 768px):**
- Stack input row vertically: flex-col with gap-3
- URL input: Full width
- Parts input: Half width, button: Half width (flex-row for these two)
- Reduce log panel height: h-56
- Stats display: Stack vertically or 2-column grid

**Desktop (≥ 768px):**
- Horizontal input row as specified
- Full feature set visible
- No collapsing needed - single focused interface

---

## Performance Considerations

- Virtualize log entries if exceeding 1000 lines
- Debounce stats updates to 100ms intervals
- Use CSS transforms for progress bar (GPU acceleration)
- Lazy load icon library, preload critical icons

---

## Images

**No images required.** This is a utility tool interface where imagery would be distracting. The interface is purely functional with no hero section, decorative graphics, or illustrations. Focus remains on data, controls, and real-time feedback.