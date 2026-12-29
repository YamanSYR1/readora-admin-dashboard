import { Link, NavLink } from "react-router-dom";
import Icon from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { ROUTES } from "@/constants/routes";
import { cx } from "@/utils/classNames";
import { useAuth } from "@/context/AuthContext";
import "./Sidebar.css";
//ازرار التحجكم تبع السايد بار الخمسة
const NAV_ITEMS = [
  { to: ROUTES.dashboard, label: "Dashboard", icon: "home", end: true },
  { to: ROUTES.books, label: "Books", icon: "book" },
  { to: ROUTES.orders, label: "Orders", icon: "package" },
  { to: ROUTES.categories, label: "Categories", icon: "tag" },
  { to: ROUTES.reports, label: "Reports", icon: "barChart" },
];

export default function Sidebar({ open, onNavigate }) {
  const { logout } = useAuth();

  return (
    <>
      <div
        className={cx("sidebar-overlay", open && "sidebar-overlay--visible")}
        onClick={onNavigate}
        aria-hidden="true"
      />

      <aside className={cx("sidebar", open && "sidebar--open")}>
        <Link
          to={ROUTES.dashboard}
          className="sidebar__brand"
          aria-label="Readora dashboard"
        >
          <Logo size={34} />
        </Link>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cx("sidebar__link", isActive && "sidebar__link--active")
              }
            >
              <Icon name={item.icon} size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="sidebar__link sidebar__logout"
          onClick={logout}
        >
          <Icon name="logout" size={20} />
          <span>Sign out</span>
        </button>
      </aside>
    </>
  );
}
