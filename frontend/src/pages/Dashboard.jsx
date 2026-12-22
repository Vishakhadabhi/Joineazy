
import {
  ArrowUpRight,
  BookOpen,
  Users,
  CheckCircle2,
  Clock3,
  Plus,
  CalendarDays,
  FileText,
  MoreHorizontal,
  Bell,
  ChevronRight,
  CircleCheck,
  AlertCircle,
  Sparkles,
} from "lucide-react";

const assignments = [
  {
    title: "Database Management System",
    subject: "DBMS · Assignment 01",
    group: "Tech Titans",
    deadline: "Dec 24, 2026",
    progress: 75,
    status: "In Progress",
    color: "bg-indigo-500",
  },
  {
    title: "Web Development Project",
    subject: "Full Stack · Project 02",
    group: "Code Crew",
    deadline: "Dec 26, 2026",
    progress: 100,
    status: "Completed",
    color: "bg-emerald-500",
  },
  {
    title: "Software Engineering Report",
    subject: "SE · Assignment 03",
    group: "Tech Titans",
    deadline: "Dec 28, 2026",
    progress: 40,
    status: "In Progress",
    color: "bg-violet-500",
  },
];

const activities = [
  {
    icon: Users,
    color: "bg-indigo-50 text-indigo-600",
    title: "New group member added",
    description: "Rahul joined Tech Titans",
    time: "10 minutes ago",
  },
  {
    icon: CheckCircle2,
    color: "bg-emerald-50 text-emerald-600",
    title: "Assignment confirmed",
    description: "Web Development Project",
    time: "2 hours ago",
  },
  {
    icon: FileText,
    color: "bg-violet-50 text-violet-600",
    title: "New assignment received",
    description: "Database Management System",
    time: "Yesterday",
  },
];

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={21} />
        </div>
        <ArrowUpRight size={19} className="text-slate-400" />
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>
      <h2 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </h2>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function ProgressBar({ value, color = "bg-indigo-500" }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
      <div
        className={`h-full rounded-full ${color} transition-all`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">
      {/* Welcome section */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Sparkles size={16} />
            Your collaboration space
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Good afternoon, Vishakha! 👋
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening with your groups and assignments.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
          <Plus size={18} />
          Create a group
        </button>
      </div>

      {/* Highlight banner */}
      <div className="relative mb-7 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 max-w-xl">
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
            YOUR LEARNING JOURNEY
          </span>
          <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
            Great teamwork creates great results.
          </h2>
          <p className="mt-2 text-sm leading-6 text-indigo-100">
            Keep your team aligned, stay ahead of deadlines and complete your
            assignments together.
          </p>
          <button className="mt-5 flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50">
            Explore assignments <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-white/10" />
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="My Groups"
          value="03"
          subtitle="Across your courses"
          icon={Users}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Total Assignments"
          value="12"
          subtitle="Assigned to your groups"
          icon={BookOpen}
          color="bg-violet-50 text-violet-600"
        />
        <StatCard
          title="Completed"
          value="08"
          subtitle="Successfully confirmed"
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Pending"
          value="04"
          subtitle="Need your attention"
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Assignments */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Recent Assignments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track your team's latest work.
              </p>
            </div>
            <button className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800">
              View all <ChevronRight size={16} />
            </button>
          </div>

          <div className="space-y-5">
            {assignments.map((assignment, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-100 p-4 transition hover:border-indigo-200 hover:bg-slate-50/50"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {assignment.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {assignment.subject}
                      </p>
                      <p className="mt-2 text-xs font-medium text-slate-600">
                        Group: {assignment.group}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      assignment.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {assignment.status}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-medium text-slate-500">
                      Group progress
                    </span>
                    <span className="font-bold text-slate-800">
                      {assignment.progress}%
                    </span>
                  </div>
                  <ProgressBar
                    value={assignment.progress}
                    color={assignment.color}
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-2 text-xs text-slate-500">
                    <CalendarDays size={15} />
                    Due {assignment.deadline}
                  </span>
                  <button className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800">
                    Details <ArrowUpRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side */}
        <div className="space-y-6">
          {/* Group progress */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-slate-900">Group Progress</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your team's performance
                </p>
              </div>
              <button className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <MoreHorizontal size={20} />
              </button>
            </div>

            {[
              { name: "Tech Titans", members: 5, progress: 80, color: "bg-indigo-500" },
              { name: "Code Crew", members: 4, progress: 100, color: "bg-emerald-500" },
              { name: "Pixel Squad", members: 3, progress: 45, color: "bg-violet-500" },
            ].map((group) => (
              <div key={group.name} className="mb-5 last:mb-0">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {group.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {group.members} members
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-800">
                    {group.progress}%
                  </span>
                </div>
                <ProgressBar value={group.progress} color={group.color} />
              </div>
            ))}
          </div>

          {/* Deadline card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-lg bg-rose-50 p-2 text-rose-600">
                <AlertCircle size={18} />
              </div>
              <h2 className="font-bold text-slate-900">Upcoming Deadline</h2>
            </div>

            <div className="rounded-xl bg-rose-50/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-600">
                Due soon
              </p>
              <h3 className="mt-2 font-bold text-slate-900">
                Database Management System
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Assignment 01 · Tech Titans
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-rose-700">
                <CalendarDays size={16} />
                December 24, 2026
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Activity section */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Stay updated with your team's activity.
            </p>
          </div>
          <Bell size={19} className="text-slate-400" />
        </div>

        <div className="space-y-5">
          {activities.map((activity, index) => {
            const Icon = activity.icon;
            return (
              <div key={index} className="flex items-center gap-3">
                <div className={`rounded-xl p-3 ${activity.color}`}>
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {activity.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {activity.description}
                  </p>
                </div>
                <span className="whitespace-nowrap text-xs text-slate-400">
                  {activity.time}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row">
        <p>© 2026 Joineazy. Built for better collaboration.</p>
        <p className="flex items-center gap-1">
          Made for students <CircleCheck size={13} />
        </p>
      </div>
    </div>
  );
}
