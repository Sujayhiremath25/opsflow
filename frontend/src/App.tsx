import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import { useState } from "react";
import "./App.css";

function App() {
    const [showSidebar, setShowSidebar] = useState(true);

    return (
        <div className="app-container">
            <div className={`sidebar-wrapper ${showSidebar ? "open" : "closed"}`}>
                <Sidebar />
            </div>

            <main className="main-content">
                <Header onToggleSidebar={() => setShowSidebar(!showSidebar)} />
                <Dashboard />
            </main>
        </div>
    );
}

export default App;
