import { Outlet } from "react-router-dom";
import { AppNavbar } from "./AppNavbar";

export default function RootLayout() {
  return (
    <div className="min-h-screen">
      <AppNavbar />
      {/* offset for the fixed navbar (h-16) */}
      <div className="pt-16">
        <Outlet />
      </div>
    </div>
  );
}
