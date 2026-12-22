import { Bell,Search } from "lucide-react";

function Header(){
    return(
        <header className="bg-white border-b border-slate-200 px-4 flex justify-between item-center ">
            <div>
                <h2 className="text-xl font-bold text-slate-800">
                    Student Dashboard
                </h2>
                <p className="text-sm text-slate-500">
                    Manage your groups and assignments
                </p>
            </div>

            <div className="flex items-center gap-5">
                <Search className="text-slate-500" />
                <Bell className="text-slate-500" />

                <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center font-bold">
                    VD
                </div>
                <div>
                    <p className="font-semibold text-sm text-slate-800">
                        Vishakha Dabhi
                    </p>
                    <p className="text-xs text-slate-500">Student</p>
                </div>
            </div>
         </div>
        </header>
    )
}

export default Header;