import { NavLink } from 'react-router';
import {
  dashboardNavigation,
  settingsNavigationItem,
  type DashboardNavigationItem,
} from '../../config/dashboard-navigation';
import { cn } from '../../lib/utils';

type DashboardNavProps = {
  onNavigate?: () => void;
};

type DashboardNavItemProps = {
  item: DashboardNavigationItem;
  onNavigate?: () => void;
};

function DashboardNavItem({ item, onNavigate }: DashboardNavItemProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition duration-200',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
          isActive
            ? 'bg-brand-50 text-brand-700 shadow-sm shadow-brand-100/60'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950',
        )
      }
    >
      <Icon className="size-5 shrink-0" />
      <span>{item.label}</span>
    </NavLink>
  );
}

export function DashboardNav({ onNavigate }: DashboardNavProps) {
  return (
    <nav aria-label="Workspace navigation" className="space-y-1">
      {dashboardNavigation.map((item) => (
        <DashboardNavItem
          key={item.to}
          item={item}
          onNavigate={onNavigate}
        />
      ))}

      <div className="my-5 border-t border-slate-200" />

      <DashboardNavItem
        item={settingsNavigationItem}
        onNavigate={onNavigate}
      />
    </nav>
  );
}
