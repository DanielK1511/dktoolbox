# AI Rules and Guidelines

## Tech Stack Overview

- **Framework**: Next.js 15 with TypeScript and App Router
- **Styling**: Tailwind CSS with custom design system using CSS variables
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Custom Google Fonts (Unbounded for headings, Inter Tight for body text)
- **State Management**: React hooks (useState, useCallback, useMemo) for local state
- **File Processing**: Native browser File API with custom parsing logic
- **Analytics**: Vercel Analytics and Speed Insights integration
- **Build Tool**: Next.js with TypeScript compilation and Tailwind CSS processing

## Library Usage Rules

### UI Components
- **ALWAYS** use shadcn/ui components from `@/components/ui/` - they are already installed and configured
- **DO NOT** install additional UI libraries (Material-UI, Ant Design, etc.)
- Use Radix UI primitives only through shadcn/ui wrappers
- For icons, use `lucide-react` exclusively

### Styling
- **ALWAYS** use Tailwind CSS classes for styling
- Use the custom CSS variables defined in `globals.css` for colors
- Follow the existing design system with custom fonts (`font-unbounded`, `font-inter-tight`)
- **DO NOT** add custom CSS files or styled-components

### State Management
- Use React's built-in hooks for state management
- Prefer `useCallback` and `useMemo` for performance optimization
- **DO NOT** install Redux, Zustand, or other state management libraries
- Keep state local to components when possible

### File Processing
- Use native browser File API for file uploads and processing
- Implement custom parsing logic for CSV/TXT files
- **DO NOT** install file processing libraries like Papa Parse or csv-parser
- Handle drag & drop with native HTML5 APIs

### Forms and Validation
- Use controlled components with React hooks
- Implement custom validation logic
- **DO NOT** install form libraries like Formik or react-hook-form (already available but not used)

### Data Handling
- Process data in-memory using JavaScript arrays and objects
- Use Map and Set for optimized lookups when needed
- **DO NOT** install data manipulation libraries like Lodash

## Code Style Guidelines

### Component Structure
- Use functional components with TypeScript
- Implement proper TypeScript interfaces for all props and data structures
- Use `React.memo` for performance optimization when appropriate
- Follow the existing naming conventions (PascalCase for components)

### File Organization
- Keep components in `app/` directory following Next.js App Router structure
- Use `components/ui/` for reusable UI components (shadcn/ui)
- Place utility functions in `lib/utils.ts`
- Store types and interfaces inline with components or in separate `.types.ts` files

### Performance
- Use `useCallback` for event handlers
- Use `useMemo` for expensive calculations
- Implement proper dependency arrays for hooks
- Process large datasets in batches to avoid blocking the UI

### Error Handling
- Use try-catch blocks for file processing operations
- Provide user-friendly error messages
- Log errors to console for debugging
- **DO NOT** install error tracking libraries

### Accessibility
- Use semantic HTML elements
- Implement proper ARIA labels and roles
- Ensure keyboard navigation works correctly
- Follow the accessibility patterns established by shadcn/ui components

## Feature Development Rules

### File Upload
- Support drag & drop functionality
- Validate file types and sizes
- Provide visual feedback during upload and processing
- Handle multiple file types (CSV, TXT)

### Data Processing
- Process files client-side only (no server uploads)
- Implement progress indicators for long operations
- Handle large files efficiently with batching
- Provide detailed error reporting for failed operations

### Download Functionality
- Generate files client-side using Blob API
- Provide multiple download options (processed data, error reports)
- Use proper file naming conventions
- Clean up object URLs after downloads

### UI/UX
- Follow the existing design language with cards, gradients, and rounded corners
- Use consistent spacing and typography
- Implement responsive design for mobile devices
- Provide clear visual hierarchy and status indicators

## Dependencies Management

### Allowed Additions
- Type definitions (`@types/*`) for better TypeScript support
- Utility libraries that don't conflict with existing functionality
- Development tools and build optimizations

### Forbidden Additions
- Alternative UI component libraries
- CSS-in-JS solutions
- Heavy data processing libraries
- Server-side dependencies (this is a client-side app)
- Authentication libraries (not needed for this use case)

## Deployment Considerations

- App is designed for Vercel deployment
- All processing happens client-side
- No server-side APIs or databases required
- Static assets should be optimized for CDN delivery
- Environment variables should be prefixed with `NEXT_PUBLIC_` if needed in client code