# Devisun ☀️

 <!-- cspell: words shadcn Aceternity typesafe -->

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Devisun is a comprehensive solar panel quotation and profitability analysis platform. It helps solar installation companies generate detailed quotes, calculate return on investment, and manage customer projects with real energy consumption data.

## ✨ Features

- **🔍 Intelligent Solar Analysis**: Automated solar panel configuration using Google Solar API and geo-referenced data
- **📊 Real Consumption Integration**: Connect with Enedis API to fetch real electricity consumption data
- **💰 Profitability Calculator**: Advanced ROI calculations with multiple resale scenarios and dynamic pricing
- **📄 PDF Quote Generation**: Professional PDF documents with detailed breakdowns and visualizations
- **🗺️ Interactive Maps**: Google Maps integration for project location and roof surface analysis
- **👥 Multi-tenant Architecture**: Support for multiple organizations with role-based access control
- **🌍 Internationalization**: Multi-language support with next-intl
- **📈 Data Visualization**: Interactive charts for consumption patterns and production forecasts

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL with [Prisma ORM](https://www.prisma.io/)
- **API Layer**: [tRPC](https://trpc.io/) for type-safe API calls
- **Authentication**: [NextAuth.js v5](https://next-auth.js.org/)
- **UI Components**:
  - [Radix UI](https://www.radix-ui.com/)
  - [Tailwind CSS](https://tailwindcss.com/)
  - [shadcn/ui](https://ui.shadcn.com/)
- **Charts**: [Chart.js](https://www.chartjs.org/) & [Recharts](https://recharts.org/)
- **PDF Generation**: [Puppeteer](https://pptr.dev/)
- **Email**: [Resend](https://resend.com/)
- **Caching**: [Upstash Redis](https://upstash.com/)
- **Maps**: Google Maps API
- **Testing**: Jest

## 📋 Prerequisites

- Node.js >= 22.0.0
- PostgreSQL database
- Redis instance (for API rate limiting)
- Google Cloud account (for Maps and Solar APIs)
- Enedis API credentials (for energy consumption data)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-org/devisun.git
cd devisun
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file at the root of the project:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/devisun"
TEST_DATABASE_URL="postgresql://user:password@localhost:5432/devisun_test"

# NextAuth
AUTH_SECRET="your-random-secret-here"

# Enedis API
ENEDIS_BASE_URL="https://ext.prod-sandbox.api.enedis.fr"
ENEDIS_CLIENT_SECRET="your-enedis-client-secret"
NEXT_PUBLIC_ENEDIS_CLIENT_ID="your-enedis-client-id"

# Google APIs
NEXT_PUBLIC_GOOGLE_SOLAR_API="your-google-solar-api-key"
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="your-google-maps-api-key"

# Email (Resend)
RESEND_API_KEY="your-resend-api-key"

# Redis (Upstash)
UPSTASH_REDIS_REST_URL="your-redis-url"
UPSTASH_REDIS_REST_TOKEN="your-redis-token"
REDIS_ENEDIS_LOCK_NAME="enedisLock"

# Application URLs
DOMAIN="http://localhost:3000"
NEXT_PUBLIC_DOMAIN="http://localhost:3000"

# Puppeteer (for PDF generation)
PUPPETEER_EXECUTABLE_PATH="/usr/bin/chromium-browser"

# Environment
NODE_ENV="development"
```

### 4. Set up the database

```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed the database (optional)
npm run seed
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking
npm run format       # Format code with Prettier
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run seed:test    # Seed test database
```

## 🗂️ Project Structure

```
devisun/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── users/             # User dashboard
│   ├── admin/             # Admin panel
│   └── guests/            # Guest consent pages
├── components/            # React components
│   ├── custom-components/ # Custom UI components
│   ├── ui/               # shadcn/ui components
│   └── aceternity/       # Aceternity UI components
├── server/               # tRPC server
│   ├── routers/          # API routers
│   └── trpc.ts           # tRPC configuration
├── API/                  # External API integrations
│   ├── enedis/           # Enedis API
│   ├── google/           # Google APIs
│   └── pvgis/            # PVGIS solar data
├── objects/              # Business logic
│   ├── calculator/       # Panel calculations
│   ├── rentability/      # ROI calculations
│   └── decisionSystem/   # Decision algorithms
├── prisma/               # Database schema and migrations
├── lib/                  # Utility functions
└── i18n/                 # Internationalization
```

## 🔑 Key Features Explained

### Solar Panel Configuration

The system automatically determines the optimal solar panel configuration based on:

- Available roof surface (from Google Solar API)
- Geographic location and orientation
- Shading analysis
- Local solar irradiation data (PVGIS)

### Energy Consumption Integration

Through Enedis API integration, the platform can:

- Fetch real hourly consumption data
- Analyze consumption patterns
- Calculate self-consumption rate
- Optimize panel configuration based on actual usage

### Profitability Analysis

Advanced calculations include:

- Multiple electricity pricing scenarios (peak/off-peak hours)
- Several resale options (total resale, surplus resale, self-consumption)
- Dynamic electricity price evolution over 20 years
- Complete cost breakdown (panels, inverters, installation, maintenance)
- Net present value and payback period

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- bestInverterCombination.test.ts
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy

The `vercel-build` script will automatically run migrations before deployment.

### Other Platforms

Ensure your deployment platform supports:

- Node.js >= 22.0.0
- PostgreSQL database
- Environment variable configuration

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [tRPC](https://trpc.io/) - End-to-end typesafe APIs
- [Radix UI](https://www.radix-ui.com/) - Unstyled, accessible components
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

## 📞 Support

For support, please contact us at devisun.contact@gmail.com

---

Made with ☀️ by the Devisun team
