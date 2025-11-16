# Charity Web Application - Complete Frontend Specification

## Project Overview

A user-facing charity web application for a single charity club with multiple projects organized into hierarchical sections. Users can browse, search, filter, and donate to projects using multiple payment methods.

**Tech Stack**: Next.js 14+ (App Router) + shadcn/ui + TypeScript

---

## 1. Complete Pages & Routes Structure

```
app/
├── layout.tsx                          # Root layout with header/footer
├── page.tsx                            # Home/Landing + Browse
├── projects/
│   └── [id]/
│       └── page.tsx                    # Project detail page
├── donate/
│   └── [projectId]/
│       └── page.tsx                    # Donation form page
├── auth/
│   ├── login/
│   │   └── page.tsx                    # Login page
│   ├── register/
│   │   └── page.tsx                    # Registration page
│   └── profile/
│       └── page.tsx                    # User profile/donation history
├── about/
│   └── page.tsx                        # About the charity
├── contact/
│   └── page.tsx                        # Contact page
├── privacy/
│   └── page.tsx                        # Privacy Policy
└── terms/
    └── page.tsx                        # Terms of Service
```

**Route Summary**:
- `/` - Home page with sections and projects
- `/projects/[id]` - Individual project details
- `/donate/[projectId]` - Donation form
- `/auth/login` - User login
- `/auth/register` - User registration
- `/auth/profile` - User profile and donation history
- `/about` - About the charity
- `/contact` - Contact form
- `/privacy` - Privacy Policy
- `/terms` - Terms of Service

---

## 2. Updated Data Models

### Section (Hierarchical)

```typescript
// types/section.ts
export interface Section {
  id: string;
  name: string;
  description: string;
  slug: string;
  imageUrl?: string;
  parentId: string | null;         // null for root sections
  children?: Section[];             // Populated for hierarchical display
  projectCount: number;
  level: number;                    // 0 for root, 1 for child, etc.
  path: string[];                   // Array of ancestor IDs for breadcrumbs
}

// Helper types
export interface SectionTree extends Section {
  children: SectionTree[];
}

export interface SectionBreadcrumb {
  id: string;
  name: string;
  slug: string;
}
```

### Project (Multiple Section Assignment)

```typescript
// types/project.ts
export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;          // Full content for detail page
  sections: ProjectSection[];       // Multiple sections
  goalAmount: number;
  currentAmount: number;
  currency: string;
  imageUrl?: string;
  images?: string[];                // Gallery images
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'completed' | 'paused';
}

export interface ProjectSection {
  id: string;
  name: string;
  slug: string;
  path: SectionBreadcrumb[];       // Full path for display
}

export interface ProjectWithProgress extends Project {
  percentFunded: number;
  remainingAmount: number;
  isFullyFunded: boolean;
}

// Filtering
export interface ProjectFilters {
  sectionIds?: string[];            // Filter by multiple sections
  search?: string;
  status?: 'active' | 'completed' | 'paused';
  minAmount?: number;
  maxAmount?: number;
  limit?: number;
  offset?: number;
}
```

### User & Authentication

```typescript
// types/user.ts
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  emailVerified: boolean;
}

export interface UserProfile extends User {
  donations: DonationHistory[];
  totalDonated: number;
  donationCount: number;
}

export interface AuthSession {
  user: User | null;
  isAuthenticated: boolean;
}

// Forms
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}
```

### Donation & Payments

```typescript
// types/donation.ts
export type PaymentGateway = 'stripe' | 'paypal' | 'local';

export interface PaymentGatewayOption {
  id: PaymentGateway | string;      // 'stripe', 'paypal', or custom ID
  name: string;                      // Display name
  logo?: string;                     // Logo URL
  enabled: boolean;
  description?: string;
}

export interface DonationFormData {
  projectId: string;
  amount: number;
  currency: string;
  paymentGateway: string;            // Selected gateway ID

  // Donor info (optional if logged in)
  donorName?: string;
  donorEmail?: string;

  // Optional
  message?: string;
  isAnonymous: boolean;

  // Payment gateway specific data
  paymentMetadata?: Record<string, any>;
}

export interface DonationResponse {
  success: boolean;
  donationId: string;
  message: string;

  // Payment processing
  requiresRedirect: boolean;
  redirectUrl?: string;              // For external payment pages
  paymentStatus: 'pending' | 'completed' | 'failed';
}

export interface DonationHistory {
  id: string;
  projectId: string;
  projectTitle: string;
  amount: number;
  currency: string;
  paymentGateway: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: string;
  isAnonymous: boolean;
}
```

### Contact Form

```typescript
// types/contact.ts
export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponse {
  success: boolean;
  message: string;
}
```

---

## 3. API Endpoints (Frontend Perspective)

### Sections

```typescript
// GET /api/sections
// Returns: Section[] (flat list with parentId)
// Description: Get all sections

// GET /api/sections/tree
// Returns: SectionTree[] (nested hierarchy)
// Description: Get sections as tree structure

// GET /api/sections/[slug]
// Returns: Section
// Description: Get single section by slug
```

### Projects

```typescript
// GET /api/projects
// Query params: ProjectFilters
// Returns: { projects: Project[], total: number }
// Description: Get filtered/searched projects with pagination

// GET /api/projects/[id]
// Returns: Project
// Description: Get single project with full details

// GET /api/projects/by-section/[sectionId]
// Query params: { limit?, offset? }
// Returns: { projects: Project[], total: number }
// Description: Get projects in a specific section (including subsections)
```

### Donations

```typescript
// GET /api/payment-gateways
// Returns: PaymentGatewayOption[]
// Description: Get available payment gateways

// POST /api/donations
// Body: DonationFormData
// Returns: DonationResponse
// Description: Create donation and initiate payment

// GET /api/donations/verify/[donationId]
// Query params: { paymentIntentId?, session_id? } (gateway specific)
// Returns: { status: 'completed' | 'failed', donation: DonationHistory }
// Description: Verify payment status after redirect
```

### Authentication

```typescript
// POST /api/auth/register
// Body: RegisterFormData
// Returns: { success: boolean, user?: User, message: string }

// POST /api/auth/login
// Body: LoginFormData
// Returns: { success: boolean, user?: User, message: string }

// POST /api/auth/logout
// Returns: { success: boolean }

// GET /api/auth/session
// Returns: AuthSession
// Description: Get current session

// GET /api/auth/profile
// Returns: UserProfile
// Description: Get logged-in user profile with donation history
```

### Contact

```typescript
// POST /api/contact
// Body: ContactFormData
// Returns: ContactResponse
```

---

## 4. Required shadcn/ui Components

```bash
# Install all required components
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
npx shadcn@latest add select
npx shadcn@latest add badge
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add label
npx shadcn@latest add separator
npx shadcn@latest add progress
npx shadcn@latest add skeleton
npx shadcn@latest add tabs
npx shadcn@latest add alert
npx shadcn@latest add avatar
npx shadcn@latest add dropdown-menu
npx shadcn@latest add checkbox
npx shadcn@latest add textarea
npx shadcn@latest add breadcrumb
npx shadcn@latest add navigation-menu
npx shadcn@latest add accordion
npx shadcn@latest add radio-group
```

**Component Usage**:
- **button**: CTAs, form submissions, navigation
- **card**: Project cards, section cards, donation summary
- **input**: Text inputs (search, amount, email, etc.)
- **select**: Dropdown filters (sections, sorting)
- **badge**: Section tags, status indicators
- **dialog**: Success messages, confirmations, modals
- **form + label**: All forms (login, register, donate, contact)
- **separator**: Visual dividers
- **progress**: Project funding progress bars
- **skeleton**: Loading states
- **tabs**: Payment gateway selection, profile tabs
- **alert**: Error/success messages
- **avatar**: User profile icon
- **dropdown-menu**: User account menu
- **checkbox**: Anonymous donation, remember me
- **textarea**: Long text inputs (message, description)
- **breadcrumb**: Section navigation hierarchy
- **navigation-menu**: Header navigation (desktop)
- **accordion**: Hierarchical section display (mobile), FAQs
- **radio-group**: Payment gateway selection

---

## 5. Navigation & Layout Structure

### Header Component

```
┌──────────────────────────────────────────────────────────────┐
│  [Logo] Charity Name                  🔍 Search Projects     │
│                                                               │
│  Home | About | Contact          [Login] or [User Avatar ▾]  │
└──────────────────────────────────────────────────────────────┘
```

**Desktop Header**:
- Logo/Charity name (links to `/`)
- Search bar (always visible)
- Navigation links: Home, About, Contact
- Auth: Login button OR User avatar with dropdown (Profile, Logout)

**Mobile Header**:
- Logo
- Hamburger menu → slide-out menu with all links
- Search (can be in menu or collapsible)

**User Dropdown Menu** (when logged in):
```
┌─────────────────┐
│ Profile         │
│ My Donations    │
│ ────────        │
│ Logout          │
└─────────────────┘
```

### Footer Component

```
┌──────────────────────────────────────────────────────────────┐
│  About Us  |  Contact  |  Privacy Policy  |  Terms of Service│
│                                                               │
│  © 2024 [Charity Name]. All rights reserved.                 │
│                                                               │
│  [Social Icons: Facebook, Twitter, Instagram]                │
└──────────────────────────────────────────────────────────────┘
```

### Layout Hierarchy

```
app/layout.tsx
├── Header
├── {children}
└── Footer

Special layouts:
- /auth/* pages: Centered card layout, minimal header/footer
- /donate/* pages: Two-column layout (form + summary)
```

---

## 6. Complete User Flows

### Flow 1: Anonymous Donation (No Login)

```
Home (/)
  → Browse/filter sections
  → Click project card
  → Project Detail (/projects/[id])
  → Click "Donate Now"
  → Donation Page (/donate/[projectId])
  → Fill form (name, email, amount)
  → Select payment gateway
  → Submit
  → Redirect to payment processor (if needed)
  → Return to success page
  → Show confirmation
```

### Flow 2: Logged-in User Donation

```
Home (/)
  → User already logged in
  → Browse projects
  → Project Detail
  → Click "Donate Now"
  → Donation Page (name/email pre-filled)
  → Select amount & payment gateway
  → Submit
  → Payment processing
  → Success + saved to donation history
```

### Flow 3: User Registration & Donation

```
Home (/)
  → Click "Login" in header
  → Login Page (/auth/login)
  → Click "Don't have an account? Register"
  → Registration Page (/auth/register)
  → Fill registration form
  → Submit → Auto-login
  → Redirect back to home or previous page
  → Continue donation flow
```

### Flow 4: Hierarchical Section Navigation

```
Home (/)
  → View root sections (e.g., "Education", "Healthcare")
  → Click "Education" section
  → See subsections (e.g., "Schools", "Scholarships")
  → Click "Schools" subsection
  → See filtered projects
  → Breadcrumb: Home > Education > Schools
```

### Flow 5: Multi-Section Project Discovery

```
Home (/)
  → Search "water"
  → Results show projects tagged with multiple sections:
      Project A: [Water], [Health], [Rural Development]
  → Click Project A
  → See all section badges
  → Click any section badge → filter by that section
```

### Flow 6: User Profile & History

```
Logged in → Click avatar in header
  → Select "Profile"
  → Profile Page (/auth/profile)
  → View tabs:
      - Personal Info
      - Donation History (list of past donations)
      - Settings
  → Click donation in history
  → Navigate to that project page
```

---

## 7. Component Structure

```
components/
├── ui/                              # shadcn components
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   └── ... (all shadcn components)
│
├── layout/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── MobileNav.tsx
│   └── UserMenu.tsx
│
├── sections/
│   ├── SectionCard.tsx              # Display section card
│   ├── SectionFilter.tsx            # Filter dropdown/select
│   ├── SectionTree.tsx              # Hierarchical display
│   └── SectionBreadcrumb.tsx        # Breadcrumb navigation
│
├── projects/
│   ├── ProjectCard.tsx              # Project card for grid
│   ├── ProjectGrid.tsx              # Grid layout wrapper
│   ├── ProjectDetail.tsx            # Full project display
│   ├── ProjectProgress.tsx          # Funding progress bar
│   └── ProjectSectionBadges.tsx     # Multiple section tags
│
├── donations/
│   ├── DonationForm.tsx             # Main donation form
│   ├── PaymentGatewaySelector.tsx   # Radio group for gateways
│   ├── DonationSummary.tsx          # Sidebar summary
│   └── DonationSuccess.tsx          # Success message
│
├── auth/
│   ├── LoginForm.tsx
│   ├── RegisterForm.tsx
│   └── AuthGuard.tsx                # Protect routes (optional)
│
├── common/
│   ├── SearchBar.tsx
│   ├── LoadingSpinner.tsx
│   ├── ErrorMessage.tsx
│   └── PageHeader.tsx
│
└── contact/
    └── ContactForm.tsx
```

---

## 8. Complete File Structure

```
afaq_donor/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   │
│   ├── projects/
│   │   └── [id]/
│   │       └── page.tsx
│   │
│   ├── donate/
│   │   └── [projectId]/
│   │       └── page.tsx
│   │
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── profile/
│   │       └── page.tsx
│   │
│   ├── about/
│   │   └── page.tsx
│   ├── contact/
│   │   └── page.tsx
│   ├── privacy/
│   │   └── page.tsx
│   ├── terms/
│   │   └── page.tsx
│   │
│   └── api/                         # API routes or Server Actions
│       ├── sections/
│       ├── projects/
│       ├── donations/
│       ├── auth/
│       ├── contact/
│       └── payment-gateways/
│
├── components/
│   ├── ui/                          # shadcn components
│   ├── layout/
│   ├── sections/
│   ├── projects/
│   ├── donations/
│   ├── auth/
│   ├── common/
│   └── contact/
│
├── lib/
│   ├── utils.ts                     # shadcn utils + helpers
│   ├── api.ts                       # API client functions
│   ├── auth.ts                      # Auth helpers
│   └── payments.ts                  # Payment gateway integrations
│
├── types/
│   ├── section.ts
│   ├── project.ts
│   ├── donation.ts
│   ├── user.ts
│   └── contact.ts
│
├── hooks/
│   ├── useAuth.ts                   # Auth state management
│   ├── useProjects.ts               # Fetch projects
│   ├── useSections.ts               # Fetch sections
│   └── useDonation.ts               # Donation flow
│
├── context/
│   └── AuthContext.tsx              # Global auth state
│
├── config/
│   ├── site.ts                      # Site metadata
│   └── payment-gateways.ts          # Gateway configurations
│
├── public/
│   ├── images/
│   │   ├── logo.png
│   │   ├── placeholder-project.png
│   │   └── payment-logos/
│   └── favicon.ico
│
├── .env.local                       # Environment variables
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── CLAUDE.md                        # AI assistant guide
├── PROJECT_SPEC.md                  # This file
└── README.md
```

---

## 9. Key Features Summary

### Core Features
✅ Hierarchical sections (parent-child relationships)
✅ Projects can belong to multiple sections
✅ Search functionality
✅ Filter by section(s)
✅ Anonymous donations
✅ User registration/login
✅ Logged-in user donations (pre-filled info)
✅ Multiple payment gateways (Stripe, PayPal, extensible for local)
✅ User profile with donation history
✅ Static pages (About, Contact, Privacy, Terms)

### Technical Features
✅ TypeScript for type safety
✅ Next.js 14+ App Router
✅ Server Components for performance
✅ shadcn/ui for consistent UI
✅ Responsive design (mobile-first)
✅ SEO-friendly structure
✅ Accessible components

---

## 10. Implementation Phases

### Phase 1: Project Setup & Basic Structure
- Initialize Next.js project
- Install shadcn/ui and required components
- Set up TypeScript types
- Create basic layout (Header/Footer)
- Set up routing structure

### Phase 2: Data Layer & API
- Define data models (types)
- Create mock data OR set up database
- Implement API routes/Server Actions
- Create API client functions

### Phase 3: Section & Project Display
- Implement hierarchical section display
- Build project grid with filtering
- Add search functionality
- Build project detail page

### Phase 4: Authentication
- Implement login/register pages
- Set up session management
- Create user profile page
- Add auth guards

### Phase 5: Donation Flow
- Build donation form
- Integrate payment gateways
- Handle payment callbacks
- Success/failure handling

### Phase 6: Static Pages & Polish
- Create About, Contact, Privacy, Terms pages
- Implement contact form
- Add loading states
- Error handling
- Responsive design refinements

---

## 11. Environment Variables

```bash
# .env.local

# Site
NEXT_PUBLIC_SITE_NAME="Afaq Donor"
NEXT_PUBLIC_SITE_URL="https://afaqdonor.com"

# Database (choose one)
DATABASE_URL="postgresql://..."
# OR for development
DATABASE_URL="file:./dev.db"

# Authentication
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Payment Gateways
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

PAYPAL_CLIENT_ID="..."
PAYPAL_CLIENT_SECRET="..."
PAYPAL_MODE="sandbox" # or "live"

# Local Payment Gateway (example)
LOCAL_GATEWAY_API_KEY="..."
LOCAL_GATEWAY_ENDPOINT="..."

# Email (for contact form, receipts)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="..."
SMTP_PASSWORD="..."
EMAIL_FROM="noreply@afaqdonor.com"

# Optional: Analytics, monitoring, etc.
```

---

## 12. Next Steps

1. **Answer**: Do you have a database preference (PostgreSQL, MongoDB, SQLite) or want to start with mock JSON data?

2. **Answer**: Do you need user email verification, or is simple registration OK?

3. **Answer**: Should the app support multiple currencies or just one (e.g., USD)?

4. **Choose approach**:
   - A) Generate all code files now
   - B) Start with phase 1 (project setup) and iterate
   - C) Create a prototype with mock data first

Let me know your preferences, and I'll proceed with implementation!
