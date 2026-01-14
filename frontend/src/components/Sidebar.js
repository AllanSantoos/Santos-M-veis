import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, History, BarChart3, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const menuItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/historico", label: "Histórico", icon: History },
  { path: "/graficos", label: "Gráficos", icon: BarChart3 },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="h-screen w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 sticky top-0">
      <div className="p-6 border-b border-slate-800">
        <div className="flex flex-col items-center justify-center py-4">
          <h1 className="text-3xl font-black text-yellow-400" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
            Santos
          </h1>
          <h2 className="text-2xl font-black text-yellow-400" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
            Móveis
          </h2>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              data-testid={`menu-${item.label.toLowerCase()}`}
              className={cn(
                "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors",
                isActive
                  ? "bg-yellow-400 text-slate-900 hover:bg-yellow-500 font-bold shadow-md"
                  : "hover:bg-slate-800 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-800">
        <p className="text-xs text-slate-500 text-center">
          Sistema de Vendas v1.0
        </p>
      </div>
    </aside>
  );
}