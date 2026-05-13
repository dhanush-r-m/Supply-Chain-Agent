# 🚀 Supply Chain Agent

An intelligent, multi-agent AI system for autonomous supply chain disruption management. Built with Next.js, LangGraph, Gemini AI, and Supabase.

## 📋 Overview

Supply Chain Agent is an enterprise-grade application that leverages multiple specialized AI agents to monitor global supply chains, detect disruptions, score risks, discover alternative suppliers, and autonomously execute rerouting decisions—all while learning from historical patterns.

The system continuously monitors supplier locations worldwide, analyzes disruptions in real-time, and makes intelligent decisions to minimize impact on operations and customers.

## ✨ Key Features

- **🔎 Real-time Monitoring** - Scans NewsAPI + OpenWeather every 15 minutes across all supplier locations globally
- **⚠️ Intelligent Risk Scoring** - Gemini AI scores disruptions 1-10 with full reasoning and contextual analysis
- **🔄 Supplier Discovery** - Automatically finds the best alternative suppliers ranked by reliability, cost, and proximity
- **🤖 Autonomous Decision Making** - Routes decisions to humans or executes autonomously based on configurable risk thresholds
- **📦 Order Rerouting** - Automatically reroutes orders, updates delivery routes, and recalculates dates
- **📧 Smart Notifications** - Sends email + SMS alerts to ops teams and affected customers
- **🧠 Memory & Learning** - Stores disruption patterns in Pinecone vector database to improve future decisions
- **📊 Real-time Dashboard** - Monitor disruptions, orders, suppliers, and alerts in one unified interface

## 🏗️ Architecture

The application follows a multi-agent architecture with the following flow:

```
Monitor Agent (Scans disruptions)
    ↓
Risk Scoring Agent (Analyzes severity)
    ↓
Supplier Discovery Agent (Finds alternatives)
    ↓
Decision Agent (Evaluate: human or autonomous?)
    ↓
Execution Agent (Execute rerouting)
    ↓
Notification Agent (Alert stakeholders)
    ↓
Memory Agent (Learn & store patterns)
```

## 🛠️ Tech Stack

| Component      | Technology                             | Purpose                             |
| -------------- | -------------------------------------- | ----------------------------------- |
| **Frontend**   | Next.js 16, React 19, TypeScript       | Server-side rendering + dynamic UI  |
| **Backend**    | Next.js API Routes                     | RESTful API endpoints               |
| **AI/ML**      | LangGraph, Gemini 2.5 Flash, LangChain | Agent orchestration & LLM           |
| **Database**   | Supabase (PostgreSQL)                  | Relational data storage             |
| **Vector DB**  | Pinecone                               | Semantic memory & embeddings        |
| **Auth**       | Supabase Auth                          | User authentication & authorization |
| **Styling**    | Tailwind CSS 4                         | Utility-first CSS                   |
| **Charts**     | Recharts                               | Data visualization                  |
| **Email**      | Resend                                 | Transactional emails                |
| **Deployment** | Vercel (recommended)                   | Edge deployment                     |

## 📁 Project Structure

```
supply-chain-agent/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── alerts/              # Alert management endpoints
│   │   ├── charts/              # Chart data endpoints
│   │   ├── dashboard/           # Dashboard metrics
│   │   ├── decision/            # Decision-making endpoints
│   │   ├── disruptions/         # Disruption management
│   │   ├── execute/             # Execution endpoints
│   │   ├── health/              # Health check
│   │   ├── memory/              # Memory operations
│   │   ├── monitor/             # Monitoring endpoints
│   │   ├── notify/              # Notification sending
│   │   ├── orders/              # Order management
│   │   ├── qa/                  # Quality assurance
│   │   ├── rerouting/           # Order rerouting
│   │   ├── risk/                # Risk scoring
│   │   ├── scan/                # Scan operations
│   │   ├── simulate/            # Simulation endpoints
│   │   └── suppliers/           # Supplier management
│   ├── auth/                     # Authentication pages
│   ├── dashboard/               # Dashboard page
│   ├── landing/                 # Landing page
│   ├── login/                   # Login page
│   ├── monitor/                 # Monitor page
│   ├── orders/                  # Orders page
│   ├── qa/                      # QA page
│   ├── rerouting/               # Rerouting page
│   ├── risk/                    # Risk page
│   ├── signup/                  # Signup page
│   ├── simulate/                # Simulation page
│   ├── suppliers/               # Suppliers page
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Home page
│   └── globals.css              # Global styles
├── lib/                          # Utility functions & agents
│   ├── agents/                  # AI agent implementations
│   │   ├── customerAgent.ts
│   │   ├── decisionAgent.ts     # Autonomous decision making
│   │   ├── executionAgent.ts    # Rerouting & execution
│   │   ├── insightAgent.ts      # Analytics & insights
│   │   ├── memoryAgent.ts       # Vector memory operations
│   │   ├── memoryLearningAgent.ts
│   │   ├── monitorAgent.ts      # Disruption monitoring
│   │   ├── notificationAgent.ts # Email/SMS alerts
│   │   ├── qaAgent.ts           # Quality assurance
│   │   ├── reportAgent.ts       # Report generation
│   │   ├── revenueAgent.ts      # Revenue tracking
│   │   ├── riskAgent.ts         # Risk scoring
│   │   ├── simulationAgent.ts   # Scenario simulation
│   │   └── supplierAgent.ts     # Supplier discovery
│   ├── tools/                   # LangChain tools
│   │   ├── executionTools.ts
│   │   ├── memoryLearningTools.ts
│   │   ├── monitorTools.ts
│   │   ├── notificationTools.ts
│   │   ├── qaTools.ts
│   │   ├── riskTools.ts
│   │   └── supplierTools.ts
│   ├── supabase.ts              # Supabase client (server)
│   ├── supabase-client.ts       # Supabase client (browser)
│   ├── supabase-server.ts       # Supabase server helpers
│   ├── memory.ts                # Memory management
│   ├── graph.ts                 # Graph operations
│   └── biState.ts               # State management
├── public/                       # Static assets
├── package.json                 # Dependencies & scripts
├── tsconfig.json                # TypeScript config
├── next.config.ts               # Next.js config
├── tailwind.config.js           # Tailwind config
├── eslint.config.mjs            # ESLint config
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** or **yarn** package manager
- **Supabase** account with PostgreSQL database
- **Pinecone** account for vector storage
- **Google Gemini API** key for AI capabilities
- **NewsAPI** key for disruption monitoring
- **OpenWeather API** key for weather data
- **Resend** account for email sending

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/supply-chain-agent.git
cd supply-chain-agent
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Pinecone
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=your_index_name

# External APIs
NEWS_API_KEY=your_newsapi_key
OPENWEATHER_API_KEY=your_openweather_api_key
RESEND_API_KEY=your_resend_api_key

# App Configuration
NODE_ENV=development
```

4. **Set up Supabase Database**

Run the SQL migrations in Supabase to create tables:

- `suppliers` - Supplier information with location & capacity
- `orders` - Customer orders with status
- `disruptions` - Detected disruptions with severity
- `alerts` - Notifications sent to users
- `recommendations` - Supplier alternatives

5. **Run development server**

```bash
npm run dev
```

6. **Open in browser**

Navigate to [http://localhost:3000](http://localhost:3000)

## 🔑 Core Agents

### 1. Monitor Agent

**Frequency**: Every 15 minutes  
**Input**: Supplier locations  
**Output**: Detected disruptions  
Scans NewsAPI and OpenWeather for disruptions affecting supplier locations.

### 2. Risk Scoring Agent

**Input**: Disruption details  
**Output**: Risk score (1-10) with reasoning  
Uses Gemini AI to analyze disruption severity, impact, and likelihood.

### 3. Supplier Discovery Agent

**Input**: Disrupted supplier + product category  
**Output**: Ranked alternative suppliers  
Finds alternatives filtered by reliability, cost, and geographic proximity.

### 4. Decision Agent

**Input**: Risk score + business rules  
**Output**: Execution decision or escalation  
Routes to human approval if risk exceeds threshold; autonomously executes otherwise.

### 5. Execution Agent

**Input**: Approved rerouting decision  
**Output**: Updated orders & delivery routes  
Reroutes orders to alternative suppliers and recalculates ETAs.

### 6. Notification Agent

**Input**: Disruption & decision details  
**Output**: Email/SMS alerts  
Notifies ops team and affected customers with action taken.

### 7. Memory Agent

**Input**: Disruption patterns & decisions  
**Output**: Vector embeddings in Pinecone  
Stores patterns to improve future risk scoring and decision making.

## 📡 API Endpoints

### Dashboard

- `GET /api/dashboard` - Get dashboard metrics (suppliers, orders, disruptions, alerts)

### Disruptions

- `GET /api/disruptions` - List disruptions
- `POST /api/disruptions` - Create disruption
- `GET /api/disruptions/:id` - Get disruption details

### Suppliers

- `GET /api/suppliers` - List all suppliers
- `GET /api/suppliers/:id` - Get supplier details
- `GET /api/suppliers/alternatives` - Find alternative suppliers
- `POST /api/suppliers/discover` - Discover new suppliers

### Orders

- `GET /api/orders` - List orders
- `POST /api/orders` - Create order

### Monitoring

- `POST /api/monitor` - Trigger monitoring scan
- `POST /api/scan` - Start disruption scan

### Decision Making

- `POST /api/decision` - Make autonomous decision
- `POST /api/execute` - Execute rerouting decision

### Notifications

- `POST /api/notify` - Send notifications
- `POST /api/alerts` - Create alert
- `PUT /api/alerts/:id/mark-read` - Mark alert as read

### Memory

- `POST /api/memory` - Store to vector memory
- `POST /api/simulate` - Run simulation

## 🧪 Development

### Running Scripts

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

### Key Files to Modify

- **Add new agents**: Create file in `lib/agents/`
- **Add new tools**: Create file in `lib/tools/`
- **Add UI pages**: Create folder in `app/`
- **Add API endpoints**: Create folder in `app/api/`

## 📊 Database Schema

### Suppliers Table

```sql
id, name, category, location (lat/long),
capacity, cost_per_unit, reliability_score,
contact_email, phone
```

### Orders Table

```sql
id, supplier_id, customer_id, product,
quantity, status, created_date, eta,
rerouted_from (nullable)
```

### Disruptions Table

```sql
id, supplier_id, type, severity (1-10),
description, source, detected_at,
resolved_at (nullable), status
```

### Alerts Table

```sql
id, user_id, disruption_id, type,
message, status (read/unread), created_at
```

## 🔐 Security

- All API routes validate user authentication via Supabase
- Environment variables are stored in `.env.local` (never commit)
- Supabase Row Level Security (RLS) policies protect data
- API rate limiting recommended for production
- All external API keys are server-side only

## 📈 Deployment

### Deploy to Vercel (Recommended)

1. Push to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push to main

```bash
vercel --prod
```

### Deploy to Other Platforms

For AWS, Azure, or other platforms:

1. Build: `npm run build`
2. Start: `npm start`
3. Set environment variables on your platform
4. Ensure Node.js 18+ is available

## 🐛 Troubleshooting

| Issue                     | Solution                                   |
| ------------------------- | ------------------------------------------ |
| "Cannot find module"      | Run `npm install`                          |
| Database connection fails | Check `NEXT_PUBLIC_SUPABASE_URL` and keys  |
| Gemini API errors         | Verify `GEMINI_API_KEY` and API quota      |
| Agents not running        | Check agent files have default exports     |
| UI not loading            | Clear browser cache and restart dev server |

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [LangGraph Documentation](https://langchain-ai.github.io/langgraph/)
- [Supabase Documentation](https://supabase.com/docs)
- [Gemini API](https://ai.google.dev/)
- [Pinecone Documentation](https://docs.pinecone.io/)

## 📝 License

MIT License - feel free to use this project for your own supply chain needs

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Support

For questions or issues, please open a GitHub issue or contact the maintainers.

---

**Built with ❤️ for intelligent supply chain management**
