# GeoGuard – Geographic Fraud Detection System

GeoGuard is a full-stack fraud detection prototype that identifies potentially fraudulent financial transactions through geographic location analysis and impossible-travel detection. The application evaluates whether consecutive transactions could realistically occur within the available travel time and presents the results through an interactive fraud monitoring dashboard.

This project was developed as part of a semester-long mentorship program to explore software engineering, financial technology, cybersecurity, and full-stack application development.

## Project Overview

Financial fraud can occur when payment credentials are used in geographically distant locations within an unrealistic timeframe. GeoGuard addresses this problem by analyzing transaction timestamps, geographic coordinates, and estimated travel times to identify suspicious activity.

The system uses synthetic financial transactions to simulate realistic fraud detection scenarios without accessing sensitive customer or banking information.

## Key Features

### Transaction Generation and Storage

- Synthetic financial transaction generation using Faker.js.
- Randomized transaction amounts, payment types, timestamps, and merchant information.
- Simulated merchant and device locations with GPS accuracy information.
- Normal transactions, impossible travel, online transactions, and other simulated scenarios.
- Transaction storage and retrieval through Supabase.

### Geographic Fraud Detection

- Haversine formula for calculating geographic distances.
- OpenRouteService API integration for estimated driving distances and travel times.
- Timestamp comparison between consecutive transactions.
- Speed-based feasibility estimation when driving routes are unavailable.
- Geographic risk classification.
- In-memory caching of previously analyzed transaction pairs.
- Early detection of geographically impossible journeys to reduce unnecessary routing requests.

### Interactive Dashboard

- Dynamic transaction statistics.
- Transaction activity charts and risk distribution visualization.
- Transaction filtering by risk category.
- Functional pagination.
- Individual transaction details.
- Dynamic travel feasibility indicators.
- Recommended actions based on geographic analysis results.

### Geographic Visualization

- Interactive maps using Leaflet and OpenStreetMap.
- Previous and current transaction location markers.
- Color-coded geographic connections.
- Geographic distance indicators.
- Transaction location timelines.
- Available and estimated required travel time comparisons.

## Technology Stack

| Technology | Purpose |
|---|---|
| JavaScript | Backend development and transaction processing |
| TypeScript | Frontend development |
| React | Interactive user interface |
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| Supabase | PostgreSQL database and transaction storage |
| Faker.js | Synthetic transaction generation |
| OpenRouteService | Driving distance and travel time estimation |
| Leaflet | Interactive geographic visualization |
| OpenStreetMap | Geographic map tiles |
| Vite | Frontend development environment |
| Git and GitHub | Version control |

## System Architecture

The application consists of four primary components:

1. **Synthetic data generator:** Creates simulated financial transactions with merchant locations, device locations, timestamps, and scenario labels.
2. **Database:** Stores generated transactions in Supabase.
3. **Backend API:** Retrieves transactions, performs geographic analysis, and returns structured results.
4. **Frontend:** Displays transaction information, risk assessments, statistics, and interactive geographic visualizations.

## How the Detection Algorithm Works

1. Retrieve transactions from Supabase in chronological order.
2. Compare each transaction with the preceding transaction.
3. Calculate the available travel time using transaction timestamps.
4. Calculate the geographic distance using the Haversine formula.
5. Exclude online transactions from physical travel assessment.
6. Identify journeys that exceed the maximum assumed travel speed.
7. Request estimated driving distance and duration through OpenRouteService when further analysis is required.
8. Apply speed-based estimation when driving route information is unavailable.
9. Determine travel feasibility and display the corresponding risk classification.

Previously calculated analysis results are cached in memory to reduce repeated processing.

## Risk Classification

| Risk Level | Description |
|---|---|
| Low Risk | Travel is assessed as geographically feasible. |
| Needs Review | Travel is assessed as impossible, with a required average speed of up to 2,000 km/h. |
| High Risk | Impossible travel requiring an average speed above 2,000 km/h, or involving nonpositive available travel time. |
| Not Evaluated | Insufficient information or a transaction that does not require physical travel assessment. |

The thresholds used in this application are experimental and intended for prototype demonstration rather than production banking decisions.

## Project Structure

```text
GeoGaurd/
├── client/
│   ├── src/
│   │   └── App.tsx
│   ├── package.json
│   └── package-lock.json
├── server/
│   ├── data/
│   │   ├── locations.js
│   │   └── sampleTransaction.js
│   ├── geographicAnalysis.js
│   ├── supabaseClient.js
│   ├── server.js
│   └── test.js
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js with support for the `--env-file` option
- npm
- Git
- Supabase account and configured transactions table
- OpenRouteService API key

### 1. Install Backend Dependencies

From the project root:

```bash
npm install
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
cd ..
```

### 3. Configure Environment Variables

Create a `.env` file in the project root containing the Supabase credentials required by `server/supabaseClient.js` and the OpenRouteService API key.

```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
ORS_API_KEY=your_openrouteservice_api_key
```

Ensure that the Supabase environment variable names match those used in the database configuration.

Never commit API keys or database credentials to GitHub.

### 4. Generate Synthetic Transactions

If the database has been configured and additional sample transactions are needed, run:

```bash
node --env-file=.env server/test.js
```

This script generates and inserts synthetic transactions into Supabase.

### 5. Start the Backend

From the project root:

```bash
node --env-file=.env server/server.js
```

The backend runs at:

```text
http://localhost:3000
```

### 6. Start the Frontend

Open a separate terminal:

```bash
cd client
npm run dev
```

Open the application at:

```text
http://localhost:8443
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Confirms that the backend API is running. |
| GET | `/api/transactions` | Retrieves transactions with geographic analysis results. |

## Current Limitations

GeoGaurd is an educational proof of concept and is not intended for production financial environments.

- All transactions are synthetic.
- Authentication is simulated rather than connected to a secure authentication service.
- Risk thresholds have not been validated against real-world financial fraud datasets.
- Geographic feasibility alone cannot establish whether a transaction is fraudulent.
- External routing API requests may increase initial loading times.
- Analysis caching is temporary and resets when the backend restarts.
- Transaction authorization and account management are outside the scope of the prototype.
- Transactions are compared chronologically within the simulated dataset rather than through a production multi-account monitoring system.
- Driving-based estimates do not account for every possible transportation method.

## Future Improvements

- Secure user authentication and role-based access control.
- Persistent geographic analysis caching.
- Improved backend performance and routing API request management.
- Account-specific transaction analysis.
- More comprehensive transportation and travel feasibility models.
- Validation using realistic financial fraud datasets.
- Integration with additional fraud detection indicators.
- Functional alert resolution and reporting capabilities.
- Production deployment and security hardening.

## Learning Outcomes

Throughout this project, I gained practical experience in full-stack software development, REST API design, database integration, geographic algorithms, external API integration, UI/UX design, debugging, and version control.

The mentorship experience also strengthened my ability to independently research technical solutions, evaluate engineering trade-offs, communicate project progress, and translate a real-world financial security problem into a functional software prototype.

## Project Status

Completed semester mentorship project — functional proof of concept for geographic transaction fraud detection.
