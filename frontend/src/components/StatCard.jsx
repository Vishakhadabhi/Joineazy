function StatCard({ title,value,description,icon:Icon }) {
    return(
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center">
                <p className="text-slate-500 text-sm">{title}</p>
                <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                    <Icon size={22} />
                </div>
            </div>

            <h3 className="text-3xl font-bold  text-slate-800  mt-4">
                {value}
            </h3>

            <p className="text-sm text-slate-500 mt-2">
                {description}
            </p>
        </div>
    )
}

export default StatCard;
