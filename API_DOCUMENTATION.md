# Devisun API Documentation

This document describes the tRPC API endpoints available in Devisun. All endpoints are type-safe and use Zod for runtime validation.

## Table of Contents

- [Authentication](#authentication)
- [Quick Quotes / GlobalDR](#quick-quotes--globaldr)
- [Enedis Integration](#enedis-integration)
- [Guest Management](#guest-management)
- [Dashboard](#dashboard)
- [Solar Panels](#solar-panels)
- [Inverters](#inverters)
- [Structures](#structures)
- [Surfaces](#surfaces)
- [PDF Generation](#pdf-generation)
- [Contact Form](#contact-form)

## Base URL

tRPC endpoints are accessed through:

```
/api/trpc
```

## Authentication

All API calls use session-based authentication with NextAuth.js. The following procedure types are available:

- `publicProcedure`: No authentication required
- `unAuthenticatedProcedure`: For unauthenticated users only (login, reset password)
- `userProcedure`: Requires user authentication (USER, ADMIN, or SUPERUSER role)
- `adminProcedure`: Requires admin authentication (ADMIN or SUPERUSER role)
- `superUserProcedure`: Requires superuser authentication (SUPERUSER role only)

### Auth Router (`auth`)

#### `auth.login`

Authenticate a user with email and password.

**Type**: Mutation  
**Auth**: `unAuthenticatedProcedure`

**Input**:

```typescript
{
  email: string
  password: string
}
```

**Returns**: Session object

**Example**:

```typescript
const result = await trpc.auth.login.mutate({
  email: 'user@example.com',
  password: 'securePassword123',
})
```

---

#### `auth.logout`

Log out the current user.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**: None

**Returns**: Success confirmation

---

#### `auth.sendPasswordToken`

Send a password reset token to the user's email.

**Type**: Mutation  
**Auth**: `unAuthenticatedProcedure`

**Input**:

```typescript
{
  email: string
}
```

**Returns**: Success confirmation

---

#### `auth.resetPassword`

Reset user password with a valid token.

**Type**: Mutation  
**Auth**: `unAuthenticatedProcedure`

**Input**:

```typescript
{
  token: string
  password: string
}
```

**Returns**: Success confirmation

---

#### `auth.verifyPasswordToken`

Verify if a password reset token is valid.

**Type**: Query  
**Auth**: `unAuthenticatedProcedure`

**Input**:

```typescript
{
  token: string
}
```

**Returns**: Token validity status

---

## Quick Quotes / GlobalDR

The GlobalDR router handles solar installation quotes and profitability calculations.

### GlobalDR Router (`globalDR`)

#### `globalDR.createGlobalDR`

Create a new quick quote with solar panel configuration and profitability analysis.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  guestId: string
  maxAuthorizedPower: number
  roofSurfaces: Array<{
    latitude: number
    longitude: number
    azimuth: number
    tilt: number
    area: number
  }>
  // ... additional configuration
}
```

**Returns**: Created quick quote object

---

#### `globalDR.getQuickQuoteHeaderList`

Get a list of all quick quotes for the current user's organization.

**Type**: Query  
**Auth**: `userProcedure`

**Input**: None

**Returns**: Array of quick quote headers

**Example**:

```typescript
const quotes = await trpc.globalDR.getQuickQuoteHeaderList.query()
```

---

#### `globalDR.getDynamicFinalPageInformation`

Get detailed information for a dynamic (non-frozen) quote.

**Type**: Query  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  quickQuoteId: string
}
```

**Returns**: Detailed quote information with calculations

---

#### `globalDR.getFrozenFinalPageInformation`

Get detailed information for a frozen quote.

**Type**: Query  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  frozenQuickQuoteId: string
}
```

**Returns**: Frozen quote information

---

#### `globalDR.editQuickQuote`

Edit an existing quick quote.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  quickQuoteId: string
  // Updated quote fields
}
```

**Returns**: Updated quick quote

---

#### `globalDR.freezeQuickQuote`

Freeze a quote to preserve its current state and pricing.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  quickQuoteId: string
}
```

**Returns**: Frozen quote object

---

#### `globalDR.deleteQuickQuote`

Delete a quick quote (superuser only).

**Type**: Mutation  
**Auth**: `superUserProcedure`

**Input**:

```typescript
{
  quickQuoteId: string
}
```

**Returns**: Success confirmation

---

## Enedis Integration

The Enedis router handles connection to the French national electricity grid operator API for retrieving real consumption data.

### Enedis Router (`enedis`)

#### `enedis.createConsent`

Create a consent record when a user clicks the Enedis authorization button.

**Type**: Mutation  
**Auth**: `publicProcedure`

**Input**:

```typescript
{
  invitationId?: string
  email: string
  // ... consent details
}
```

**Returns**: Consent object with authorization URL

---

#### `enedis.activateConsent`

Activate a consent after Enedis OAuth callback.

**Type**: Query  
**Auth**: `publicProcedure`

**Input**:

```typescript
{
  usagePointId: string
  state: string
  emailVerificationToken?: string
}
```

**Returns**: Activation confirmation

---

#### `enedis.updateGuestConsumptionWithDataConnectHandler`

Update guest consumption data from Enedis API.

**Type**: Mutation  
**Auth**: `publicProcedure`

**Input**:

```typescript
{
  usagePointId: string
}
```

**Returns**: Updated consumption data

---

#### `enedis.getInfosFromValidInvitation`

Get information from a valid guest invitation.

**Type**: Query  
**Auth**: `publicProcedure`

**Input**:

```typescript
{
  invitationId: string | null
}
```

**Returns**: Invitation details and consent information

---

#### `enedis.sendInvitationLink`

Send an invitation link to a guest for sharing consumption data.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  email: string
  firstName?: string
  lastName?: string
  // ... guest details
}
```

**Returns**: Invitation confirmation

---

## Guest Management

### Guest Router (`guest`)

Handles guest user management for consumption data sharing.

#### `guest.createGuest`

Create a new guest record.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  email: string
  firstName: string
  lastName: string
  phone?: string
  // ... address fields
}
```

**Returns**: Created guest object

---

#### `guest.getGuestList`

Get all guests for the current organization.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Array of guest objects

---

#### `guest.updateGuest`

Update guest information.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  guestId: string
  // Updated fields
}
```

**Returns**: Updated guest object

---

#### `guest.deleteGuest`

Delete a guest record.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  guestId: string
}
```

**Returns**: Success confirmation

---

## Dashboard

### Dashboard Router (`dashboard`)

Provides analytics and overview data for the user dashboard.

#### `dashboard.getOverview`

Get dashboard overview statistics.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Dashboard statistics and metrics

---

#### `dashboard.getRecentQuotes`

Get recently created quotes.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Array of recent quote headers

---

## Solar Panels

### Solar Panel Router (`solarPanel`)

Manages solar panel products and configurations.

#### `solarPanel.getPanelList`

Get all available solar panels for the organization.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Array of solar panel objects

---

#### `solarPanel.createPanel`

Create a new solar panel product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  name: string
  power: number
  width: number
  length: number
  price: number
  // ... panel specifications
}
```

**Returns**: Created panel object

---

#### `solarPanel.updatePanel`

Update a solar panel product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  panelId: string
  // Updated fields
}
```

**Returns**: Updated panel object

---

#### `solarPanel.deletePanel`

Delete a solar panel product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  panelId: string
}
```

**Returns**: Success confirmation

---

## Inverters

### Inverter Router (`inverter`)

Manages inverter products.

#### `inverter.getInverterList`

Get all available inverters for the organization.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Array of inverter objects

---

#### `inverter.createInverter`

Create a new inverter product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  name: string
  power: number
  price: number
  type: 'MICRO' | 'STRING'
  // ... inverter specifications
}
```

**Returns**: Created inverter object

---

#### `inverter.updateInverter`

Update an inverter product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Returns**: Updated inverter object

---

#### `inverter.deleteInverter`

Delete an inverter product.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Returns**: Success confirmation

---

## Structures

### Structure Router (`structure`)

Manages mounting structure products for solar panels.

#### `structure.getStructureList`

Get all available mounting structures for the organization.

**Type**: Query  
**Auth**: `userProcedure`

**Returns**: Array of structure objects

---

#### `structure.createStructure`

Create a new mounting structure.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  name: string
  pricePerPanel: number
  type: 'ROOF' | 'GROUND' | 'CARPORT'
  // ... structure specifications
}
```

**Returns**: Created structure object

---

## Surfaces

### Surface Router (`surface`)

Handles roof surface analysis using Google Solar API.

#### `surface.getSurfaceInformation`

Get solar irradiation and roof surface analysis from Google Solar API.

**Type**: Query  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  latitude: number
  longitude: number
}
```

**Returns**: Surface analysis data including:

- Available roof area
- Solar panel placement suggestions
- Irradiation data
- Optimal tilt and azimuth

---

## PDF Generation

### PDF Router (`pdf`)

Generates PDF documents for quotes.

#### `pdf.generateQuotePDF`

Generate a PDF for a quote.

**Type**: Mutation  
**Auth**: `userProcedure`

**Input**:

```typescript
{
  quickQuoteId?: string
  frozenQuickQuoteId?: string
}
```

**Returns**: PDF as base64 string or URL

**Note**: Uses Puppeteer to render and generate PDFs from quote data.

---

## Contact Form

### Contact Form Router (`contactForm`)

Manages contact form submissions from the landing page.

#### `contactForm.submitContactForm`

Submit a contact form.

**Type**: Mutation  
**Auth**: `publicProcedure`

**Input**:

```typescript
{
  name: string
  email: string
  phone?: string
  message: string
  company?: string
}
```

**Returns**: Success confirmation

---

#### `contactForm.getContactSubmissions`

Get all contact form submissions (admin only).

**Type**: Query  
**Auth**: `adminProcedure`

**Returns**: Array of contact submissions

---

#### `contactForm.markAsContacted`

Mark a contact submission as contacted.

**Type**: Mutation  
**Auth**: `adminProcedure`

**Input**:

```typescript
{
  contactId: string
}
```

**Returns**: Success confirmation

---

## Error Handling

All tRPC procedures return errors in the following format:

```typescript
{
  message: string
  code: 'BAD_REQUEST' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'INTERNAL_SERVER_ERROR'
  data?: {
    // Additional error details
  }
}
```

Common error codes:

- `UNAUTHORIZED`: User not authenticated
- `FORBIDDEN`: User lacks required permissions
- `BAD_REQUEST`: Invalid input data
- `NOT_FOUND`: Requested resource not found
- `INTERNAL_SERVER_ERROR`: Server error

## Usage Examples

### Client-side (React)

```typescript
import { trpc } from '@/utils/trpc'

function QuoteList() {
  // Query
  const { data, isLoading } = trpc.globalDR.getQuickQuoteHeaderList.useQuery()

  // Mutation
  const createQuote = trpc.globalDR.createGlobalDR.useMutation({
    onSuccess: (data) => {
      console.log('Quote created:', data)
    },
    onError: (error) => {
      console.error('Error:', error.message)
    }
  })

  return (
    <div>
      {isLoading ? 'Loading...' : data?.map(quote => (
        <div key={quote.id}>{quote.name}</div>
      ))}
    </div>
  )
}
```

### Server-side

```typescript
import { appRouter } from '@/server'
import { createContext } from '@/server/trpc'

export async function GET(request: Request) {
  const caller = appRouter.createCaller(await createContext(request))

  const quotes = await caller.globalDR.getQuickQuoteHeaderList()

  return Response.json(quotes)
}
```

## Rate Limiting

API calls to Enedis endpoints are rate-limited using Redis locks to prevent overwhelming the external API:

- Enedis API calls use a global lock with 3-minute expiration
- Only one Enedis request can be processed at a time per environment

## Type Safety

All endpoints are fully type-safe. TypeScript will infer:

- Input types from Zod schemas
- Return types from handler functions
- Error types from tRPC error codes

Example:

```typescript
// TypeScript knows the exact shape of the input and output
const result = await trpc.auth.login.mutate({
  email: 'user@example.com', // ✓ string
  password: 'password123', // ✓ string
  // unknownField: true       // ✗ Error: Object literal may only specify known properties
})

// result.user.email           // ✓ TypeScript knows this exists
```

## Testing API Endpoints

For testing, you can use the Bruno API client. Configuration files are located in:

```
tools/bruno/
```

Environment configurations available:

- `ENEDIS-PROD.bru` - Production Enedis environment
- `ENEDIS_SANDBOX.bru` - Sandbox Enedis environment

---

For more information, see the [main README](README.md) or open an issue on GitHub.
