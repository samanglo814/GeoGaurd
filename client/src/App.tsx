import { FormEvent, ReactNode, useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Page =
  | "dashboard"
  | "transactions"
  | "alerts"
  | "details"
  | "geographic";

type IconName =
  | "grid"
  | "card"
  | "alert"
  | "map"
  | "shield"
  | "search"
  | "bell"
  | "chevron"
  | "arrow"
  | "clock"
  | "pin"
  | "route"
  | "logout"
  | "check"
  | "filter"
  | "download"
  | "close"
  | "user";

const iconPaths: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19M7 15h3" />
    </>
  ),
  alert: (
    <>
      <path d="M10.2 4.1 2.5 17.4a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.8 4.1a2.1 2.1 0 0 0-3.6 0Z" />
      <path d="M12 9v4.2M12 17h.01" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 5-3 8 3 5-3v15l-5 3-8-3-5 3V6Z" />
      <path d="M8 3v15M16 6v15" />
    </>
  ),
  shield: <path d="M12 2.5 20 6v5.7c0 4.9-3.4 8.2-8 9.8-4.6-1.6-8-4.9-8-9.8V6l8-3.5Z" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.5 16.5 4 4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  route: (
    <>
      <circle cx="6" cy="18" r="2" />
      <circle cx="18" cy="6" r="2" />
      <path d="M7.5 16.5c4-4-1-5 3-8s5 1 6-1" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
    </>
  ),
  check: <path d="m5 12 4.2 4.2L19 6.5" />,
  filter: (
    <>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 20h16" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}
type Transaction = {
  transactionId: string;
  amountSpent: number;
  transactionType: string;
  transactionTimestamp: string;
  scenarioType: string;
  simulatedFraudLabel: boolean;

    geographicAnalysis: {
    availableMinutes: number;
    geographicDistance: number;
    drivingDistance: number | null;
    requiredTravelMinutes: number | null;
    travelPossible: boolean | null;
  } | null;

  merchantInfo: {
    merchantName: string;
    merchantCity: string;
    merchantCountry: string;
    merchantLatitude: number;
    merchantLongitude: number;
  };

  deviceInfo: {
    deviceCity: string;
    deviceCountry: string;
    deviceLatitude: number;
    deviceLongitude: number;
    accuracyMeters: number;
    deviceTimestamp: string;
  };
};

const transactions = [
  {
    id: "TXN-845291",
    merchant: "Apple Store",
    initials: "AP",
    amount: "$2,499.00",
    type: "Online purchase",
    time: "Today, 10:42 AM",
    location: "London, UK",
    risk: "High",
    reason: "Impossible travel",
  },
  {
    id: "TXN-845290",
    merchant: "Whole Foods Market",
    initials: "WF",
    amount: "$128.42",
    type: "Card payment",
    time: "Today, 9:18 AM",
    location: "New York, US",
    risk: "Safe",
    reason: "Normal activity",
  },
  {
    id: "TXN-845289",
    merchant: "Lufthansa",
    initials: "LH",
    amount: "$1,840.00",
    type: "Online purchase",
    time: "Today, 8:57 AM",
    location: "Berlin, DE",
    risk: "Medium",
    reason: "Travel time review",
  },
  {
    id: "TXN-845288",
    merchant: "Amazon",
    initials: "AM",
    amount: "$74.90",
    type: "Online purchase",
    time: "Yesterday, 6:24 PM",
    location: "Boston, US",
    risk: "Safe",
    reason: "Normal activity",
  },
  {
    id: "TXN-845287",
    merchant: "CryptoHub Exchange",
    initials: "CH",
    amount: "$5,200.00",
    type: "Wire transfer",
    time: "Yesterday, 3:08 PM",
    location: "Lagos, NG",
    risk: "High",
    reason: "Impossible travel",
  },
  {
    id: "TXN-845286",
    merchant: "Shell",
    initials: "SH",
    amount: "$62.17",
    type: "Card payment",
    time: "Yesterday, 12:41 PM",
    location: "Brooklyn, US",
    risk: "Safe",
    reason: "Normal activity",
  },
];
function RiskBadge({
  risk,
}: {
  risk: "Safe" | "Medium" | "High" | "Not Evaluated";
}) {
  return (
    <span className={`risk-badge risk-${risk.toLowerCase()}`}>
      <span className="risk-dot" />

    {risk === "Safe"
      ? "Low risk"
      : risk === "Medium"
        ? "Needs Review"
        : risk === "Not Evaluated"
          ? "Not Evaluated"
          : `${risk} risk`}


    </span>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="logo-mark">
        <Icon name="shield" size={22} />
        <span />
      </div>
      <div>
        <div className="text-[19px] font-extrabold tracking-[-.03em] text-white">
          Geo<span className="text-blue-400">Guard</span>
        </div>
        <div className="text-[9px] font-bold uppercase tracking-[.22em] text-slate-500">
          Fraud Intelligence
        </div>
      </div>
    </div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onLogin();
  };

  return (
    <main className="login-shell">
      <div className="login-glow login-glow-one" />
      <div className="login-glow login-glow-two" />
      <section className="login-panel">
        <Logo />
        <div className="mt-16 max-w-xl">
          <span className="eyebrow">Intelligence at every coordinate</span>
          <h1 className="mt-6 text-5xl font-extrabold leading-[1.08] tracking-[-.045em] text-white md:text-[64px]">
            Stop fraud
            <br />
            before it <span className="text-gradient">travels.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
            Real-time geographic intelligence that protects every transaction,
            everywhere your customers go.
          </p>
        </div>
        <div className="mt-auto grid grid-cols-3 gap-8 border-t border-white/10 pt-8">
          {[
            ["Real time", "Timestamp analysis"],
            ["Global", "Location comparison"],
            ["180+", "Countries covered"],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="text-xl font-bold text-white">{value}</div>
              <div className="mt-1 text-xs text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="login-form-wrap">
        <form className="login-card" onSubmit={submit}>
          <div className="mb-9 block lg:hidden">
            <Logo />
          </div>
          <div className="mb-9">
            <h2 className="text-3xl font-bold tracking-[-.03em] text-slate-950">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to your security command center
            </p>
          </div>
          <label className="field-label" htmlFor="email">
            Work email
          </label>
          <div className="input-wrap">
            <Icon name="user" size={17} />
            <input
              id="email"
              type="email"
              defaultValue="alex@geoguard.io"
              aria-label="Work email"
            />
          </div>
          <div className="mt-5 flex items-center justify-between">
            <label className="field-label" htmlFor="password">
              Password
            </label>
            <button type="button" className="text-xs font-bold text-blue-600">
              Forgot password?
            </button>
          </div>
          <div className="input-wrap">
            <Icon name="shield" size={17} />
            <input
              id="password"
              type="password"
              defaultValue="geoguarddemo"
              aria-label="Password"
            />
          </div>
          <button className="primary-btn mt-7 w-full justify-center" type="submit">
            Sign in securely <Icon name="arrow" />
          </button>
          <p className="mt-7 text-center text-xs text-slate-400">
            Protected by enterprise-grade encryption
          </p>
        </form>
      </section>
    </main>
  );
}

const navItems: { page: Page; label: string; icon: IconName }[] = [
  { page: "dashboard", label: "Overview", icon: "grid" },
  { page: "transactions", label: "Transactions", icon: "card" },
  { page: "alerts", label: "Fraud Alerts", icon: "alert" },
  { page: "geographic", label: "Geographic Analysis", icon: "map" },
];

function Sidebar({
  page,
  setPage,
  onLogout,
}: {
  page: Page;
  setPage: (page: Page) => void;
  onLogout: () => void;
}) {
  return (
    <aside className="sidebar">
      <div className="px-5 py-7">
        <Logo />
      </div>
      <nav className="mt-5 flex-1 px-3">
        <p className="nav-label">Workspace</p>
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => setPage(item.page)}
            className={`nav-item ${
              page === item.page ||
              (page === "details" && item.page === "transactions")
                ? "active"
                : ""
            }`}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.page === "alerts" && <b>3</b>}
          </button>
        ))}
      </nav>
      <div className="mx-4 mb-5 rounded-xl border border-blue-400/15 bg-blue-500/8 p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold text-blue-300">
          <span className="status-pulse" />
          All systems operational
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[92%] rounded-full bg-blue-400" />
        </div>
        <p className="mt-2 text-[10px] text-slate-500">Network health · 99.99%</p>
      </div>
      <button className="profile-block" onClick={onLogout}>
        <div className="avatar">AM</div>
        <div className="min-w-0 flex-1 text-left">
          <div className="truncate text-xs font-bold text-white">Alex Morgan</div>
          <div className="truncate text-[10px] text-slate-500">Security Admin</div>
        </div>
        <Icon name="logout" size={16} />
      </button>
    </aside>
  );
}

function Header({ page }: { page: Page }) {
  const titles: Record<Page, [string, string]> = {
    dashboard: ["Security Overview", "Monitor transaction health and fraud activity"],
    transactions: ["Transactions", "Review and investigate all financial activity"],
    alerts: ["Fraud Alerts", "Prioritized threats requiring your attention"],
    details: ["Transaction Details", "Full transaction and risk intelligence"],
    geographic: ["Geographic Analysis", "Analyze location velocity and travel feasibility"],
  };
  return (
    <header className="topbar">
      <div>
        <h1 className="text-xl font-extrabold tracking-[-.025em] text-slate-950">
          {titles[page][0]}
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">{titles[page][1]}</p>
      </div>
      <div className="flex items-center gap-3">
        <label className="search-box">
          <Icon name="search" size={16} />
          <input placeholder="Search transaction ID..." />
          <span>⌘ K</span>
        </label>
        <button className="icon-btn relative" aria-label="Notifications">
          <Icon name="bell" />
          <span className="notification-dot" />
        </button>
        <div className="header-avatar">AM</div>
      </div>
    </header>
  );
}

function StatCard({
  label,
  value,
  change,
  icon,
  tone,
  foot,
}: {
  label: string;
  value: string;
  change: string;
  icon: IconName;
  tone: string;
  foot: string;
}) {
  return (
    <div className="card stat-card">
      <div className="flex items-start justify-between">
        <div className={`stat-icon ${tone}`}>
          <Icon name={icon} size={20} />
        </div>
        <span className={change.startsWith("+") ? "change-up" : "change-down"}>
          {change}
        </span>
      </div>
      <p className="mt-5 text-xs font-semibold text-slate-500">{label}</p>
      <div className="mt-1 text-[28px] font-extrabold tracking-[-.04em] text-slate-950">
        {value}
      </div>
      <p className="mt-2 text-[11px] text-slate-400">{foot}</p>
    </div>
  );
}

function ActivityChart({
  apiTransactions,
}: {
  apiTransactions: Transaction[];
}) {  

const today = apiTransactions.length > 0
  ? new Date(Math.max(
      ...apiTransactions.map(
        (transaction) => new Date(transaction.transactionTimestamp).getTime()
      )
    ))
  : new Date();

today.setHours(0, 0, 0, 0);

const dailyActivity = Array.from({ length: 7 }, (_, index) => {
  const date = new Date(today);
  date.setDate(today.getDate() - (6 - index));

  const nextDate = new Date(date);
  nextDate.setDate(date.getDate() + 1);

  const transactionsForDay = apiTransactions.filter((transaction) => {
    const timestamp = new Date(transaction.transactionTimestamp);
    return timestamp >= date && timestamp < nextDate;
  });

  return {
    date: date.toLocaleDateString("en-US", { weekday: "short" }),
    total: transactionsForDay.length,
    flagged: transactionsForDay.filter(
      (transaction) =>
        transaction.geographicAnalysis?.travelPossible === false
    ).length,
  };
});

const maxActivity = Math.max(
  1,
  ...dailyActivity.map((day) => day.total)
);

const createChartPath = (type: "total" | "flagged") => {
  return dailyActivity
    .map((day, index) => {
      const x = (index / 6) * 700;
      const y = 190 - (day[type] / maxActivity) * 180;

      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    })
    .join(" ");
};

const transactionPath = createChartPath("total");
const flaggedPath = createChartPath("flagged");


  return (
    <div className="card chart-card">
      <div className="card-heading">
        <div>
          <h2>Transaction activity</h2>
          <p>Volume and fraud detections over 7 days</p>
        </div>
      <span className="select-btn">
        7 days ending {today.toLocaleDateString()}
      </span>      
</div>
      <div className="mt-5 flex items-center gap-5 text-[11px] text-slate-500">
        <span className="legend"><i className="bg-blue-500" /> Transactions</span>
        <span className="legend"><i className="bg-red-500" /> Flagged</span>
      </div>
      <div className="chart-wrap">
      <div className="y-labels">
        {[4, 3, 2, 1, 0].map((step) => (
          <span key={step}>
            {Math.round((maxActivity * step) / 4)}
          </span>
        ))}
      </div>
        <svg viewBox="0 0 700 210" preserveAspectRatio="none" aria-label="Transaction activity chart">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#2869f0" stopOpacity=".22" />
              <stop offset="1" stopColor="#2869f0" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[10, 55, 100, 145, 190].map((y) => (
            <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="#e8edf5" strokeDasharray="4 5" />
          ))}
          <path
            d={transactionPath}
            fill="none"
            stroke="#2869f0"
            strokeWidth="3"
          />          
        <path
          d={flaggedPath}
          fill="none"
          stroke="#ef4654"
          strokeWidth="2"
          strokeDasharray="5 5"
        />          
        </svg>
  <div className="x-labels">
    {dailyActivity.map((day, index) => (
      <span key={index}>{day.date}</span>
    ))}
    </div>      
    </div>
    </div>
  );
}

function RiskDonut({
  apiTransactions,
}: {
  apiTransactions: Transaction[];
}) {
const safeCount = apiTransactions.filter(
  (transaction) =>
    transaction.geographicAnalysis?.travelPossible === true
).length;

const highRiskCount = apiTransactions.filter(
  (transaction) =>
    transaction.geographicAnalysis?.travelPossible === false
).length;

const unevaluatedCount = apiTransactions.filter(
  (transaction) =>
    transaction.geographicAnalysis?.travelPossible === null ||
    transaction.geographicAnalysis == null
).length;

const totalCount = apiTransactions.length;

const safePercent = (safeCount / (totalCount || 1)) * 100;
const unevaluatedPercent = (unevaluatedCount / (totalCount || 1)) * 100;

    return (
    <div className="card chart-card">
      <div className="card-heading">
        <div>
          <h2>Risk distribution</h2>
          <p>Current transaction risk profile</p>
        </div>
        <button className="icon-btn !h-8 !w-8">•••</button>
      </div>
      <div className="flex min-h-[245px] items-center justify-center gap-8">
    <div
      className="donut"
      style={{
        background: `conic-gradient(
          #10b981 0% ${safePercent}%,
          #f59e0b ${safePercent}% ${safePercent + unevaluatedPercent}%,
          #ef4444 ${safePercent + unevaluatedPercent}% 100%
        )`,
      }}
>        <div><b>{totalCount.toLocaleString()}</b><span>Total</span></div>        
        </div>
        <div className="space-y-4">
          {[
            ["Safe", safeCount.toString(), `${(safeCount / (totalCount || 1) * 100).toFixed(1)}%`, "bg-emerald-500"],            
            ["Not evaluated", unevaluatedCount.toString(), `${(unevaluatedCount / (totalCount || 1) * 100).toFixed(1)}%`, "bg-amber-400"],            ["High risk", highRiskCount.toString(), `${(highRiskCount / (totalCount || 1) * 100).toFixed(1)}%`, "bg-red-500"],         
            ].map(([label, value, percent, color]) => (
            <div key={label} className="grid grid-cols-[10px_68px_45px] items-center gap-2 text-[11px]">
              <i className={`h-2 w-2 rounded-full ${color}`} />
              <span className="text-slate-500">{label}</span>
              <div><b className="block text-slate-800">{value}</b><span className="text-[9px] text-slate-400">{percent}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>

  );
}

function RecentTable({
  title = "Recent transactions",
  full = false,
  onOpen,
  apiTransactions,
  onSelectTransaction,
}: {
  title?: string;
  full?: boolean;
  onOpen: () => void;
  apiTransactions: Transaction[];
  onSelectTransaction?: (transaction: Transaction) => void;
}) {

  const rows = full
    ? [...apiTransactions].reverse()
    : apiTransactions.slice(-4).reverse();

  return (
    <div className="card overflow-hidden">
      <div className="card-heading border-b border-slate-100 px-5 py-4">
        <div>
          <h2>{title}</h2>
        <p>
          {full
            ? `${apiTransactions.length} transactions found`
            : "Latest activity across all accounts"}
        </p>

        </div>
        {!full && <button className="link-btn" onClick={onOpen}>View all <Icon name="arrow" size={14} /></button>}
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Merchant</th>
              <th>Amount</th>
              <th>Type</th>
              <th>Timestamp</th>
              <th>Location</th>
              <th>Risk level</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((transaction) => (
              <tr key={transaction.transactionId}>                
                <td>
                  <div className="flex items-center gap-3">
                <span className="merchant-icon">
                  {transaction.merchantInfo.merchantName
                    .split(" ")
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase()}
                </span>                  
                    <div>
                    <b>{transaction.merchantInfo.merchantName}</b>
                    <small>{transaction.transactionId}</small>
                  </div>                  
                </div>
                </td>
                <td className="font-bold text-slate-800">
                  ${transaction.amountSpent.toFixed(2)}
                </td>                
                <td>{transaction.transactionType}</td>                
                <td>
                  {new Date(transaction.transactionTimestamp).toLocaleString()}
                </td>                
                <td>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="pin" size={13} />
                    {transaction.merchantInfo.merchantCity}, {transaction.merchantInfo.merchantCountry}
                  </span>
                </td>                
            <td>
            <RiskBadge
              risk={
                transaction.geographicAnalysis?.travelPossible === false
                  ? transaction.geographicAnalysis.availableMinutes <= 0 ||
                    transaction.geographicAnalysis.geographicDistance /
                      (transaction.geographicAnalysis.availableMinutes / 60) > 2000
                    ? "High"
                    : "Medium"
                  : transaction.geographicAnalysis?.travelPossible === true
                    ? "Safe"
                    : "Not Evaluated"
              }
            />

              </td>                
            <td>
              <button
                className="row-arrow"
                aria-label={`View ${transaction.transactionId}`}
                onClick={() => onSelectTransaction?.(transaction)}
              >
                <Icon name="chevron" size={15} />
              </button>
            </td>


              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Dashboard({setPage, apiTransactions,
}: {
  setPage: (page: Page) => void;
  apiTransactions: Transaction[];
}) {

  const safeTransactions = apiTransactions.filter(
    (transaction) =>
      transaction.geographicAnalysis?.travelPossible === true
  ).length;

const flaggedTransactions = apiTransactions.filter((transaction) => {
  const analysis = transaction.geographicAnalysis;

  if (!analysis || analysis.travelPossible !== false) {
    return false;
  }

  const availableHours = analysis.availableMinutes / 60;

  if (availableHours <= 0) {
    return false;
  }

  const requiredSpeed = analysis.geographicDistance / availableHours;

  return requiredSpeed <= 2000;
}).length;

const highRiskAlerts = apiTransactions.filter((transaction) => {
  const analysis = transaction.geographicAnalysis;

  if (!analysis || analysis.travelPossible !== false) {
    return false;
  }

  const availableHours = analysis.availableMinutes / 60;

  if (availableHours <= 0) {
    return true;
  }

  const requiredSpeed = analysis.geographicDistance / availableHours;

  return requiredSpeed > 2000;
}).length;

const todayTransactions = apiTransactions.filter(
  (transaction) =>
    new Date(transaction.transactionTimestamp).toDateString() ===
    new Date().toDateString()
).length;

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="live-dot" />
          Live monitoring
          <span className="text-slate-300">·</span>
          Updated just now
        </div>
        <button className="outline-btn"><Icon name="download" size={15} /> Export report</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total transactions" value={apiTransactions.length.toString()} change="" icon="card" tone="blue" foot={`${todayTransactions} today`} />        
        <StatCard label="Safe transactions" value={safeTransactions.toString()} change="" icon="check" tone="green" foot="Travel assessed as feasible" />        
        <StatCard label="Flagged transactions" value={flaggedTransactions.toString()} change="" icon="alert" tone="yellow" foot="Needs review" />        
        <StatCard label="High-risk alerts" value={highRiskAlerts.toString()} change="" icon="shield" tone="red" foot="Travel speed exceeds realistic limits" />      
        </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <ActivityChart apiTransactions={apiTransactions} />      
      <RiskDonut apiTransactions={apiTransactions} />      
      </div>
      <div className="mt-4">
      <RecentTable
      onOpen={() => setPage("transactions")}
      apiTransactions={apiTransactions}
    />      
    </div>
    </>
  );
}

function getTransactionRisk(transaction: Transaction) {
  const analysis = transaction.geographicAnalysis;

  if (!analysis || analysis.travelPossible == null) {
    return "Not Evaluated";
  }

  if (analysis.travelPossible === true) {
    return "Safe";
  }

  const availableHours = analysis.availableMinutes / 60;

  if (availableHours <= 0) {
    return "High";
  }

  const requiredSpeed = analysis.geographicDistance / availableHours;

  return requiredSpeed > 2000 ? "High" : "Medium";
}
function Transactions({
  setPage,
  apiTransactions,
  onSelectTransaction,
}: {
  setPage: (page: Page) => void;
  apiTransactions: Transaction[];
  onSelectTransaction: (transaction: Transaction) => void;
}) {
  const [activeTab, setActiveTab] = useState<
    "all" | "flagged" | "high"
  >("all");

  const [currentPage, setCurrentPage] = useState(1);
  const transactionsPerPage = 20;

  const flaggedTransactions = apiTransactions.filter(
    (transaction) => getTransactionRisk(transaction) === "Medium"
  );

  const highRiskTransactions = apiTransactions.filter(
    (transaction) => getTransactionRisk(transaction) === "High"
  );

  const filteredTransactions =
    activeTab === "flagged"
      ? flaggedTransactions
      : activeTab === "high"
        ? highRiskTransactions
        : apiTransactions;

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / transactionsPerPage)
  );

  const pageNumber = Math.min(currentPage, totalPages);

  const startIndex = (pageNumber - 1) * transactionsPerPage;

  const endIndex = Math.min(
    startIndex + transactionsPerPage,
    filteredTransactions.length
  );

  const paginatedTransactions = filteredTransactions.slice(
    startIndex,
    endIndex
  );

  return (
    <>
      <div className="toolbar">
        <div className="flex gap-2">
          <button
            className={`tab ${activeTab === "all" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("all");
              setCurrentPage(1);
            }}
          >
            All transactions <span>{apiTransactions.length}</span>
          </button>

          <button
            className={`tab ${activeTab === "flagged" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("flagged");
              setCurrentPage(1);
            }}
          >
            Flagged <span>{flaggedTransactions.length}</span>
          </button>

          <button
            className={`tab ${activeTab === "high" ? "active" : ""}`}
            onClick={() => {
              setActiveTab("high");
              setCurrentPage(1);
            }}
          >
            High risk <span>{highRiskTransactions.length}</span>
          </button>
        </div>

        <div className="flex gap-2">
          <button className="outline-btn">
            <Icon name="filter" size={15} /> Filters
          </button>

          <button className="outline-btn">
            <Icon name="download" size={15} /> Export
          </button>
        </div>
      </div>

      <div className="mt-4">
        <RecentTable
          title={
            activeTab === "all"
              ? "All transactions"
              : activeTab === "flagged"
                ? "Flagged transactions"
                : "High risk transactions"
          }
          full
          onOpen={() => setPage("details")}
          apiTransactions={paginatedTransactions}
          onSelectTransaction={onSelectTransaction}
        />
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing {filteredTransactions.length > 0 ? startIndex + 1 : 0}–
          {endIndex} of {filteredTransactions.length} transactions
        </span>

        <div className="flex flex-wrap gap-1">
          <button
            className="page-btn"
            disabled={pageNumber === 1}
            onClick={() => setCurrentPage(pageNumber - 1)}
          >
            ‹
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index + 1}
              className={`page-btn ${
                pageNumber === index + 1 ? "active" : ""
              }`}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}

          <button
            className="page-btn"
            disabled={pageNumber === totalPages}
            onClick={() => setCurrentPage(pageNumber + 1)}
          >
            ›
          </button>
        </div>
      </div>
    </>
  );
}

function Alerts({
  setPage,
  apiTransactions,
}: {
  setPage: (page: Page) => void;
  apiTransactions: Transaction[];
}) {
const alerts = [
    { title: "Impossible Travel Detected", merchant: "Apple Store · $2,499.00", where: "New York → London", when: "8 minutes ago", severity: "Critical", reason: "5,570 km apart · 1h 24m available", icon: "route" as IconName },
    { title: "Impossible Travel Detected", merchant: "CryptoHub Exchange · $5,200.00", where: "Boston → Lagos", when: "2 hours ago", severity: "High", reason: "8,450 km apart · 2h 11m available", icon: "route" as IconName },
    { title: "Travel Time Review", merchant: "Lufthansa · $1,840.00", where: "Paris → Berlin", when: "4 hours ago", severity: "Medium", reason: "878 km apart · timestamp comparison pending", icon: "clock" as IconName },
  ];
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="alert-summary critical"><span><Icon name="alert" /></span><div><b>1</b><small>Critical alert</small></div></div>
        <div className="alert-summary high"><span><Icon name="shield" /></span><div><b>1</b><small>High priority</small></div></div>
        <div className="alert-summary medium"><span><Icon name="clock" /></span><div><b>1</b><small>Needs review</small></div></div>
      </div>
      <div className="mt-5 card overflow-hidden">
        <div className="card-heading border-b border-slate-100 px-5 py-4">
          <div><h2>Active alerts</h2><p>Sorted by severity and detection time</p></div>
          <button className="outline-btn"><Icon name="filter" size={14} /> Filter</button>
        </div>
        <div className="divide-y divide-slate-100">
          {alerts.map((alert, index) => (
            <button key={alert.title} onClick={() => setPage(index === 0 ? "details" : "transactions")} className="alert-row">
              <div className={`alert-icon ${alert.severity.toLowerCase()}`}><Icon name={alert.icon} /></div>
              <div className="min-w-0 flex-1 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <h3>{alert.title}</h3>
                  <span className={`severity ${alert.severity.toLowerCase()}`}>{alert.severity}</span>
                </div>
                <p>{alert.merchant} <span>·</span> {alert.where}</p>
                <small>{alert.reason}</small>
              </div>
              <div className="text-right"><span className="block text-[11px] text-slate-400">{alert.when}</span><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600">Investigate <Icon name="chevron" size={14} /></span></div>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function MapBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (positions.length === 2) {
      map.fitBounds(positions, {
        padding: [50, 50],
        maxZoom: 14
      });
    } else if (positions.length === 1) {
      map.setView(positions[0], 12);
    }
  }, [map, positions]);

  return null;
}

function MiniMap({
  large = false,
  selectedTransaction = null,
  previousTransaction = null,
}: {
  large?: boolean;
  selectedTransaction?: Transaction | null;
  previousTransaction?: Transaction | null;
}) {
  const distance =
    selectedTransaction?.geographicAnalysis?.geographicDistance;

  const travelPossible =
    selectedTransaction?.geographicAnalysis?.travelPossible;

  // Determine the color based on travel feasibility
  const routeColor =
    travelPossible === false
      ? "#e84453"
      : travelPossible === true
        ? "#16a34a"
        : "#94a3b8";

  // Retrieve the previous transaction coordinates
  const previousPosition: [number, number] | null =
    previousTransaction
      ? [
          previousTransaction.merchantInfo.merchantLatitude,
          previousTransaction.merchantInfo.merchantLongitude
        ]
      : null;

  // Retrieve the current transaction coordinates
  const currentPosition: [number, number] | null =
    selectedTransaction
      ? [
          selectedTransaction.merchantInfo.merchantLatitude,
          selectedTransaction.merchantInfo.merchantLongitude
        ]
      : null;

  const positions: [number, number][] = [];

  if (previousPosition) positions.push(previousPosition);
  if (currentPosition) positions.push(currentPosition);

  return (
    <div className={`map-canvas ${large ? "large" : ""}`}>

      <MapContainer
        center={currentPosition ?? previousPosition ?? [0, 0]}
        zoom={positions.length ? 12 : 2}
        style={{
          height: "100%",
          width: "100%",
          zIndex: 0
        }}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBounds positions={positions} />

        {previousPosition && previousTransaction && (
          <CircleMarker
            center={previousPosition}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              fillColor: "#2869f0",
              fillOpacity: 1,
              weight: 3
            }}
          >
        <Tooltip permanent direction="top" offset={[0, -10]}>
          <b>Previous</b>
          <br />
          {previousTransaction.merchantInfo.merchantCity}
        </Tooltip>
            <Popup>
              <b>Previous Transaction</b>
              <p>{previousTransaction.merchantInfo.merchantName}</p>
              <p>
                {previousTransaction.merchantInfo.merchantCity},
                {" "}
                {previousTransaction.merchantInfo.merchantCountry}
              </p>
              <p>${previousTransaction.amountSpent.toFixed(2)}</p>
            </Popup>
          </CircleMarker>
        )}

        {currentPosition && selectedTransaction && (
          <CircleMarker
            center={currentPosition}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              fillColor: routeColor,
              fillOpacity: 1,
              weight: 3
            }}
          >
            <Tooltip permanent direction="bottom" offset={[0, 10]}>
              <b>Current</b>
              <br />
              {selectedTransaction.merchantInfo.merchantCity}
            </Tooltip>

            <Popup>
              <b>Current Transaction</b>
              <p>{selectedTransaction.merchantInfo.merchantName}</p>
              <p>
                {selectedTransaction.merchantInfo.merchantCity},
                {" "}
                {selectedTransaction.merchantInfo.merchantCountry}
              </p>
              <p>${selectedTransaction.amountSpent.toFixed(2)}</p>
            </Popup>
          </CircleMarker>
        )}

        {positions.length === 2 && (
          <Polyline
            positions={positions}
            pathOptions={{
              color: routeColor,
              weight: 3,
              dashArray: "7 7"
            }}
          />
        )}

      </MapContainer>

      <div
        className="distance-pill"
        style={{
          zIndex: 1,
          color: routeColor
        }}
      >
        <Icon name="route" size={14} />
        {distance != null
          ? ` ${distance.toFixed(1)} km`
          : " Not available"}
      </div>

    </div>
  );
}


function DetailItem({ label, children }: { label: string; children: ReactNode }) {
  return <div className="detail-item"><span>{label}</span><b>{children}</b></div>;
}

function TransactionDetails({
  setPage,
  selectedTransaction,
  previousTransaction,
}: {
  setPage: (page: Page) => void;
  selectedTransaction: Transaction | null;
  previousTransaction: Transaction | null;
}) {

if (!selectedTransaction) {
  return <p>No transaction selected.</p>;
}

return (
    <>
      <button className="back-btn" onClick={() => setPage("transactions")}>‹ Back to transactions</button>
<div
  className={`mt-3 threat-banner ${
    selectedTransaction.geographicAnalysis?.travelPossible === true
      ? "feasible"
      : selectedTransaction.geographicAnalysis?.travelPossible === false
        ? ""
        : "unevaluated"
  }`}
    >
      <div className="flex items-center gap-4">
        <span><Icon name="route" size={24} /></span>
        <div>
          <h2>
            {selectedTransaction.geographicAnalysis?.travelPossible === false
              ? "Impossible Travel Detected"
              : selectedTransaction.geographicAnalysis?.travelPossible === true
                ? "Travel Feasible"
                : "Travel Not Evaluated"}
          </h2>
          <p>
            {selectedTransaction.geographicAnalysis?.travelPossible === false
              ? "These transactions occurred too far apart to be physically possible."
              : selectedTransaction.geographicAnalysis?.travelPossible === true
                ? "The distance between these transactions is feasible within the available time."
                : "Insufficient information to determine travel feasibility."}
          </p>
        </div>
      </div>

      <div className="text-right">
        <small>Travel possible</small>
        <b>
          {selectedTransaction.geographicAnalysis?.travelPossible === true
            ? "Yes"
            : selectedTransaction.geographicAnalysis?.travelPossible === false
              ? "No"
              : "Unknown"}
        </b>
      </div>
    </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.25fr_.75fr]">
        <div className="space-y-4">
          <div className="card p-5">
            <div className="card-heading">
              <div>
                <h2>Transaction information</h2>
                <p>Payment and merchant details</p>
              </div>
              <RiskBadge risk={getTransactionRisk(selectedTransaction)} />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-5">
              <DetailItem label="Merchant">
              {selectedTransaction.merchantInfo.merchantName}
              </DetailItem>
              <DetailItem label="Amount">
                <span className="text-xl">
                  ${selectedTransaction.amountSpent.toFixed(2)}
                </span>
              </DetailItem>

              <DetailItem label="Transaction ID">
                {selectedTransaction.transactionId}
              </DetailItem>
              <DetailItem label="Transaction type">
                <span className="capitalize">
                  {selectedTransaction.transactionType}
                </span>
              </DetailItem>
              <DetailItem label="Timestamp">
                {new Date(selectedTransaction.transactionTimestamp).toLocaleString()}
              </DetailItem>

              <DetailItem label="Location">
                {selectedTransaction.merchantInfo.merchantCity},{" "}
                {selectedTransaction.merchantInfo.merchantCountry}
              </DetailItem>
              <DetailItem label="Device location">
                {selectedTransaction.deviceInfo.deviceCity},{" "}
                {selectedTransaction.deviceInfo.deviceCountry}
              </DetailItem>

              <DetailItem label="GPS accuracy">
                {selectedTransaction.deviceInfo.accuracyMeters} meters
              </DetailItem>

            </div>
          </div>
          <div className="card p-5">
            <div className="card-heading">
              <div><h2>Geographic journey</h2><p>Location change since previous transaction</p></div>
              <button className="link-btn" onClick={() => setPage("geographic")}>Full analysis <Icon name="arrow" size={14} /></button>
            </div>
          <div className="mt-4">
            <MiniMap
              selectedTransaction={selectedTransaction}
              previousTransaction={previousTransaction}
            />
          </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <div className="card-heading"><div><h2>Impossible-travel check</h2><p>Timestamp and geographic location comparison</p></div></div>
            <div className="feasibility-grid mt-5">
            <div>
              <span>Previous location</span>
              <b>
                {previousTransaction
                  ? `${previousTransaction.merchantInfo.merchantCity}, ${previousTransaction.merchantInfo.merchantCountry}`
                  : "Not available"}
              </b>
              <small>
                {previousTransaction
                  ? new Date(previousTransaction.transactionTimestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "No previous transaction"}
              </small>
            </div>
              <div>
              <span>Current location</span>
              <b>
                {selectedTransaction.merchantInfo.merchantCity},{" "}
                {selectedTransaction.merchantInfo.merchantCountry}
              </b>
              <small>
                {new Date(selectedTransaction.transactionTimestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </small>
            </div>
              <div>
                <span>Geographic distance</span>
                <b>
                  {selectedTransaction.geographicAnalysis
                    ? `${selectedTransaction.geographicAnalysis.geographicDistance.toFixed(1)} km`
                    : "Not evaluated"}
                </b>
                <small>Distance between consecutive transactions</small>
              </div>
              <div>
                <span>Available travel time</span>
                <b>
                  {selectedTransaction.geographicAnalysis
                    ? `${selectedTransaction.geographicAnalysis.availableMinutes.toFixed(1)} minutes`
                    : "Not evaluated"}
                </b>
                <small>Time between consecutive transactions</small>
              </div>
              <div>
                <span>Required travel time</span>
                <b>
                  {selectedTransaction.geographicAnalysis?.requiredTravelMinutes != null
                    ? `${selectedTransaction.geographicAnalysis.requiredTravelMinutes.toFixed(1)} minutes`
                    : "Not available"}
                </b>
                <small>Estimated minimum travel time</small>
              </div>
            <div>
              <span>Travel Possible</span>
              <b
                className={
                  selectedTransaction.geographicAnalysis?.travelPossible === false
                    ? "text-red-600"
                    : "text-green-600"
                }
              >
                {selectedTransaction.geographicAnalysis?.travelPossible === true
                  ? "Yes"
                  : selectedTransaction.geographicAnalysis?.travelPossible === false
                    ? "No"
                    : "Not evaluated"}
              </b>
              <small>Geographic feasibility assessment</small>
            </div>
            </div>
          </div>
          <div className="card p-5">
            <h2 className="text-sm font-extrabold text-slate-900">
              Recommended action
            </h2>

            <p className="mt-3 text-sm text-slate-600">
              {selectedTransaction.geographicAnalysis?.travelPossible === false
                ? "Flag this transaction for manual review and verify the account holder's activity."
                : selectedTransaction.geographicAnalysis?.travelPossible === true
                  ? "No geographic anomaly detected. Continue routine monitoring."
                  : "Additional transaction data is required before assessing travel feasibility."}
            </p>

            <p className="mt-4 text-xs text-slate-400">
              GeoGaurd provides geographic risk assessments.
              Transaction authorization and account management
              are outside the scope of this prototype.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

function Geographic({
  selectedTransaction,
  previousTransaction,
}: {
  selectedTransaction: Transaction | null;
  previousTransaction: Transaction | null;
}) {  return (
    <>
        <div
          className={`threat-banner ${
            selectedTransaction?.geographicAnalysis?.travelPossible === true
              ? "feasible"
              : selectedTransaction?.geographicAnalysis?.travelPossible === false
                ? ""
                : "unevaluated"
          }`}
        >
        <div className="flex items-center gap-4">
          <span><Icon name="route" size={24} /></span>

        <div>
          <h2>
            {selectedTransaction?.geographicAnalysis?.travelPossible === false
              ? "Impossible Travel Detected"
              : selectedTransaction?.geographicAnalysis?.travelPossible === true
                ? "Travel Feasible"
                : "Travel Not Evaluated"}
          </h2>

          <p>
            {selectedTransaction && previousTransaction
              ? `${previousTransaction.merchantInfo.merchantCity} to ${selectedTransaction.merchantInfo.merchantCity} in ${selectedTransaction.geographicAnalysis?.availableMinutes.toFixed(1) ?? "unknown"} minutes. ${
                  selectedTransaction.geographicAnalysis?.travelPossible === false
                    ? "This travel is not physically feasible."
                    : selectedTransaction.geographicAnalysis?.travelPossible === true
                      ? "This travel is geographically feasible."
                      : "Travel feasibility has not been evaluated."
                }`
              : "Select a transaction to view its geographic analysis."}
          </p>
        </div>
        </div>
      <span
        className={`severity ${
          selectedTransaction?.geographicAnalysis?.travelPossible === false
            ? "critical"
            : ""
        }`}
      >
        {selectedTransaction?.geographicAnalysis?.travelPossible === false
          ? "Impossible travel"
          : selectedTransaction?.geographicAnalysis?.travelPossible === true
            ? "Travel feasible"
            : "Not evaluated"}
      </span>

      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.5fr_.75fr]">
        <div className="card overflow-hidden">
          <div className="card-heading px-5 py-4">
            <div><h2>Transaction location path</h2><p>Previous and current transaction coordinates</p></div>
            <span className="select-btn">Street map</span>
          </div>
          <MiniMap
            large
            selectedTransaction={selectedTransaction}
            previousTransaction={previousTransaction}
          />
        </div>
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="text-sm font-extrabold">Travel feasibility</h2>
            <div className="feasibility-grid mt-5">
            <div>
              <span>Previous location</span>
              <b>
                {previousTransaction
                  ? `${previousTransaction.merchantInfo.merchantCity}, ${previousTransaction.merchantInfo.merchantCountry}`
                  : "Not available"}
              </b>
              <small>
                {previousTransaction
                  ? new Date(previousTransaction.transactionTimestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "No previous transaction"}
              </small>
            </div>

            <div>
              <span>Current location</span>
              <b>
                {selectedTransaction
                  ? `${selectedTransaction.merchantInfo.merchantCity}, ${selectedTransaction.merchantInfo.merchantCountry}`
                  : "Not available"}
              </b>
              <small>
                {selectedTransaction
                  ? new Date(selectedTransaction.transactionTimestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "No transaction selected"}
              </small>
            </div>

            <div>
              <span>Geographic distance</span>
              <b>
                {selectedTransaction?.geographicAnalysis
                  ? `${selectedTransaction.geographicAnalysis.geographicDistance.toFixed(1)} km`
                  : "Not available"}
              </b>
              <small>Distance between consecutive transactions</small>
            </div>

              <div>
                <span>Available travel time</span>
                <b>
                  {selectedTransaction?.geographicAnalysis
                    ? `${selectedTransaction.geographicAnalysis.availableMinutes.toFixed(1)} minutes`
                    : "Not available"}
                </b>
                <small>Time between consecutive transactions</small>
              </div>
              <div>
                <span>Required travel time</span>
                <b>
                  {selectedTransaction?.geographicAnalysis?.requiredTravelMinutes != null
                    ? `${selectedTransaction.geographicAnalysis.requiredTravelMinutes.toFixed(1)} minutes`
                    : "Not available"}
                </b>
                <small>Estimated minimum travel time</small>
              </div>
            <div>
              <span>Travel Possible</span>
              <b
                className={
                  selectedTransaction?.geographicAnalysis?.travelPossible === false
                    ? "text-red-600"
                    : "text-green-600"
                }
              >
                {selectedTransaction?.geographicAnalysis?.travelPossible === true
                  ? "Yes"
                  : selectedTransaction?.geographicAnalysis?.travelPossible === false
                    ? "No"
                    : "Not evaluated"}
              </b>
              <small>Geographic feasibility assessment</small>
            </div>
            </div>
          </div>
          <div className="card p-5">

<div className="timeline mt-5">
  <div className="timeline-item safe">
    <i />
    <div>
      <b>
        {previousTransaction
          ? `${previousTransaction.merchantInfo.merchantCity}, ${previousTransaction.merchantInfo.merchantCountry}`
          : "Not available"}
      </b>
      <span>
        {previousTransaction
          ? `${previousTransaction.merchantInfo.merchantName} · $${previousTransaction.amountSpent.toFixed(2)}`
          : "No previous transaction"}
      </span>
      <small>
        {previousTransaction
          ? new Date(previousTransaction.transactionTimestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })
          : "No timestamp available"}
      </small>
    </div>
  </div>

    <div
      className={`timeline-travel ${
        selectedTransaction?.geographicAnalysis?.travelPossible === false
          ? "danger"
          : selectedTransaction?.geographicAnalysis?.travelPossible === true
            ? "feasible"
            : "unevaluated"
      }`}
    >
    <span>
      {selectedTransaction?.geographicAnalysis
        ? `${selectedTransaction.geographicAnalysis.availableMinutes.toFixed(1)} minutes elapsed`
        : "Not available"}
    </span>
    <b>
      {selectedTransaction?.geographicAnalysis
        ? `${selectedTransaction.geographicAnalysis.geographicDistance.toFixed(1)} km`
        : "Not available"}
    </b>
  </div>
      <div
        className={`timeline-item ${
          selectedTransaction?.geographicAnalysis?.travelPossible === false
            ? "danger"
            : selectedTransaction?.geographicAnalysis?.travelPossible === true
              ? "feasible"
              : "unevaluated"
        }`}
      >

        <i />
        <div>
          <b>
            {selectedTransaction
              ? `${selectedTransaction.merchantInfo.merchantCity}, ${selectedTransaction.merchantInfo.merchantCountry}`
              : "Not available"}
          </b>
          <span>
            {selectedTransaction
              ? `${selectedTransaction.merchantInfo.merchantName} · $${selectedTransaction.amountSpent.toFixed(2)}`
              : "No transaction selected"}
          </span>
          <small>
            {selectedTransaction
              ? new Date(selectedTransaction.transactionTimestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "No timestamp available"}
          </small>
        </div>
      </div>
    </div>


            <div className="timeline mt-5">
            </div>
          </div>
          <div className="insight-box"><Icon name="shield" /><div><b>Detection basis</b><span>
  {selectedTransaction?.geographicAnalysis?.travelPossible === false
    ? "The distance between transactions cannot reasonably be traveled within the available time."
    : selectedTransaction?.geographicAnalysis?.travelPossible === true
      ? "The distance between transactions can reasonably be traveled within the available time."
      : "Insufficient information to determine travel feasibility."}
</span></div></div>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(true);
  const [page, setPage] = useState<Page>("dashboard");

const [apiTransactions, setApiTransactions] = useState<Transaction[]>([]);

const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

const activeTransaction =
  selectedTransaction ??
  [...apiTransactions].sort(
    (a, b) =>
      new Date(b.transactionTimestamp).getTime() -
      new Date(a.transactionTimestamp).getTime()
  )[0] ??
  null;

const previousTransaction = selectedTransaction
  ? [...apiTransactions]
      .filter(
        (transaction) =>
          new Date(transaction.transactionTimestamp).getTime() <
          new Date(selectedTransaction.transactionTimestamp).getTime()
      )
      .sort(
        (a, b) =>
          new Date(b.transactionTimestamp).getTime() -
          new Date(a.transactionTimestamp).getTime()
      )[0] ?? null
  : null;

useEffect(() => {
fetch("http://127.0.0.1:3000/api/transactions")
    .then((response) => response.json())
    .then((data) => {
      setApiTransactions(data);
      console.log("API Transactions:", data);
    })
    .catch((error) => {
      console.error("Error fetching transactions:", error);
    });
}, []);

  if (!loggedIn) {
    //console.log("Number of API transactions:", apiTransactions.length);
    return <Login onLogin={() => setLoggedIn(true)} />;
  }

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} onLogout={() => setLoggedIn(false)} />
      <div className="main-column">
        <Header page={page} />
        <main className="content">
          {page === "dashboard" && (<Dashboard setPage={setPage} apiTransactions={apiTransactions} />)}          
          {page === "transactions" && (
            <Transactions
              setPage={setPage}
              apiTransactions={apiTransactions}
              onSelectTransaction={(transaction) => {
                setSelectedTransaction(transaction);
                setPage("details");
              }}
            />
          )}      
          {page === "alerts" && <Alerts setPage={setPage} apiTransactions={apiTransactions} />}
          {page === "details" && (
            <TransactionDetails
              setPage={setPage}
              selectedTransaction={selectedTransaction}
              previousTransaction={previousTransaction}
            />
          )}

        {page === "geographic" && (
          <Geographic
            selectedTransaction={activeTransaction}
            previousTransaction={
              activeTransaction
                ? [...apiTransactions]
                    .filter(
                      (transaction) =>
                        new Date(transaction.transactionTimestamp).getTime() <
                        new Date(activeTransaction.transactionTimestamp).getTime()
                    )
                    .sort(
                      (a, b) =>
                        new Date(b.transactionTimestamp).getTime() -
                        new Date(a.transactionTimestamp).getTime()
                    )[0] ?? null
                : null
            }
          />
        )}
        </main>
      </div>
    </div>
  );
}

