type StatCardProps = {
    title: string;
    value : number | string;
    description?: string;
    icon?: string;
    trend?: "up" | "down" | "neutral";
};

export default function StatCard({title, value, description, icon, trend}: StatCardProps){
    const trendColor = 
    trend === "up" ? "text-success" : trend === "down" ? "text-error" : "text-info";

    return (
        <div className="stat bg-base-100 shadow rounded-xl">
            {icon && <div className="stat-figure text-2xl">{icon}</div>}
            <div className="stat-title">{title}</div>
            <div className={`stat-value ${trendColor}`}>{value}</div>
            {description && <div className="stat-desc">{description}</div>}
        </div>
    );
}