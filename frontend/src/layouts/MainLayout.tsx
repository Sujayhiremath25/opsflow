import { Outlet } from "react-router-dom";
import { useState, type MouseEvent } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

// Same breakpoint as the CSS
const isMobile = () => window.matchMedia("(max-width: 640px)").matches;

function MainLayout() {
  const [showSidebar, setShowSidebar] = useState(() => !isMobile());

  const handleSidebarClick = (e: MouseEvent<HTMLDivElement>) => {
    const tappedLink = (e.target as HTMLElement).closest("a");
    if (tappedLink && isMobile()) {
      setShowSidebar(false);
    }
  };

  return (
    <div className="app-container">
      <div
        className={`sidebar-wrapper ${showSidebar ? "open" : "closed"}`}
        onClick={handleSidebarClick}
      >
        <Sidebar />
      </div>

      <main className="main-content">
        <Header onToggleSidebar={() => setShowSidebar((open) => !open)} />
        <Outlet />
      </main>
    </div>
  );
}

export default MainLayout;