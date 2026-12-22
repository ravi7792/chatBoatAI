import {
  Search,
  MessageSquarePlus,
  Library,
  Bot,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowUpRight,
  LogOut,
} from "lucide-react";

const navItems = [
  [Search, "Search"],
  [MessageSquarePlus, "New Chat"],
  [Library, "Library"],
  [Bot, "My GPTs"],
  [FolderKanban, "Projects"],
];

const historyItems = [
  "Fitness plan with Trainer",
  "Star or pin icon to mark new",
  "Favorite horoscope readings",
  "Random input clarification",
];

export default function Nav({ isSidebarOpen, onToggleSidebar, onLogout }) {
  return (
    <aside className={`sidebar ${isSidebarOpen ? "" : "collapsed"}`}>
      <div className="brand">
        <span className="brand-mark">◆</span>
        {isSidebarOpen && <span>CHRIMP AI</span>}
        <button
          className="icon-button sidebar-toggle"
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
          onClick={onToggleSidebar}
        >
          {isSidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>
      </div>

      <nav className="primary-nav" aria-label="Primary">
        {navItems.map(([Icon, label]) => (
          <button className={`nav-item ${label === "New Chat" ? "active" : ""}`} key={label}>
            <span className="nav-icon"><Icon size={18} strokeWidth={1.8} /></span>
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="history">
        <div className="history-title">
          <span>Chat History</span>
          <button aria-label="Expand history"><ArrowUpRight size={14} /></button>
        </div>
        {historyItems.map((item) => (
          <button className="history-item" key={item}><ArrowUpRight size={12} />{item}</button>
        ))}
      </div>
      <button className="logout-button" type="button" onClick={onLogout} aria-label="Log out">
        <LogOut size={18} />
        {isSidebarOpen && <span>Log out</span>}
      </button>
    </aside>
  );
}
