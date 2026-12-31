import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CalendarDays,
  BarChart3,
  ListTodo,
  Plus,
  Search,
  X,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { useSchedule } from '../context/ScheduleContext';
import { MAIN_CATEGORIES } from '../data/categories';
import { getTodayISO, getDisplayStatus } from '../utils/scheduleUtils';
import TaskCard from '../components/TaskCard';
import CalendarView from '../components/CalendarView';
import ProgressDashboard from '../components/ProgressDashboard';
import EmptyState from '../components/EmptyState';
import './SchedulePage.css';

const TASK_SECTIONS = [
  { id: 'today', label: "Today's Tasks" },
  { id: 'upcoming', label: 'Upcoming Tasks' },
  { id: 'pending', label: 'Pending Tasks' },
  { id: 'overdue', label: 'Overdue Tasks' },
  { id: 'completed', label: 'Completed Tasks' },
  { id: 'all', label: 'All Tasks' },
];

export default function SchedulePage() {
  const { tasks, stats, openCustomSchedule } = useSchedule();
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'calendar' | 'progress'
  const [section, setSection] = useState('all');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const todayISO = getTodayISO();

  const sectionCounts = useMemo(
    () => ({
      today: stats.today,
      upcoming: stats.upcoming,
      pending: stats.pending,
      overdue: stats.overdue,
      completed: stats.completed,
      all: stats.total,
    }),
    [stats]
  );

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => {
        const displayStatus = getDisplayStatus(t);

        // Section filter
        if (section === 'today') {
          if (displayStatus === 'completed' || t.scheduledDate !== todayISO) return false;
        } else if (section === 'upcoming') {
          if (displayStatus === 'completed' || !(t.scheduledDate > todayISO)) return false;
        } else if (section === 'pending') {
          if (displayStatus === 'completed') return false;
        } else if (section === 'overdue') {
          if (displayStatus !== 'overdue') return false;
        } else if (section === 'completed') {
          if (displayStatus !== 'completed') return false;
        }

        if (categoryFilter !== 'all' && t.categorySlug !== categoryFilter) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        if (statusFilter !== 'all' && displayStatus !== statusFilter) return false;
        if (dateFilter && t.scheduledDate !== dateFilter) return false;

        if (q) {
          const haystack = [
            t.title,
            t.platformName,
            t.topic,
            t.target,
            t.categoryName,
            t.subcategoryName,
            t.notes,
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        const da = a.scheduledDate || '9999-99-99';
        const db = b.scheduledDate || '9999-99-99';
        if (da !== db) return da.localeCompare(db);
        return (a.startTime || '').localeCompare(b.startTime || '');
      });
  }, [tasks, section, categoryFilter, priorityFilter, statusFilter, dateFilter, query, todayISO]);

  const hasFilters =
    query.trim() !== '' ||
    categoryFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all' ||
    dateFilter !== '';

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setDateFilter('');
  };

  return (
    <div className="schedule-page page-enter">
      <header className="page-header">
        <div className="page-header__text">
          <span className="page-header__eyebrow">
            <CalendarClock size={14} aria-hidden="true" />
            Learning &amp; Task Planner
          </span>
          <h1 className="page-header__title">My Schedule</h1>
          <p className="page-header__subtitle">
            Plan daily learning sessions, open platforms directly, confirm completions manually,
            rate your progress, and track streaks—all saved locally.
          </p>
        </div>

        <div className="portal-header-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openCustomSchedule(todayISO)}
          >
            <Plus size={16} aria-hidden="true" />
            New Custom Task
          </button>
          <Link to="/" className="btn btn-outline">
            Browse Platforms
          </Link>
        </div>
      </header>

      {/* Summary Bar */}
      <div className="portal-info-bar">
        <div className="portal-info-bar__stat">
          <strong>{stats.today}</strong> today · <strong>{stats.pending}</strong> pending ·{' '}
          <strong>{stats.overdue}</strong> overdue · <strong>{stats.completed}</strong> completed (
          <strong>{stats.completionRate}%</strong>)
        </div>
        <div className="portal-info-bar__note">
          <ShieldCheck size={16} aria-hidden="true" />
          Tasks, ratings &amp; reviews persist via LocalStorage
        </div>
      </div>

      {/* Main View Switcher Tabs */}
      <div className="schedule-main-tabs" role="tablist" aria-label="Schedule views">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tasks'}
          className={`schedule-main-tab ${activeTab === 'tasks' ? 'schedule-main-tab--active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          <ListTodo size={17} aria-hidden="true" />
          Tasks ({stats.total})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'calendar'}
          className={`schedule-main-tab ${
            activeTab === 'calendar' ? 'schedule-main-tab--active' : ''
          }`}
          onClick={() => setActiveTab('calendar')}
        >
          <CalendarDays size={17} aria-hidden="true" />
          Calendar View
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'progress'}
          className={`schedule-main-tab ${
            activeTab === 'progress' ? 'schedule-main-tab--active' : ''
          }`}
          onClick={() => setActiveTab('progress')}
        >
          <BarChart3 size={17} aria-hidden="true" />
          Progress Dashboard
        </button>
      </div>

      {/* View Content */}
      {activeTab === 'calendar' ? (
        <CalendarView tasks={tasks} />
      ) : activeTab === 'progress' ? (
        <ProgressDashboard stats={stats} />
      ) : (
        <>
          {/* Section Sub-tabs */}
          <div className="section-pills" role="group" aria-label="Task sections">
            {TASK_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                className={`category-pill ${section === sec.id ? 'category-pill--active' : ''}`}
                onClick={() => setSection(sec.id)}
                aria-pressed={section === sec.id}
              >
                <span>{sec.label}</span>
                <span className="category-pill__count">{sectionCounts[sec.id]}</span>
              </button>
            ))}
          </div>

          {/* Search & Filters */}
          <section className="schedule-filters" aria-label="Filter scheduled tasks">
            <div className="search-field schedule-filters__search">
              <label htmlFor="schedule-search" className="sr-only">
                Search scheduled tasks
              </label>
              <Search size={18} className="search-field__icon" aria-hidden="true" />
              <input
                id="schedule-search"
                type="search"
                className="search-field__input"
                placeholder="Search by task title, platform, topic, or target..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="schedule-filters__row">
              <select
                aria-label="Filter by category"
                className="filter-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="custom">Custom / General</option>
                {MAIN_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.number}. {cat.shortName}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by priority"
                className="filter-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>

              <select
                aria-label="Filter by status"
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="completed">Completed</option>
              </select>

              <input
                type="date"
                aria-label="Filter by date"
                className="filter-select"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />

              {hasFilters && (
                <button type="button" className="btn-reset" onClick={resetFilters}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </section>

          {/* Task Cards Grid */}
          {tasks.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No tasks scheduled yet"
              description="Click the “Schedule” button on any platform card across all 10 categories, or create a custom learning task right here."
              actions={
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openCustomSchedule(todayISO)}
                  >
                    <Plus size={16} aria-hidden="true" />
                    Create Custom Task
                  </button>
                  <Link to="/" className="btn btn-outline">
                    Explore 10 Categories
                  </Link>
                </>
              }
            />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No tasks in this view"
              description="No scheduled tasks match the selected section or filters."
              actions={
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setSection('all');
                    resetFilters();
                  }}
                >
                  Show All Tasks
                </button>
              }
            />
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
