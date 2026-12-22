type StatCardProps = {
    title: string;
    value: number;
    description?: string; 
};

function StatCard({ title, value, description }: StatCardProps) {
    return (
        <div className="stat-card">
            <p>{title}</p>
            <h2>{value}</h2>
            {description && <small>{description}</small>}
        </div>
    );
}

export default StatCard;
