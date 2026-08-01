import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import { OfficerAppShell } from "../components/OfficerAppShell";

function todayLabel(): string {
  const now = new Date();
  const date = now.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const weekday = now.toLocaleDateString(undefined, { weekday: "long" });
  return `${date} | ${weekday}`;
}

/* ── Inline SVG icons (dashboard content only) ───────────────────────────── */
function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3" />
      <path d="M9 12h6M9 16h6" />
    </svg>
  );
}
function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
      <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}
function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function ArrowUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="6 11 12 5 18 11" />
    </svg>
  );
}
function ArrowDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="18 13 12 19 6 13" />
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function PlusSquareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="12" y1="8" x2="12" y2="16" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  );
}
function CheckShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function FileBarChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="9" y1="17" x2="9" y2="13" />
      <line x1="12" y1="17" x2="12" y2="11" />
      <line x1="15" y1="17" x2="15" y2="15" />
    </svg>
  );
}
function ReceiptIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 2h16v20l-3-2-2 2-2-2-2 2-2-2-2 2-3-2Z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="16" y2="11" />
    </svg>
  );
}
function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z" />
    </svg>
  );
}
function MapPinCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

const STAT_CARDS = [
  { id: "pending-assessments", label: "Pending Assessments", value: "128", delta: "12%", direction: "up" as const, Icon: ClipboardIcon },
  { id: "collections-verify", label: "Collections to Verify", value: "86", delta: "8%", direction: "down" as const, Icon: CheckShieldIcon },
  { id: "open-grievances", label: "Open Grievances", value: "24", delta: "5%", direction: "up" as const, Icon: HeadsetIcon },
  { id: "receipts-processed", label: "Receipts Processed", value: "1,245", delta: "18%", direction: "up" as const, Icon: ReceiptIcon },
];

const COLLECTION_SERIES: { label: string; collected: number; target: number }[] = [
  { label: "May 1", collected: 3, target: 6 },
  { label: "May 3", collected: 7, target: 11 },
  { label: "May 5", collected: 12, target: 17 },
  { label: "May 7", collected: 17, target: 23 },
  { label: "May 9", collected: 23, target: 29 },
  { label: "May 11", collected: 29, target: 36 },
  { label: "May 13", collected: 36, target: 43 },
  { label: "May 15", collected: 44, target: 50 },
];
const COLLECTION_AXIS_LABELS = ["May 1", "May 4", "May 7", "May 10", "May 13", "May 15"];
const COLLECTION_Y_MAX = 50;

const ASSESSMENT_STATUS = [
  { id: "completed", label: "Completed", value: 1245, pct: 50.7, color: "#059669" },
  { id: "pending", label: "Pending", value: 842, pct: 34.3, color: "#d97706" },
  { id: "in-progress", label: "In Progress", value: 271, pct: 11.0, color: "#2563eb" },
  { id: "rejected", label: "Rejected", value: 100, pct: 4.0, color: "#dc2626" },
];
const ASSESSMENT_TOTAL = ASSESSMENT_STATUS.reduce((sum, s) => sum + s.value, 0);

const QUICK_ACTIONS = [
  { id: "create-assessment", label: "Create Assessment", route: "/map", Icon: PlusSquareIcon },
  { id: "verify-receipt", label: "Verify Receipt", route: "/layer-review", Icon: CheckShieldIcon },
  { id: "search-property", label: "Search Property", route: "/datasets", Icon: SearchIcon },
  { id: "generate-report", label: "Generate Report", route: "/analytics", Icon: FileBarChartIcon },
];

type ActivityStatus = "Completed" | "Pending" | "In Progress";

const RECENT_ACTIVITY: {
  propertyId: string;
  owner: string;
  service: string;
  status: ActivityStatus;
  date: string;
}[] = [
  { propertyId: "PTC-2025-000123", owner: "Rahul Sharma / Ward 12", service: "Property Assessment", status: "Completed", date: "May 15, 2025 10:15 AM" },
  { propertyId: "PTC-2025-000122", owner: "Anita Verma / Ward 08", service: "Receipt Verification", status: "Pending", date: "May 15, 2025 09:42 AM" },
  { propertyId: "PTC-2025-000121", owner: "Kumar & Sons / Ward 03", service: "Tax Collection", status: "Completed", date: "May 15, 2025 09:20 AM" },
  { propertyId: "PTC-2025-000120", owner: "Meera Patel / Ward 15", service: "Property Assessment", status: "In Progress", date: "May 15, 2025 08:55 AM" },
  { propertyId: "PTC-2025-000119", owner: "Sharma Residency / Ward 07", service: "Grievance Registration", status: "Pending", date: "May 15, 2025 08:30 AM" },
];

const PENDING_TASKS = [
  { id: "assessments-approval", label: "Assessments Awaiting Approval", count: 42, Icon: ClipboardIcon },
  { id: "receipts-verification", label: "Receipts Awaiting Verification", count: 86, Icon: ReceiptIcon },
  { id: "grievances-response", label: "Grievances Awaiting Response", count: 24, Icon: HeadsetIcon },
  { id: "documents-review", label: "Documents Pending Review", count: 31, Icon: FolderIcon },
  { id: "field-verification", label: "Field Verification Pending", count: 17, Icon: MapPinCheckIcon },
];

/* ── Collection Overview chart (hand-drawn SVG, no chart library) ───────── */
function CollectionOverviewChart() {
  const width = 700;
  const height = 260;
  const padLeft = 46;
  const padRight = 8;
  const padTop = 10;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yTicks = [0, 10, 20, 30, 40, 50];
  const xFor = (i: number) => padLeft + (plotW / (COLLECTION_SERIES.length - 1)) * i;
  const yFor = (value: number) => padTop + plotH - (value / COLLECTION_Y_MAX) * plotH;

  const barWidth = 22;
  const linePoints = COLLECTION_SERIES.map((d, i) => `${xFor(i)},${yFor(d.target)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="od-chart" role="img" aria-label="Collection overview: collections versus target, May 1 to May 15">
      {yTicks.map((tick) => (
        <g key={tick}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={yFor(tick)}
            y2={yFor(tick)}
            className="od-chart__gridline"
          />
          <text x={padLeft - 10} y={yFor(tick) + 4} className="od-chart__axis-label" textAnchor="end">
            {`₹${tick}L`}
          </text>
        </g>
      ))}

      {COLLECTION_SERIES.map((d, i) => (
        <rect
          key={d.label}
          x={xFor(i) - barWidth / 2}
          y={yFor(d.collected)}
          width={barWidth}
          height={plotH + padTop - yFor(d.collected)}
          rx={3}
          className="od-chart__bar"
        />
      ))}

      <polyline points={linePoints} className="od-chart__line" fill="none" />
      {COLLECTION_SERIES.map((d, i) => (
        <circle key={d.label} cx={xFor(i)} cy={yFor(d.target)} r={3.5} className="od-chart__dot" />
      ))}

      {COLLECTION_AXIS_LABELS.map((label, i) => {
        const x = padLeft + (plotW / (COLLECTION_AXIS_LABELS.length - 1)) * i;
        return (
          <text key={label} x={x} y={height - 8} className="od-chart__axis-label" textAnchor="middle">
            {label}
          </text>
        );
      })}
    </svg>
  );
}

/* ── Assessment Status donut chart ───────────────────────────────────────── */
function AssessmentStatusDonut() {
  const size = 190;
  const strokeWidth = 26;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  let cumulative = 0;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="od-donut" role="img" aria-label="Assessment status breakdown">
      {ASSESSMENT_STATUS.map((segment) => {
        const dash = (segment.pct / 100) * circumference;
        const offset = circumference - (cumulative / 100) * circumference;
        cumulative += segment.pct;
        return (
          <circle
            key={segment.id}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        );
      })}
      <text x={size / 2} y={size / 2 - 8} textAnchor="middle" className="od-donut__total-label">Total</text>
      <text x={size / 2} y={size / 2 + 16} textAnchor="middle" className="od-donut__total-value">
        {ASSESSMENT_TOTAL.toLocaleString("en-IN")}
      </text>
    </svg>
  );
}

/* ── Component ─────────────────────────────────────────────────────────── */
export default function OfficerDashboardView() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "Officer";

  return (
    <OfficerAppShell activeNavId="dashboard">
      <div className="od-page-head">
        <div>
          <h1 className="od-page-head__title">Officer Dashboard</h1>
          <p className="od-page-head__subtitle">Welcome back, {firstName}. Here&apos;s what&apos;s happening today.</p>
        </div>
        <div className="od-page-head__date">
          <CalendarIcon />
          <span>{todayLabel()}</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="od-stat-grid" role="region" aria-label="Key metrics">
        {STAT_CARDS.map(({ id, label, value, delta, direction, Icon }) => (
          <div key={id} className="od-stat-card">
            <span className="od-stat-card__icon"><Icon /></span>
            <div className="od-stat-card__body">
              <p className="od-stat-card__label">{label}</p>
              <p className="od-stat-card__value">{value}</p>
              <p className={`od-stat-card__delta od-stat-card__delta--${direction}`}>
                {direction === "up" ? <ArrowUpIcon /> : <ArrowDownIcon />}
                <span>{delta} from yesterday</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Collection Overview + Assessment Status + Quick Actions */}
      <div className="od-row od-row--three">
        <section className="od-card od-card--chart">
          <div className="od-card__head">
            <h2 className="od-card__title">Collection Overview</h2>
            <span className="od-select">This Month <ChevronDownIcon /></span>
          </div>
          <div className="od-chart-legend">
            <span><i className="od-chart-legend__swatch od-chart-legend__swatch--bar" />Collections (&#8377;)</span>
            <span><i className="od-chart-legend__swatch od-chart-legend__swatch--line" />Target (&#8377;)</span>
          </div>
          <CollectionOverviewChart />
          <div className="od-chart-summary">
            <div>
              <p className="od-chart-summary__label">Total Collected</p>
              <p className="od-chart-summary__value">&#8377;2,48,75,000</p>
            </div>
            <div>
              <p className="od-chart-summary__label">Collection Target</p>
              <p className="od-chart-summary__value">&#8377;3,50,00,000</p>
            </div>
            <div>
              <p className="od-chart-summary__label">Achievement</p>
              <p className="od-chart-summary__value od-chart-summary__value--accent">71.07%</p>
            </div>
            <div>
              <p className="od-chart-summary__label">Balance</p>
              <p className="od-chart-summary__value">&#8377;1,01,25,000</p>
            </div>
          </div>
        </section>

        <section className="od-card od-card--donut">
          <div className="od-card__head">
            <h2 className="od-card__title">Assessment Status</h2>
          </div>
          <div className="od-donut-wrap">
            <AssessmentStatusDonut />
            <ul className="od-donut-legend">
              {ASSESSMENT_STATUS.map((segment) => (
                <li key={segment.id}>
                  <i className="od-donut-legend__swatch" style={{ background: segment.color }} />
                  <span className="od-donut-legend__label">{segment.label}<br /><b>{segment.value.toLocaleString("en-IN")}</b> ({segment.pct.toFixed(1)}%)</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="od-card__footnote">Last updated: 10:30 AM</p>
        </section>

        <section className="od-card od-card--actions">
          <div className="od-card__head">
            <h2 className="od-card__title">Quick Actions</h2>
          </div>
          <div className="od-quick-actions">
            {QUICK_ACTIONS.map(({ id, label, route, Icon }) => (
              <Link key={id} to={route} className="od-quick-action" data-testid={`quick-action-${id}`}>
                <span className="od-quick-action__icon"><Icon /></span>
                <span className="od-quick-action__label">{label}</span>
                <span className="od-quick-action__chevron"><ChevronRightIcon /></span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Activity + Pending Tasks */}
      <div className="od-row od-row--two">
        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title">Recent Activity</h2>
            <Link to="/activity" className="od-view-all">View All</Link>
          </div>
          <div className="od-table-wrap">
            <table className="od-table">
              <thead>
                <tr>
                  <th>Property ID</th>
                  <th>Owner / Area</th>
                  <th>Service Type</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {RECENT_ACTIVITY.map((row) => (
                  <tr key={row.propertyId}>
                    <td><Link to="/datasets" className="od-table__link">{row.propertyId}</Link></td>
                    <td>{row.owner}</td>
                    <td>{row.service}</td>
                    <td>
                      <span className={`od-badge od-badge--${row.status.toLowerCase().replace(/\s+/g, "-")}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="od-table__muted">{row.date}</td>
                    <td>
                      <button type="button" className="od-table__eye" aria-label={`View ${row.propertyId}`}>
                        <EyeIcon />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title">Pending Tasks</h2>
            <Link to="/tasks" className="od-view-all">View All</Link>
          </div>
          <ul className="od-task-list">
            {PENDING_TASKS.map(({ id, label, count, Icon }) => (
              <li key={id}>
                <span className="od-task-list__icon"><Icon /></span>
                <span className="od-task-list__label">{label}</span>
                <span className="od-task-list__count">{count}</span>
                <span className="od-task-list__chevron"><ChevronRightIcon /></span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="od-footer">
        <p>&copy; 2025 Property Tax Collection System. All rights reserved.</p>
        <nav aria-label="Footer links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Use</a>
          <a href="#accessibility">Accessibility</a>
        </nav>
      </footer>
    </OfficerAppShell>
  );
}
