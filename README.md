# Vendor Partner Portal

The vendor partner mobile app for Galiocas Network. Vendor companies can manage their technician teams, view and respond to assigned tickets, track finances, and monitor performance analytics.

## Run locally

```bash
npm install
npm start
```

Set the API URL in `.env`:

```dotenv
EXPO_PUBLIC_GALIOCAS_NETWORK_API_URL=https://galiocasnetwork-backend.onrender.com
```

Use `npm run android` or `npm run ios` for native development builds. Run `npx tsc --noEmit` before delivery.

## Identity

- Expo slug: `galiocas-network-vendor`
- iOS bundle ID: `com.galiocas.network.vendor`
- Android application ID: `com.galiocas.network.vendor`
- Deep-link scheme: `galiocas-network-vendor`

## App Features

### Core Vendor Partner Features
- **Overview**: Vendor dashboard with key metrics (engineers, tickets, earnings)
- **Tickets**: View and manage tickets assigned to vendor, accept/reject tickets, assign engineers
- **Team**: Manage technician roster, invite new technicians, view performance
- **Finance**: Wallet balance, payout history, transaction tracking
- **Performance**: 30-day analytics, subscription status, service type breakdown, engineer rankings
- **Setup**: Vendor onboarding with company details, contacts, services, bank information
- **Profile**: User profile management

### Vendor Ticket Management
- View offered tickets (unassigned tickets in vendor's service areas)
- Accept or reject tickets with optional engineer assignment
- View assigned tickets with engineer details
- Track ticket status and timeline
- Assign engineers to tickets from vendor's team

### Technician Team Management
- List all technicians with search and filters
- Invite new technicians with role and commission settings
- View technician profiles with skills, tools, performance
- Track KYC, verification, and availability status
- Update technician roles and commission rates

### Vendor Finance
- Real-time wallet balance (available, pending, on hold)
- Payout history with filtering by type and status
- Transaction details with ticket references
- Earnings tracking by service type

### Performance Analytics
- 30-day performance summary (tickets, completion rate, earnings)
- Subscription plan and status
- Service type distribution
- Top engineer rankings by completed jobs

### Vendor Onboarding
- Company registration (name, registration, GST, PAN, CIN)
- Contact information
- Service regions and categories selection
- Bank account details for payouts
- Status tracking (pending → approved)

## User Journey

1. **Onboarding**: Vendor completes company setup with all required details
2. **Verification**: Platform admin reviews and approves vendor
3. **Team Building**: Vendor invites technicians to join their team
4. **Ticket Workflow**: 
   - Vendor receives ticket offers in service areas
   - Vendor accepts/rejects tickets, assigns engineers
   - Engineers execute work, vendor tracks progress
5. **Finance**: Vendor tracks earnings, payouts, wallet balance
6. **Performance**: Vendor monitors team performance and business metrics

## Backend APIs

This app uses vendor-specific backend APIs:
- `/api/v1/vendors/onboard` - Vendor onboarding
- `/api/v1/vendors/:vendorId/verify` - Vendor verification
- `/api/v1/vendors/:vendorId/profile` - Vendor profile
- `/api/v1/vendors/:vendorId/engineers` - Technician management
- `/api/v1/vendors/:vendorId/tickets` - Vendor tickets
- `/api/v1/vendors/:vendorId/wallet` - Wallet & transactions
- `/api/v1/vendors/:vendorId/payouts` - Payout history
- `/api/v1/vendors/:vendorId/dashboard` - Dashboard metrics
- `/api/v1/vendors/:vendorId/performance` - Performance analytics
- `/api/v1/vendors/:vendorId/subscription` - Subscription details

## Architecture

| App | Purpose | API Base |
|-----|---------|----------|
| **Admin Web** | Platform operations | `/api/v1/*` |
| **Customer Mobile** | Enterprise customers | `/api/v1/*` (tickets, sites, projects) |
| **Provider Mobile** | Field engineers | `/api/v1/*` (tickets, GPS, check-in) |
| **Vendor Portal** | Vendor companies | `/api/v1/vendors/*` |

All apps share the same backend at `galiocasnetwork-backend.onrender.com`.