import { CheckCircle2, Clock, AlertCircle, Star, TrendingUp, Layers, ListChecks } from 'lucide-react';
import { formatMinutes } from '../utils/scheduleUtils';
import './ProgressDashboard.css';

export default function ProgressDashboard({ stats }) {
  const statusTotal = Math.max(1, stats.total);
  const completedPct = (stats.completed / statusTotal) * 100;
  const overduePct = (stats.overdue / statusTotal) * 100;
  const activePending = Math.max(0, stats.pending - stats.overdue);
  const pendingPct = (activePending / statusTotal) * 100;

  return (
    <div className="progress-dash">
      {/* Top KPI Cards */}
      <div className="progress-kpis">
        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--blue">
            <ListChecks size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Total Scheduled</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--emerald">
            <CheckCircle2 size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--sky">
            <Clock size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--rose">
            <AlertCircle size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Overdue</span>
            <strong>{stats.overdue}</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--indigo">
            <TrendingUp size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Completion Rate</span>
            <strong>{stats.completionRate}%</strong>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__icon accent-icon--amber">
            <Star size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Average Rating</span>
            <strong>{stats.ratingCount > 0 ? `${stats.averageRating} / 5` : '—'}</strong>
          </div>
        </div>

        <div className="kpi-card kpi-card--wide">
          <div className="kpi-card__icon accent-icon--navy">
            <Clock size={20} aria-hidden="true" />
          </div>
          <div>
            <span>Total Learning Time (Completed)</span>
            <strong>{formatMinutes(stats.completedMinutes)}</strong>
            <small>of {formatMinutes(stats.totalMinutes)} scheduled</small>
          </div>
        </div>
      </div>

      {/* Overall Completion Bar + Status Chart */}
      <div className="progress-panels">
        <div className="progress-panel">
          <div className="progress-panel__header">
            <h3>Overall Completion Progress</h3>
            <span className="progress-panel__pct">{stats.completionRate}%</span>
          </div>
          <div className="progress-track-lg" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill-lg" style={{ width: `${stats.completionRate}%` }} />
          </div>
          <p className="progress-panel__hint">
            {stats.completed} of {stats.total} scheduled tasks completed manually.
          </p>

          <h4 className="chart-subtitle">Task Status Breakdown</h4>
          <div className="stacked-bar" aria-label="Status distribution bar">
            {stats.completed > 0 && (
              <div
                className="stacked-bar__seg stacked-bar__seg--completed"
                style={{ width: `${completedPct}%` }}
                title={`Completed: ${stats.completed}`}
              />
            )}
            {activePending > 0 && (
              <div
                className="stacked-bar__seg stacked-bar__seg--pending"
                style={{ width: `${pendingPct}%` }}
                title={`Pending: ${activePending}`}
              />
            )}
            {stats.overdue > 0 && (
              <div
                className="stacked-bar__seg stacked-bar__seg--overdue"
                style={{ width: `${overduePct}%` }}
                title={`Overdue: ${stats.overdue}`}
              />
            )}
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-dot legend-dot--completed" />
              Completed ({stats.completed})
            </span>
            <span>
              <i className="legend-dot legend-dot--pending" />
              Pending ({activePending})
            </span>
            <span>
              <i className="legend-dot legend-dot--overdue" />
              Overdue ({stats.overdue})
            </span>
          </div>
        </div>

        {/* Category-wise Progress */}
        <div className="progress-panel">
          <div className="progress-panel__header">
            <h3>
              <Layers size={17} aria-hidden="true" />
              Category-wise Progress
            </h3>
          </div>

          {stats.categoryBreakdown.length === 0 ? (
            <p className="progress-empty">
              Schedule tasks from any category to see your live learning breakdown here.
            </p>
          ) : (
            <ul className="cat-progress-list">
              {stats.categoryBreakdown.map((cat) => (
                <li key={cat.slug} className="cat-progress-item">
                  <div className="cat-progress-item__top">
                    <strong>{cat.name}</strong>
                    <span>
                      {cat.completed}/{cat.total} ({cat.percent}%)
                    </span>
                  </div>
                  <div className="progress-track-sm">
                    <div
                      className={`progress-fill-sm progress-fill-sm--${cat.accent}`}
                      style={{ width: `${cat.percent}%` }}
                    />
                  </div>
                  <small>{formatMinutes(cat.minutes)} completed</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
