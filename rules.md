# Development Rules

## Must Follow
- Use ONLY free and open-source libraries
- Never use any paid APIs or services
- All data stored in localStorage only
- App must work fully offline after first load
- No environment variables required to run the app
- Must be deployable to Vercel with zero configuration
- Never use FontAwesome Pro — use Lucide React only
- All currency in Indian format: ₹1,23,456 using Intl.NumberFormat

## Code Standards
- React functional components with hooks only
- Use React Context + useReducer for global state
- Separate utility files: storage.js, dateUtils.js, pdfExport.js, whatsapp.js
- All components in /src/components folder
- No inline styles — Tailwind CSS classes only
- All localStorage operations wrapped in try/catch
- Generate UUIDs using crypto.randomUUID()

## UI Rules
- Mobile-first, responsive from 375px to 1280px
- Primary color: #E53935 (Khatabook red)
- Background: #FFFFFF
- Success: #22C55E | Warning: #F59E0B | Danger: #EF4444
- Bottom navigation bar fixed at bottom on all pages
- Smooth Tailwind CSS transitions between views
- Toast notifications for every user action (no paid library)
- Confirmation modals for all destructive actions
- Empty states with SVG illustration + CTA when no data exists

## Testing Rules (Agent must verify in browser)
- After building each feature, open the browser and test it
- Verify localStorage reads and writes work correctly
- Verify PDF download works
- Verify WhatsApp link opens with correct pre-filled message
- Verify responsive layout on mobile screen size (375px)
- Verify all filter tabs on Bills page work correctly
- Verify auto bill generation logic triggers on day 28+
