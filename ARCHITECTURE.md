# SaaS Inbox Dashboard UX Plan

## 1. UX Structure

The dashboard is an operational inbox, not a marketing surface. The first authenticated screen is the inbox with dense, scannable conversation data.

- Login: split layout with a compact credential panel and product context.
- Inbox: three-column desktop layout with navigation, conversation sidebar, and active conversation.
- Conversations: focused conversation list for team-wide triage, assignment, status, and priority scanning.
- Settings: account, team, SMS, notifications, and security settings.
- Widget customization: live preview next to controls for colors, launcher text, welcome text, and capture rules.

Responsive behavior:

- Desktop: persistent left navigation, conversation list, active thread.
- Tablet: compact navigation and resizable-feeling content columns.
- Mobile: bottom navigation, full-width lists, conversation opens as the main view.

Required states:

- Loading skeletons for inbox and settings panes.
- Empty states for no conversations and no selected conversation.
- Unread badges in navigation, sidebar rows, and mobile headers.
- Realtime indicators for online customers, typing, and connection status.

## 2. Component Hierarchy

```txt
RootLayout
├─ LoginPage
└─ DashboardLayout
   ├─ AppSidebar
   ├─ MobileNav
   └─ PageContent
      ├─ InboxPage
      │  ├─ InboxShell
      │  ├─ ConversationSidebar
      │  └─ ConversationThread
      ├─ ConversationsPage
      │  ├─ ConversationTable
      │  └─ EmptyState / LoadingRows
      ├─ SettingsPage
      │  ├─ SettingsSection
      │  └─ PreferenceRow
      └─ WidgetCustomizationPage
         ├─ WidgetControls
         └─ WidgetPreview
```

Shared primitives are kept in `src/components/ui`. Product components are kept in `src/components/dashboard`.

## 3. State Management Strategy

Initial implementation uses colocated React state and mock data. The production path should split state by purpose:

- Server state: TanStack Query for conversations, messages, settings, and widget config.
- Realtime state: Socket.IO client updates the query cache from `message.created`, `conversation.updated`, and `typing.started`.
- Local UI state: selected conversation, open panels, draft text, filters, and widget preview controls.
- Auth state: short-lived JWT in secure storage or HTTP-only cookie, with `/auth/me` hydration.

Unread counts are conversation-level fields from the API. The client treats them as server-owned and only optimistically resets on explicit read actions.

## 4. Routing Strategy

```txt
/login
/inbox
/conversations
/settings
/settings/widget
```

`/` redirects to `/inbox`. Dashboard pages share `src/app/(dashboard)/layout.tsx` so navigation and realtime status remain mounted during route changes.

Fast navigation comes from App Router layouts, preloaded links, and keeping the dashboard shell stable while only page content swaps.
