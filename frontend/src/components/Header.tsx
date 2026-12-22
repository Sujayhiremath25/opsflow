type HeaderProps = {
    onToggleSidebar: () => void;
};

function Header({ onToggleSidebar }: HeaderProps) {
    return (
        <header className="header">
            <div className="header-left">
                <button
                    className="sidebar-toggle-btn"
                    onClick={onToggleSidebar}
                    aria-label="Toggle Sidebar"
                    title="Toggle Sidebar"
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                    </svg>
                </button>
                <div>
                    <h3>Dashboard</h3>
                    <p>Welcome to OpsFlow</p>
                </div>
            </div>

            <div className="header-right">
                <span>Admin</span>
            </div>
        </header>
    );
}

export default Header;
