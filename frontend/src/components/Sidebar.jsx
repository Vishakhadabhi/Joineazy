
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Settings,
  ClipboardList,
  LogOut,
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();

  const links = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "My Groups", path: "/groups", icon: Users },
    { name: "Assignments", path: "/assignments", icon: ClipboardList },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="flex min-h-screen w-64 flex-col bg-slate-900 p-5 text-white">
      {/* Logo */}
      <div className="mb-10 flex items-center gap-3">
        <GraduationCap size={32} className="text-blue-400" />
        <h1 className="text-2xl font-bold">Joineazy</h1>
      </div>

      {/* Navigation */}
      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Menu
      </p>

      <nav className="flex-1 space-y-2">
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              <Icon size={20} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="mt-6 border-t border-slate-700 pt-5">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
