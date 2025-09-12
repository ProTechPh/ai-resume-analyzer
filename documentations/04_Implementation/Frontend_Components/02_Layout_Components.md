# Layout Components



## Table of Contents
1. [Introduction](#introduction)
2. [Layout Component Structure](#layout-component-structure)
3. [Header Component Analysis](#header-component-analysis)
4. [Footer Component Analysis](#footer-component-analysis)
5. [Layout Composition and Integration](#layout-composition-and-integration)
6. [Navigation and Routing Integration](#navigation-and-routing-integration)
7. [Responsive Design Implementation](#responsive-design-implementation)
8. [Accessibility Features](#accessibility-features)
9. [Styling and Theme System](#styling-and-theme-system)
10. [Performance Considerations](#performance-considerations)

## Introduction
The layout components in the AI Resume Analyzer application provide the consistent structural framework for the entire user interface. These components establish the visual hierarchy, navigation patterns, and responsive behavior across all pages. The layout system consists of three primary components: Header, Footer, and Layout, which work together to create a cohesive application shell. This documentation provides a comprehensive analysis of these components, their implementation details, and integration patterns within the React application architecture.

## Layout Component Structure

The layout system follows a modular component architecture with clear separation of concerns. The three main components work together to provide a consistent user experience:

- **Layout**: The root component that composes Header, Footer, and main content area
- **Header**: Navigation and branding component displayed at the top of the application
- **Footer**: Information and legal links component displayed at the bottom

These components are exported through an index file for convenient importing:


```typescript
// src/components/layout/index.ts
export { default as Header } from './Header';
export { default as Footer } from './Footer';
export { default as Layout } from './Layout';
```


The Layout component serves as the container that ensures consistent spacing, responsive behavior, and proper composition of the header and footer with the main content area.

**Section sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx)
- [index.ts](../../src/components/layout/index.ts)

## Header Component Analysis

The Header component provides the primary navigation interface and brand identity for the application. It implements responsive design patterns to adapt to different screen sizes.

### Key Features and Implementation


```tsx
// src/components/layout/Header.tsx
const Header: React.FC = () => {
  const location = useLocation();

  const navigation = [
    { name: 'Home', href: '/', icon: HomeIcon },
    { name: 'Upload', href: '/upload', icon: DocumentTextIcon },
    { name: 'Analysis', href: '/analyze', icon: ChartBarIcon },
    { name: 'Features', href: '/features', icon: SparklesIcon },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };
```


The Header component includes several important features:

1. **Navigation System**: Implements a navigation array that defines menu items with names, routes, and associated icons from Heroicons
2. **Active Link Detection**: Uses the `isActive` function to determine which navigation item should be highlighted based on the current route
3. **Responsive Design**: Displays a horizontal navigation bar on desktop and a collapsible mobile menu on smaller screens
4. **Accessibility**: Includes proper ARIA labels and screen reader text for accessibility

### Desktop and Mobile Navigation

The component implements different navigation patterns for desktop and mobile views:


```tsx
{/* Navigation - Desktop */}
<nav className="hidden md:flex space-x-8">
  {navigation.map((item) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.name}
        to={item.href}
        className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
          isActive(item.href)
            ? 'text-primary-600 bg-primary-50 border-b-2 border-primary-600'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
        }`}
      >
        <Icon className="w-4 h-4" />
        <span>{item.name}</span>
      </Link>
    );
  })}
</nav>

{/* Mobile navigation */}
<div className="md:hidden">
  <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
    {navigation.map((item) => {
      const Icon = item.icon;
      return (
        <Link
          key={item.name}
          to={item.href}
          className={`flex items-center space-x-2 px-3 py-2 rounded-md text-base font-medium transition-colors duration-200 ${
            isActive(item.href)
              ? 'text-primary-600 bg-primary-50'
              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
          }`}
        >
          <Icon className="w-5 h-5" />
          <span>{item.name}</span>
        </Link>
      );
    })}
  </div>
</div>
```


The desktop navigation uses a horizontal layout with smaller text and icons, while the mobile navigation uses a vertical list with larger touch targets for better usability on mobile devices.


```mermaid
classDiagram
class Header {
+navigation : Array{name : string, href : string, icon : React.Component}
+location : Location
+isActive(path : string) : boolean
+render() : JSX.Element
}
class Link {
+to : string
+className : string
}
class Location {
+pathname : string
}
Header --> Link : "uses for navigation"
Header --> Location : "consumes from useLocation"
Header --> "Heroicons" : "uses icons"
```


**Diagram sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

## Footer Component Analysis

The Footer component provides secondary navigation, legal information, and social media links. It is designed to be informative while maintaining a clean, professional appearance.

### Structure and Content Organization


```tsx
// src/components/layout/Footer.tsx
const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { name: 'Features', href: '/features' },
    ],
    support: [
      { name: 'Help Center', href: '/help' },
      { name: 'Contact Us', href: '/contact' },
      { name: 'Status', href: '/status' },
    ],
    company: [
      { name: 'About', href: '#' },
      { name: 'Blog', href: '#' },
      { name: 'Careers', href: '#' },
    ],
    legal: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
    ],
  };
```


The footer organizes links into four main categories:
- **Product**: Links to product features
- **Support**: Customer support resources
- **Company**: Company information
- **Legal**: Legal documents and policies

### Responsive Grid Layout

The footer uses a responsive grid system that adapts to different screen sizes:


```tsx
<div className="grid grid-cols-1 md:grid-cols-4 gap-8">
  {/* Brand section */}
  <div className="col-span-1 md:col-span-1">
    <Link to="/" className="flex items-center space-x-2 mb-4">
      <img 
        src="/logo.png" 
        alt="AI Resume Analyzer Logo" 
        className="w-8 h-8 object-contain"
      />
      <span className="text-lg font-bold text-gray-900">
        AI Resume Analyzer
      </span>
    </Link>
    <p className="text-gray-600 text-sm leading-relaxed">
      Enhance your career prospects with AI-powered resume analysis and 
      personalized improvement recommendations.
    </p>
  </div>

  {/* Product links */}
  <div>
    <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">
      Product
    </h3>
    <ul className="space-y-3">
      {footerLinks.product.map((link) => (
        <li key={link.name}>
          <Link
            to={link.href}
            className="text-gray-600 hover:text-gray-900 text-sm transition-colors duration-200"
          >
            {link.name}
          </Link>
        </li>
      ))}
    </ul>
  </div>
  <!-- Additional sections follow the same pattern -->
</div>
```


On mobile devices (screen width less than 768px), the footer displays all sections in a single column. On medium and larger screens, it uses a four-column layout to organize the content more efficiently.

### Social Media Integration

The footer includes social media links with appropriate accessibility features:


```tsx
<div className="flex space-x-6 mt-4 md:mt-0">
  <a href="https://github.com/ProTechPh" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-500">
    <span className="sr-only">GitHub</span>
    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
      <!-- SVG path data -->
    </svg>
  </a>
  <!-- Additional social links follow the same pattern -->
</div>
```


Each social link includes:
- A screen reader-only text element for accessibility
- Proper `target="_blank"` and `rel="noopener noreferrer"` attributes for security
- Hover effects for visual feedback
- Consistent styling with the application's design system


```mermaid
classDiagram
class Footer {
+currentYear : number
+footerLinks : Object{product, support, company, legal}
+render() : JSX.Element
}
class Link {
+to : string
+className : string
}
class SocialLink {
+href : string
+target : string
+rel : string
+className : string
}
Footer --> Link : "uses for navigation"
Footer --> SocialLink : "uses for social media links"
Footer --> "SVG Icons" : "uses for social media icons"
```


**Diagram sources**
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

**Section sources**
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

## Layout Composition and Integration

The Layout component serves as the container that composes the Header, Footer, and main content area into a cohesive application shell.

### Component Structure and Implementation


```tsx
// src/components/layout/Layout.tsx
const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};
```


The Layout component implements several important design patterns:

1. **Flexbox Layout**: Uses CSS Flexbox to ensure the footer stays at the bottom of the viewport even when content is minimal
2. **Responsive Container**: Wraps content in a max-width container with responsive padding
3. **Content Outlet**: Uses React Router's `Outlet` component to render nested route content

### Flexbox for Sticky Footer

The layout employs a flexbox-based approach to ensure the footer remains at the bottom of the viewport:


```css
div className="min-h-screen flex flex-col bg-gray-50"
```


This CSS structure ensures that:
- The container takes at least the full viewport height
- Child elements are stacked vertically
- The main content area expands to fill available space
- The footer stays at the bottom even with minimal content

### Responsive Spacing System

The content container uses Tailwind CSS's responsive spacing system:


```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
```


This creates a responsive layout with:
- Maximum width of 80rem (1280px) for large screens
- Auto horizontal margins for centering
- Responsive padding: 1rem on small screens, 1.5rem on medium screens, 2rem on large screens
- 2rem vertical padding for content


```mermaid
graph TD
A[Layout Component] --> B[Header]
A --> C[Main Content Area]
A --> D[Footer]
C --> E[Outlet]
E --> F[Page Components]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#f96,stroke:#333
style D fill:#9f9,stroke:#333
style E fill:#6f9,stroke:#333
style F fill:#69f,stroke:#333
classDef component fill:#eef,stroke:#666,stroke-width:2px;
class A,B,C,D,E,F component;
```


**Diagram sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

**Section sources**
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

## Navigation and Routing Integration

The layout components are tightly integrated with React Router to provide seamless navigation and route-based functionality.

### Route Configuration

The application's routing is configured in the App component:


```tsx
// src/App.tsx
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AnalysisProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="upload" element={<UploadPage />} />
                <Route path="analyze" element={<AnalysisPage />} />
                <Route path="results" element={<ResultsPage />} />
                {/* Additional routes */}
              </Route>
            </Routes>
          </div>
        </Router>
      </AnalysisProvider>
    </QueryClientProvider>
  );
}
```


This configuration establishes the Layout component as the parent for all main application routes, ensuring consistent header and footer across pages.

### Active Link Management

The Header component uses React Router's `useLocation` hook to determine the current route and highlight active navigation items:


```tsx
const location = useLocation();

const isActive = (path: string) => {
  if (path === '/' && location.pathname === '/') return true;
  if (path !== '/' && location.pathname.startsWith(path)) return true;
  return false;
};
```


This implementation handles two cases:
1. Exact match for the home route
2. Path prefix matching for nested routes

The active state is visually indicated through:
- Color change to primary blue
- Background highlight
- Bottom border for desktop navigation


```mermaid
sequenceDiagram
participant Browser
participant Router
participant Layout
participant Header
participant Page
Browser->>Router : Navigate to /upload
Router->>Layout : Render Layout component
Layout->>Header : Render Header
Header->>Header : useLocation() hook
Header->>Header : isActive('/upload') = true
Header->>Header : Apply active styles to Upload link
Layout->>Layout : Render Outlet
Layout->>Page : Render UploadPage
Router-->>Browser : Update URL and display page
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L47-L83)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

**Section sources**
- [App.tsx](../../src/App.tsx#L47-L83)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)

## Responsive Design Implementation

The layout components implement a comprehensive responsive design system using Tailwind CSS's mobile-first approach.

### Breakpoint Strategy

The application uses Tailwind CSS's default breakpoint system:

- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px

### Responsive Navigation Pattern

The Header component implements different navigation patterns based on screen size:


```tsx
{/* Desktop navigation */}
<nav className="hidden md:flex space-x-8">
  {/* Horizontal navigation */}
</nav>

{/* Mobile menu button */}
<div className="md:hidden">
  <button>
    {/* Hamburger icon */}
  </button>
</div>

{/* Mobile navigation */}
<div className="md:hidden">
  {/* Vertical navigation list */}
</div>
```


This approach:
- Shows horizontal navigation on medium and larger screens
- Hides desktop navigation on small screens
- Displays a hamburger menu button on small screens
- Shows vertical navigation list when expanded on small screens

### Container and Spacing System

The Layout component uses responsive container and spacing:


```tsx
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
```


This creates a responsive layout with:
- Full width on small screens with 1rem padding
- 1.5rem padding on medium screens
- 2rem padding on large screens
- Maximum width of 80rem (1280px) on extra large screens

### Footer Grid Layout

The Footer component uses a responsive grid system:


```tsx
<div className="grid grid-cols-1 md:grid-cols-4 gap-8">
```


This creates:
- Single column layout on small screens
- Four-column layout on medium and larger screens
- Consistent spacing between columns


```mermaid
flowchart TD
A[Screen Size] --> B{Width >= 768px?}
B --> |Yes| C[Desktop Layout]
B --> |No| D[Mobile Layout]
C --> E[Header: Horizontal Navigation]
C --> F[Footer: 4-Column Grid]
C --> G[Content: Max Width 80rem]
D --> H[Header: Hamburger Menu]
D --> I[Footer: Single Column]
D --> J[Content: Full Width with Padding]
style A fill:#f9f,stroke:#333
style B fill:#ff9,stroke:#333
style C fill:#9f9,stroke:#333
style D fill:#9f9,stroke:#333
style E fill:#6f9,stroke:#333
style F fill:#6f9,stroke:#333
style G fill:#6f9,stroke:#333
style H fill:#6f9,stroke:#333
style I fill:#6f9,stroke:#333
style J fill:#6f9,stroke:#333
classDef layout fill:#eef,stroke:#666,stroke-width:2px;
class C,D layout;
classDef component fill:#ddf,stroke:#444;
class E,F,G,H,I,J component;
```


**Diagram sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

## Accessibility Features

The layout components implement several accessibility features to ensure the application is usable by all users.

### Semantic HTML Structure

The components use proper semantic HTML elements:


```tsx
<header className="bg-white shadow-sm border-b border-gray-200">
  {/* Header content */}
</header>

<main className="flex-1">
  {/* Main content */}
</main>

<footer className="bg-gray-50 border-t border-gray-200">
  {/* Footer content */}
</footer>
```


These semantic elements provide proper document structure for screen readers and assistive technologies.

### Screen Reader Support

The components include several accessibility features:


```tsx
<span className="sr-only">Open main menu</span>
```


The `sr-only` class (provided by Tailwind CSS) hides content visually while keeping it available to screen readers.

### Keyboard Navigation

The navigation links are naturally keyboard accessible as they use semantic `<a>` elements through React Router's `Link` component. The focus states are enhanced with Tailwind's focus utilities:


```tsx
focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500
```


This provides:
- Removal of default outline (replaced with custom ring)
- Visible focus ring for keyboard navigation
- Proper positioning of the focus ring

### ARIA Attributes

The mobile menu button includes appropriate ARIA attributes:


```tsx
<button
  type="button"
  aria-expanded="false"
>
  <span className="sr-only">Open main menu</span>
  <!-- Hamburger icon -->
</button>
```


### Color Contrast

The components maintain proper color contrast ratios:
- Text colors meet WCAG AA standards
- Interactive elements have sufficient contrast
- Hover states provide clear visual feedback


```mermaid
graph TD
A[Accessibility Features] --> B[Semantic HTML]
A --> C[Screen Reader Support]
A --> D[Keyboard Navigation]
A --> E[ARIA Attributes]
A --> F[Color Contrast]
B --> B1[header, main, footer elements]
B --> B2[Proper heading hierarchy]
C --> C1[sr-only class usage]
C --> C2[Descriptive link text]
D --> D1[Focus ring styling]
D --> D2[Logical tab order]
E --> E1[aria-expanded]
E --> E2[aria-hidden]
F --> F1[Text color contrast]
F --> F2[Interactive element contrast]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#bbf,stroke:#333
style D fill:#bbf,stroke:#333
style E fill:#bbf,stroke:#333
style F fill:#bbf,stroke:#333
classDef category fill:#eef,stroke:#666,stroke-width:2px;
class A category;
classDef feature fill:#ddf,stroke:#444;
class B1,B2,C1,C2,D1,D2,E1,E2,F1,F2 feature;
```


**Diagram sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

**Section sources**
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)

## Styling and Theme System

The layout components use Tailwind CSS for styling, with a consistent theme system across the application.

### Tailwind CSS Configuration

The application's Tailwind configuration is set up in `tailwind.config.js`:


```javascript
// tailwind.config.js
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
}
```


This configuration ensures that Tailwind scans all source files to generate the necessary CSS classes.

### Design System Implementation

The components implement a consistent design system with:

1. **Color Palette**: Uses Tailwind's default color palette with primary blue accents
2. **Typography**: Consistent font sizes and weights
3. **Spacing**: Uses Tailwind's spacing scale (px-4, py-8, etc.)
4. **Shadows and Borders**: Subtle shadows and borders for depth

### Responsive Design Classes

The components extensively use Tailwind's responsive prefixes:


```tsx
className="hidden md:flex"
className="md:hidden"
className="px-4 sm:px-6 lg:px-8"
```


These classes allow the layout to adapt to different screen sizes without writing custom CSS.

### Customization Points

The design system allows for easy customization:

- **Colors**: Can be customized in `tailwind.config.js`
- **Typography**: Font families and sizes can be adjusted
- **Spacing**: Custom spacing scales can be defined
- **Components**: Can be extended with custom utility classes


```mermaid
graph TB
A[Tailwind CSS] --> B[Design System]
B --> C[Colors]
B --> D[Typography]
B --> E[Spacing]
B --> F[Components]
C --> C1[Primary: Blue]
C --> C2[Secondary: Gray]
C --> C3[Success: Green]
C --> C4[Error: Red]
D --> D1[Font Family: Default]
D --> D2[Font Sizes: xs-xl]
D --> D3[Font Weights: normal-bold]
E --> E1[Spacing Scale: 0-96]
E --> E2[Responsive Spacing]
F --> F1[Header]
F --> F2[Footer]
F --> F3[Layout]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#6f9,stroke:#333
style D fill:#6f9,stroke:#333
style E fill:#6f9,stroke:#333
style F fill:#6f9,stroke:#333
classDef system fill:#eef,stroke:#666,stroke-width:2px;
class A,B system;
classDef category fill:#ddf,stroke:#444;
class C1,C2,C3,C4,D1,D2,D3,E1,E2,F1,F2,F3 category;
```


**Diagram sources**
- [tailwind.config.js](../../tailwind.config.js#L1-L6)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

**Section sources**
- [tailwind.config.js](../../tailwind.config.js#L1-L6)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

## Performance Considerations

The layout components are designed with performance optimization in mind.

### Code Splitting and Lazy Loading

While the layout components themselves are not lazy-loaded (as they are needed on every page), the application implements code splitting for page components:


```tsx
const HomePage = lazy(() => import('./pages/HomePage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
```


This ensures that only the necessary code is loaded for the current page, while the layout components remain available.

### Minimal Re-renders

The layout components are designed to minimize unnecessary re-renders:

- **Header**: Only re-renders when the route changes (via `useLocation`)
- **Footer**: Pure functional component with no state
- **Layout**: Simple container with no internal state

### Efficient Styling

The use of Tailwind CSS provides several performance benefits:

1. **Purged CSS**: Only includes classes that are actually used
2. **Atomic Classes**: Small, reusable CSS rules
3. **No Custom CSS**: Reduces CSS bundle size

### Image Optimization

The logo image is optimized for performance:


```tsx
<img 
  src="/logo.png" 
  alt="AI Resume Analyzer Logo" 
  className="w-8 h-8 object-contain"
/>
```


The `object-contain` class ensures the image maintains its aspect ratio while fitting within the specified dimensions.

### Bundle Size Considerations

The layout components have a minimal bundle impact:

- **Small file sizes**: Each component is focused and concise
- **No heavy dependencies**: Only uses React and React Router
- **Tree-shakable exports**: Components can be individually imported


```mermaid
flowchart TD
A[Performance Optimization] --> B[Code Splitting]
A --> C[Minimal Re-renders]
A --> D[Efficient Styling]
A --> E[Image Optimization]
A --> F[Bundle Size]
B --> B1[Lazy-loaded pages]
B --> B2[Eager-loaded layout]
C --> C1[Header: route-based updates]
C --> C2[Footer: static]
C --> C3[Layout: simple container]
D --> D1[Tailwind CSS purging]
D --> D2[Atomic classes]
E --> E1[Optimized logo]
E --> E2[Proper dimensions]
F --> F1[Small component size]
F --> F2[Tree-shakable exports]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#bbf,stroke:#333
style D fill:#bbf,stroke:#333
style E fill:#bbf,stroke:#333
style F fill:#bbf,stroke:#333
classDef optimization fill:#eef,stroke:#666,stroke-width:2px;
class A optimization;
classDef strategy fill:#ddf,stroke:#444;
class B1,B2,C1,C2,C3,D1,D2,E1,E2,F1,F2 strategy;
```


**Diagram sources**
- [App.tsx](../../src/App.tsx#L0-L45)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

**Section sources**
- [App.tsx](../../src/App.tsx#L0-L45)
- [Header.tsx](../../src/components/layout/Header.tsx#L1-L120)
- [Footer.tsx](../../src/components/layout/Footer.tsx#L1-L180)
- [Layout.tsx](../../src/components/layout/Layout.tsx#L1-L22)

**Referenced Files in This Document**   
- [Header.tsx](../../src/components/layout/Header.tsx)
- [Footer.tsx](../../src/components/layout/Footer.tsx)
- [Layout.tsx](../../src/components/layout/Layout.tsx)
- [App.tsx](../../src/App.tsx)
- [tailwind.config.js](../../tailwind.config.js)