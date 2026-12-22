import { useState } from "react";
import StatCard from "../components/StatCard";
import BackendStatus from "../components/BackendStatus";

function Dashboard() {
    const dashboardTitle = "OpsFlow Dashboard";
    

    const [projects, setProjects] = useState([
        {
            id: 1,
            name: "Website Development",
            status: "In Progress"
        },
        {
            id: 2,
            name: "Mobile Application",
            status: "Completed"
        },
        {
            id: 3,
            name: "Employee Portal",
            status: "Pending"
        },
        {
            id: 4,
            name: "Analytics Dashboard",
            status: "Pending"
        }
    ]);

   
    const changeProjectStatus = (id: number) => {
        const statusOrder = ["Pending", "In Progress", "Completed"];
        setProjects((prevProjects) =>
            prevProjects.map((project) => {
                if (project.id === id) {
                    const nextIndex = (statusOrder.indexOf(project.status) + 1) % statusOrder.length;
                    return { ...project, status: statusOrder[nextIndex] };
                }
                return project;
            })
        );
    };

    return (
        <div className="dashboard">
            <h2>{dashboardTitle}</h2>

            
            <div className="stats-container">
                <StatCard
                    title="Total Projects"
                    value={projects.length}
                    description="All current projects"
                />
                <StatCard
                    title="Active Tasks"
                    value={28}
                    description="Tasks currently in progress"
                />
                <StatCard
                    title="Completed Tasks"
                    value={45}
                    description="Tasks finished this month"
                />
                <StatCard
                    title="Employees"
                    value={15}
                    description="Active team members"
                />
                <StatCard
                    title="Open Tickets"
                    value={6}
                    description="Pending support requests"
                />
            </div>

            
            

           
           <div className="projects-section">
                    <h3>Recent Projects ({projects.length})</h3>

                    {projects.length > 0 ? (
                        projects.map((project) => {
                            const badgeClass =
                                project.status === "Completed"
                                    ? "status-completed"
                                    : project.status === "In Progress"
                                    ? "status-in-progress"
                                    : "status-pending";

                            return (
                                <div key={project.id} className="project-row">
                                    <h4>{project.name}</h4>
                                    <div className="project-actions">
                                        <span className={`status-badge ${badgeClass}`}>
                                            {project.status}
                                        </span>
                                        <button onClick={() => changeProjectStatus(project.id)}>
                                            Change Status
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p>No projects found</p>
                    )}
            </div>
            <BackendStatus />
        </div>
    );
}

export default Dashboard;
