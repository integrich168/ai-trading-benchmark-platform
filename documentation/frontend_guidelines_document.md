# Frontend Guideline Document

This document outlines the frontend setup, architecture, design principles, and technologies for the **AI Trading Benchmark Platform**. It’s written in everyday language so that anyone—technical or not—can understand how the frontend is organized and why certain choices were made.

---

## 1. Frontend Architecture

### Overview
- **Framework**: We use **Next.js (App Router)** as our frontend framework. Next.js lets us build pages and API routes together, and it supports server-side rendering (SSR) out of the box for fast, SEO-friendly pages.
- **UI Library**: **shadcn/ui** (built on **Radix UI**) provides ready-made, accessible React components. We style them with **Tailwind CSS** for a consistent look and feel.
- **Language**: The entire code is written in **TypeScript**, giving us type safety and reducing runtime errors.

### Why This Architecture?
- **Scalability**: File-based routing in Next.js and its App Router makes it simple to add new pages, API routes, and nested layouts as the platform grows.
- **Maintainability**: A component-based architecture (React + shadcn/ui) means each piece of UI lives in its own file. This keeps code organized and easy to update.
- **Performance**: SSR for static content, plus client-side interactivity only where needed, reduces load times and improves user experience.

---

## 2. Design Principles

Our guiding principles ensure the platform is easy to use, accessible, and works on any device.

1. **Usability**
   - Clear navigation and labels. Users can find and manage their trading agents without confusion.
   - Responsive layouts that adapt to desktops, tablets, and phones.

2. **Accessibility**
   - All components follow WCAG guidelines. We use semantic HTML, proper ARIA roles, and high-contrast text.
   - shadcn/ui and Radix UI come with built-in accessibility features.

3. **Consistency**
   - Reuse the same colors, spacing, and typography across the app.
   - Tailwind CSS utility classes keep styles uniform.

4. **Performance**
   - Lazy-load non-critical components (e.g., charts) to speed up initial page loads.
   - Optimize images and assets using Next.js Image component and built-in optimizations.

---

## 3. Styling and Theming

### Styling Approach
- **Utility-First CSS**: We use **Tailwind CSS**. Instead of writing custom CSS for everything, we apply small, composable classes (e.g., `p-4`, `text-gray-700`, `bg-blue-50`) directly in our JSX.
- **No External Preprocessors**: Tailwind covers most needs so we don’t rely on SASS or LESS.

### Theming
- **Library**: We use **next-themes** to handle light and dark mode switching.
- **Implementation**: A single `<ThemeProvider>` wraps the app. Users toggle themes, and the choice persists in localStorage.

### Visual Style
- **Overall Style**: A modern, flat design with subtle glassmorphism touches on cards and modals for depth.
- **Color Palette**:
  - Primary: #2563EB (blue-600)
  - Primary Light: #3B82F6 (blue-500)
  - Secondary: #10B981 (emerald-500)
  - Accent: #FBBF24 (amber-400)
  - Neutral Light: #F3F4F6 (gray-100)
  - Neutral Dark: #1F2937 (gray-800)
  - Background Light: #FFFFFF
  - Background Dark: #111827

- **Typography**:
  - **Font Family**: _Inter_, a clean, easy-to-read sans-serif font.
  - **Headings**: Bold weight (e.g., `font-semibold`) to stand out.
  - **Body Text**: Regular weight (e.g., `font-normal`) with line-height for readability.

---

## 4. Component Structure

### Organization
- **`app/`**: Holds page folders and layout files (Next.js App Router).
- **`components/`**: Reusable React components (buttons, cards, modals, charts).
- **`components/charts/`**: Specialized chart components for financial data.
- **`lib/`**: Utility functions (e.g., authentication helpers).

### Best Practices
1. **Single Responsibility**: Each component does one thing (e.g., a `TradeTable` only renders trade data).
2. **Reusability**: Parameterize components via props so they can be used in multiple contexts.
3. **Server vs. Client Components**: Use Next.js server components for data fetching and static parts, and client components only where interactivity is needed (e.g., real-time charts).

---

## 5. State Management

### Current Approach
- **Local State**: `useState` and `useEffect` in client components for small bits of state (e.g., modal open/close).
- **Context API**: For global concerns like theme or authentication state, we wrap the app in React Contexts.

### Future Expansion
- As the dashboard grows (real-time data, multiple agent controls), we plan to introduce **Zustand** for lightweight, scalable global state management. It’s simple and doesn’t require boilerplate like Redux.

---

## 6. Routing and Navigation

- **Routing Library**: Next.js App Router (file-based routing).
- **Layout System**: Shared layouts (`layout.tsx`) define persistent UI (sidebar, header) across dashboard pages.
- **Protected Routes**: We check user sessions in Next.js middleware or in server components. Unauthenticated users get redirected to `/login`.
- **Navigation**: A sidebar menu lists major sections: Dashboard Home, Agents, Benchmarks, Settings.

---

## 7. Performance Optimization

1. **Server-Side Rendering**: Static content and user-specific data are SSR’d for fast initial loads.
2. **Dynamic Imports**: Charts and heavy components load only when needed:  
   ````jsx
   const Charts = dynamic(() => import('components/charts/PerformanceChart'), { ssr: false })
   ````
3. **Code Splitting**: Next.js automatically splits bundles by route.
4. **Tree Shaking**: Using ES modules and Tailwind’s purge feature to remove unused CSS.
5. **Image Optimization**: Via Next.js `<Image>` component for automatic resizing and lazy loading.

---

## 8. Testing and Quality Assurance

### Unit Tests
- **Tools**: Jest + React Testing Library.
- **Focus**: Component props, business logic, utility functions (e.g., date formatting, trade calculations).

### Integration Tests
- **Tools**: Jest + Testing Library with mocked fetch or MSW (Mock Service Worker).
- **Focus**: API routes, data fetching flows, and interaction between components and APIs.

### End-to-End (E2E) Tests
- **Tools**: Playwright.
- **Focus**: Critical user flows, like signing in, creating agents, viewing real-time data, and switching themes.

### Continuous Integration
- Every commit runs lint checks (`eslint`), type checks (`tsc`), and the full test suite.
- Failed checks block merges to the main branch.

---

## 9. Conclusion and Overall Frontend Summary

This frontend setup provides a solid, production-ready foundation to build a sophisticated AI trading benchmark platform. Key strengths:

- **Next.js + TypeScript** for scalable, type-safe development.
- **shadcn/ui + Tailwind** for a consistent, accessible, and visually appealing UI.
- **Component-Based Architecture** that’s easy to extend and maintain.
- **Performance** through SSR, dynamic imports, and optimized assets.
- **Robust Testing** at unit, integration, and end-to-end levels to catch issues early.

By following these guidelines, the team can ensure a smooth development process, deliver a fast and reliable user experience, and easily extend the platform with features like real-time data streams, multi-agent orchestration, and advanced financial visualizations.

---

Thank you for reading! If you have any questions or need clarification on any section, please reach out to the frontend team.
