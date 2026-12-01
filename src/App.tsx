import { useCallback, useEffect, useState } from "react";
import {
  Layers3,
  LayoutGrid,
  Package,
  ChartNoAxesCombined,
  Bot,
  Users,
  LogOut,
  ChevronRight,
  Plus,
  Search,
  ShieldCheck,
  Menu,
  X,
  CheckCircle2,
  Warehouse as WarehouseIcon,
  AlertCircle,
  Eye,
  Radio,
} from "lucide-react";
import { request, ApiError } from "./api";
import type { Warehouse, User, Page, Location } from "./types";
import { Badge } from "./components/ui";
import { WarehousePage } from "./pages/Warehouse";

import { Login } from "./pages/Login";
import { Stats } from "./components/Stats";
import { Inventory } from "./pages/Inventory";
import { LoadDialog, UnloadDialog } from "./components/PalletDialogs";
import { AnalyticsPage } from "./pages/Analytics";
import { ShuttlePage } from "./pages/Shuttle";
import { UsersPage } from "./pages/Users";

const titles: Record<Page, { title: string; subtitle: string }> = {
  warehouse: {
    title: "Warehouse overview",
    subtitle: "A clear view of your floor. Every pallet, every location.",
  },
  inventory: {
    title: "Pallet inventory",
    subtitle: "Inspect the goods currently stored in your warehouse.",
  },
  analytics: {
    title: "Occupancy insights",
    subtitle: "Understand capacity and inspect the last seven days.",
  },
  shuttle: {
    title: "Shuttle status",
    subtitle: "Your warehouse shuttle, at a glance.",
  },
  users: {
    title: "Team & access",
    subtitle: "Manage who can inspect and operate your warehouse.",
  },
};
const navigation = [
  { id: "warehouse", label: "Warehouse map", icon: LayoutGrid },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "analytics", label: "Insights", icon: ChartNoAxesCombined },
  { id: "shuttle", label: "Shuttle", icon: Bot },
  { id: "users", label: "Team & access", icon: Users },
] as const;

export default function App() {
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem("stackline-token"),
  );
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<Warehouse | null>(null);
  const [page, setPage] = useState<Page>("warehouse");
  const [selected, setSelected] = useState<string | null>(null);
  const [modal, setModal] = useState<"load" | "unload" | null>(null);
  const [unloadTarget, setUnloadTarget] = useState<Location | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [menu, setMenu] = useState(false);
  const [query, setQuery] = useState("");
  const logoutLocal = useCallback(() => {
    sessionStorage.removeItem("stackline-token");
    setToken(null);
    setUser(null);
    setData(null);
    setPage("warehouse");
    setModal(null);
    setSelected(null);
  }, []);
  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const result = await request<Warehouse>("/warehouse/", token);
      setData(result);
      setUser(result.user);
      setError("");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        logoutLocal();
        setToast("Your session ended. Please sign in again.");
      } else setError((e as Error).message);
    }
  }, [token, logoutLocal]);
  useEffect(() => {
    if (!token) return;
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;
    const poll = async () => {
      await refresh();
      if (active) timeout = setTimeout(poll, 3000);
    };
    void poll();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [token, refresh]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 6000);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (
      user &&
      ((page === "analytics" && user.role === "technician") ||
        (page === "users" && user.role !== "admin"))
    )
      setPage("warehouse");
  }, [user, page]);
  const canOperate = user?.role === "admin" || user?.role === "technician";
  const location = data?.locations.find((item) => item.code === selected);
  const signOut = async () => {
    try {
      await request("/auth/logout/", token, { method: "POST" });
      logoutLocal();
    } catch (e) {
      setToast(`Could not end the server session. ${(e as Error).message}`);
    }
  };
  const go = (next: Page) => {
    setPage(next);
    setMenu(false);
    setQuery("");
  };
  if (!token)
    return (
      <>
        <Login
          onLogin={(key, who) => {
            sessionStorage.setItem("stackline-token", key);
            setUser(who);
            setToken(key);
            setError("");
          }}
        />
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </>
    );
  if (!data || !user)
    return (
      <div className="loading-page">
        <Layers3 size={36} />
        <h2>Opening your warehouse</h2>
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button className="button primary" onClick={refresh}>
              Try again
            </button>
            <button className="button ghost" onClick={logoutLocal}>
              Back to sign in
            </button>
          </>
        ) : (
          <p>Connecting to the warehouse service…</p>
        )}
      </div>
    );
  return (
    <div className="app-shell">
      {menu && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        />
      )}
      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <a
          href="#warehouse"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            go("warehouse");
          }}
        >
          <span className="brand-symbol">
            <Layers3 size={25} />
          </span>
          <span>
            stackline<span className="brand-period">.</span>
            <small>WAREHOUSE CONTROL</small>
          </span>
        </a>
        <div className="workspace">
          <span className="workspace-icon">
            <WarehouseIcon size={20} />
          </span>
          <div>
            <strong>Main warehouse</strong>
            <small>Facility 01 · 24 locations</small>
          </div>
          <ChevronRight size={15} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navigation
            .filter(
              (item) => item.id !== "analytics" || user.role !== "technician",
            )
            .filter((item) => item.id !== "users" || user.role === "admin")
            .map((item) => (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? "active" : ""}`}
                onClick={() => go(item.id)}
                aria-current={page === item.id ? "page" : undefined}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
                {item.id === "inventory" && (
                  <span className="nav-count">{data.occupied}</span>
                )}
              </button>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <ShieldCheck size={21} />
            <strong>Built for a clear floor</strong>
            <p>One workspace for your inventory and operations.</p>
          </div>
          <div className="profile">
            <span className="avatar">
              {(user.first_name || user.username).slice(0, 2).toUpperCase()}
            </span>
            <div>
              <strong>{user.first_name || user.username}</strong>
              <small>{user.role}</small>
            </div>
            <button
              className="icon-button"
              aria-label="Sign out"
              title="Sign out"
              onClick={signOut}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <button
            className="icon-button mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMenu(true)}
          >
            <Menu size={22} />
          </button>
          <div className="breadcrumb">
            Workspace <ChevronRight size={14} />
            <strong>
              {navigation.find((item) => item.id === page)?.label}
            </strong>
          </div>
          <div className="topbar-right">
            <span className={`live-label ${error ? "offline" : ""}`}>
              <Radio size={14} />
              {error ? "Connection interrupted" : "Live warehouse"}
            </span>
            <span className="topbar-date">
              {new Date().toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">FACILITY 01 / OPERATIONS</div>
              <h1>{titles[page].title}</h1>
              <p>{titles[page].subtitle}</p>
            </div>
            <div className="heading-actions">
              {user.role === "auditor" && (
                <Badge tone="blue">
                  <Eye size={14} /> Read-only access
                </Badge>
              )}
              {canOperate && (page === "warehouse" || page === "inventory") && (
                <button
                  className="button primary"
                  onClick={() => setModal("load")}
                >
                  <Plus size={18} />
                  Load pallet
                </button>
              )}
            </div>
          </div>
          {error && (
            <div className="error-banner" role="alert">
              <AlertCircle size={18} />
              <span>{error} Displayed data may be out of date.</span>
              <button onClick={refresh}>Retry</button>
            </div>
          )}
          {page === "warehouse" && (
            <WarehousePage
              data={data}
              selected={selected}
              canOperate={canOperate}
              onSelect={setSelected}
              onLoad={() => setModal("load")}
              onUnload={(target) => {
                setUnloadTarget(target);
                setModal("unload");
              }}
              onShuttle={() => go("shuttle")}
              onRefresh={refresh}
            />
          )}
          {page === "inventory" && (
            <>
              <Stats data={data} />
              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>
                      Stored pallets <Badge>{data.occupied}</Badge>
                    </h2>
                    <p>
                      Current stock · unloaded pallets remain in movement
                      history.
                    </p>
                  </div>
                  <label className="search-field">
                    <Search size={17} />
                    <input
                      aria-label="Search inventory"
                      placeholder="Search pallets, products, locations…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                </div>
                <Inventory
                  locations={data.locations}
                  query={query}
                  onSelect={(code) => {
                    setSelected(code);
                    go("warehouse");
                  }}
                />
              </section>
            </>
          )}
          {page === "analytics" && <AnalyticsPage token={token} data={data} />}
          {page === "shuttle" && <ShuttlePage data={data} />}
          {page === "users" && <UsersPage token={token} onMessage={setToast} />}
          <footer className="page-footer">
            <span>Stackline · Warehouse control</span>
            <span>
              {error
                ? "Updates interrupted"
                : `Synced ${new Date(data.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`}{" "}
              <span className="footer-dot">·</span> Updates every 3 seconds
            </span>
          </footer>
        </main>
      </div>
      {modal === "load" && (
        <LoadDialog
          token={token}
          data={data}
          initial={location && !location.pallet ? location.code : ""}
          onClose={() => setModal(null)}
          onDone={async (code) => {
            setModal(null);
            setSelected(code);
            setToast(`Pallet loaded into ${code}.`);
            await refresh();
          }}
        />
      )}
      {modal === "unload" && unloadTarget?.pallet && (
        <UnloadDialog
          token={token}
          location={unloadTarget}
          onClose={() => setModal(null)}
          onDone={async () => {
            setModal(null);
            setToast(`Pallet unloaded from ${unloadTarget.code}.`);
            await refresh();
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
