import { Link, NavLink, useNavigate } from "react-router-dom";
import { HiHome, HiUser, HiBell } from "react-icons/hi";
import { FiChevronDown, FiLock, FiLogOut, FiUser } from "react-icons/fi";
import logo from "../../assets/logoRoute.jpg";
import { useContext, useEffect, useRef, useState } from "react";
import { authContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { getMyProfile } from "../../features/profile/apis/profile.api";
import type { UserProfile } from "../types/user";

const links = [
  { to: "/feed", label: "Feed", icon: HiHome },
  { to: "/profile", label: "Profile", icon: HiUser },
  { to: "/notifications", label: "Notifications", icon: HiBell },
];

export function AppNavbar() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const context = useContext(authContext);

  useEffect(() => {
    async function load() {
      try {
        const profileRes = await getMyProfile();
        setUser(profileRes.data.user);
      } catch (error: any) {
        toast.error(error?.response?.data?.message ?? "Something went wrong");
      }
    }
    load();
  }, []);

  // Close the dropdown on outside click / Escape
  useEffect(() => {
    if (!menuOpen) return;
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  if (!context) throw new Error("authContext is missing");
  const { setLogin } = context;

  function handleLogOut() {
    setMenuOpen(false);
    localStorage.removeItem("tkn");
    setLogin(null);
    toast.success("Logged Out Succesfully");
    navigate("/");
  }

  const menuItem =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition";

  return (
    <header className="fixed top-0 z-30 w-full border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:px-4">
        {/* Brand */}
        <Link to="/feed" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <img className="h-9 w-9 rounded-xl sm:h-10 sm:w-10" src={logo} alt="Route Posts" />
          <span className="hidden whitespace-nowrap text-xl font-bold text-[#00298d] sm:inline">
            Route Posts
          </span>
        </Link>

        {/* Links: icons only on phones, icon + label from md */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              title={label}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
                  isActive
                    ? "bg-blue-50 text-[#00298d]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-[#00298d]"
                }`
              }
            >
              <Icon className="text-xl" />
              <span className="hidden md:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Profile dropdown */}
        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className={`flex items-center gap-2 rounded-full border p-1 pr-2 transition ${
              menuOpen
                ? "border-blue-200 bg-blue-50"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <img
              src={user?.photo}
              alt={user?.name ?? "User"}
              className="h-8 w-8 rounded-full bg-slate-200 object-cover"
            />
            <span className="hidden max-w-32 truncate text-sm font-bold text-slate-800 lg:inline">
              {user?.name}
            </span>
            <FiChevronDown
              className={`text-slate-500 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            role="menu"
            className={`absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-1.5rem)] origin-top-right rounded-2xl border border-slate-100 bg-white p-2 shadow-xl transition duration-150 ${
              menuOpen
                ? "visible scale-100 opacity-100"
                : "invisible scale-95 opacity-0"
            }`}
          >
            {/* Header */}
            <Link
              to="/profile"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
            >
              <img
                src={user?.photo}
                alt={user?.name ?? "User"}
                className="h-12 w-12 shrink-0 rounded-full bg-slate-200 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-bold text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">@{user?.username}</p>
              </div>
            </Link>

            <div className="my-2 h-px bg-slate-100" />

            <Link to="/profile" role="menuitem" onClick={() => setMenuOpen(false)} className={`${menuItem} text-slate-700 hover:bg-slate-100`}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100">
                <FiUser size={16} />
              </span>
              My profile
            </Link>
            <Link
              to="/change-password"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className={`${menuItem} text-slate-700 hover:bg-slate-100`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-slate-100">
                <FiLock size={16} />
              </span>
              Change password
            </Link>

            <div className="my-2 h-px bg-slate-100" />

            <button
              type="button"
              role="menuitem"
              onClick={handleLogOut}
              className={`${menuItem} text-red-600 hover:bg-red-50`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-red-100">
                <FiLogOut size={16} />
              </span>
              Log out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
