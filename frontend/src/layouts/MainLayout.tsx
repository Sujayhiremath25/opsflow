import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useState } from "react";

function MainLayout() {
  const [showSidebar, setShowSidebar] = useState(true);

    return (
        <div className="app-container">
            <div className={`sidebar-wrapper ${showSidebar ? "open" : "closed"}`}>
                <Sidebar />
            </div>

            <main className="main-content">
                <Header onToggleSidebar={() => setShowSidebar(!showSidebar)} />
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;