
import { useState } from "react";
import {
  Users,
  CheckCircle2,
  Clock3,
  Plus,
  Search,
  CalendarDays,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  BarChart3,
  GraduationCap,
  
  ClipboardList,
} from "lucide-react";

const initialAssignments = [
  {
    id: 1,
    title: "Database Management System",
    description: "Complete the ER diagram and SQL queries.",
    dueDate: "2026-12-24",
    link: "https://onedrive.live.com/",
    assignedTo: "All Students",
    groups: ["Tech Titans", "Code Crew", "Pixel Squad"],
    total: 12,
    confirmed: 8,
  },
  {
    id: 2,
    title: "Web Development Project",
    description: "Build and submit a responsive web application.",
    dueDate: "2026-12-26",
    link: "https://onedrive.live.com/",
    assignedTo: "Selected Groups",
    groups: ["Code Crew"],
    total: 4,
    confirmed: 4,
  },
  {
    id: 3,
    title: "Software Engineering Report",
    description: "Prepare the project documentation and testing report.",
    dueDate: "2026-12-28",
    link: "https://onedrive.live.com/",
    assignedTo: "Selected Groups",
    groups: ["Tech Titans"],
    total: 5,
    confirmed: 2,
  },
];

const availableGroups = [
  "Tech Titans",
  "Code Crew",
  "Pixel Squad",
];

function Progress({ confirmed, total }) {
  const percentage = total
    ? Math.round((confirmed / total) * 100)
    : 0;

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span className="text-slate-500">
          {confirmed} of {total} confirmations
        </span>
        <span className="font-bold text-slate-800">
          {percentage}%
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-500 transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [assignments, setAssignments] = useState(initialAssignments);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const emptyForm = {
    title: "",
    description: "",
    dueDate: "",
    link: "",
    assignedTo: "all",
    groups: [],
  };

  const [form, setForm] = useState(emptyForm);

  const totalConfirmations = assignments.reduce(
    (sum, assignment) => sum + assignment.confirmed,
    0
  );

  const totalStudents = assignments.reduce(
    (sum, assignment) => sum + assignment.total,
    0
  );

  const completedAssignments = assignments.filter(
    (assignment) => assignment.confirmed === assignment.total
  ).length;

  const pendingAssignments = assignments.filter(
    (assignment) => assignment.confirmed < assignment.total
  ).length;

  const overallProgress = totalStudents
    ? Math.round((totalConfirmations / totalStudents) * 100)
    : 0;

  const filteredAssignments = assignments.filter((assignment) =>
    assignment.title.toLowerCase().includes(search.toLowerCase())
  );

  const openCreateForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (assignment) => {
    setEditingId(assignment.id);
    setForm({
      title: assignment.title,
      description: assignment.description,
      dueDate: assignment.dueDate,
      link: assignment.link,
      assignedTo:
        assignment.assignedTo === "All Students" ? "all" : "selected",
      groups: assignment.groups,
    });
    setShowForm(true);
  };

  const handleGroupChange = (group) => {
    setForm((previous) => ({
      ...previous,
      groups: previous.groups.includes(group)
        ? previous.groups.filter((item) => item !== group)
        : [...previous.groups, group],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (form.assignedTo === "selected" && form.groups.length === 0) {
      setMessage("Please select at least one group.");
      return;
    }

    const assignmentData = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      link: form.link.trim(),
      assignedTo:
        form.assignedTo === "all" ? "All Students" : "Selected Groups",
      groups:
        form.assignedTo === "all"
          ? availableGroups
          : form.groups,
    };

    if (editingId !== null) {
      setAssignments((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? { ...item, ...assignmentData }
            : item
        )
      );
      setMessage("Assignment updated successfully!");
    } else {
      setAssignments((previous) => [
        {
          id: Date.now(),
          ...assignmentData,
          total: 0,
          confirmed: 0,
        },
        ...previous,
      ]);
      setMessage("New assignment created successfully!");
    }

    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const deleteAssignment = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmed) return;

    setAssignments((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setMessage("Assignment deleted from this demo.");
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <GraduationCap size={18} />
            Professor workspace
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage assignments and monitor student progress.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Assignment
        </button>
      </div>

      {/* Overview cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Assignments",
            value: assignments.length,
            icon: ClipboardList,
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            title: "Completed Assignments",
            value: completedAssignments,
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            title: "Pending Assignments",
            value: pendingAssignments,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
          },
          {
            title: "Submission Rate",
            value: `${overallProgress}%`,
            icon: BarChart3,
            color: "bg-violet-50 text-violet-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={21} />
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500">{item.title}</p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Analytics section */}
      <div className="mb-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Submission Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Confirmation progress across assignments.
              </p>
            </div>
            <BarChart3 className="text-indigo-500" size={22} />
          </div>

          <div className="space-y-5">
            {assignments.map((assignment) => (
              <div key={assignment.id}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-700">
                    {assignment.title}
                  </p>
                  <span className="whitespace-nowrap text-xs text-slate-500">
                    {assignment.confirmed}/{assignment.total}
                  </span>
                </div>
                <Progress
                  confirmed={assignment.confirmed}
                  total={assignment.total}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Users size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Student Activity</h2>
              <p className="text-xs text-slate-500">Overall confirmations</p>
            </div>
          </div>

          <h3 className="text-4xl font-bold text-slate-900">
            {totalConfirmations}
            <span className="text-lg font-medium text-slate-400">
              /{totalStudents}
            </span>
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Submission confirmations recorded in the demo.
          </p>

          <div className="mt-6 rounded-xl bg-indigo-50 p-4">
            <p className="text-xs font-semibold text-indigo-700">
              OVERALL COMPLETION
            </p>
            <p className="mt-1 text-2xl font-bold text-indigo-700">
              {overallProgress}%
            </p>
          </div>
        </div>
      </div>

      {/* Assignment management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Assignment Management
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Create, edit and monitor your assignments.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assignments..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="pb-4 font-semibold">Assignment</th>
                <th className="pb-4 font-semibold">Due Date</th>
                <th className="pb-4 font-semibold">Assigned To</th>
                <th className="pb-4 font-semibold">Progress</th>
                <th className="pb-4 font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAssignments.map((assignment) => (
                <tr
                  key={assignment.id}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="py-5 pr-4">
                    <p className="font-semibold text-slate-800">
                      {assignment.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {assignment.description}
                    </p>
                  </td>

                  <td className="py-5 pr-4 text-sm text-slate-600">
                    <span className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      {new Date(
                        `${assignment.dueDate}T00:00:00`
                      ).toLocaleDateString("en-IN")}
                    </span>
                  </td>

                  <td className="py-5 pr-4">
                    <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                      {assignment.assignedTo}
                    </span>
                    <p className="mt-2 text-xs text-slate-400">
                      {assignment.groups.length} groups
                    </p>
                  </td>

                  <td className="w-40 py-5 pr-4">
                    <Progress
                      confirmed={assignment.confirmed}
                      total={assignment.total}
                    />
                  </td>

                  <td className="py-5">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditForm(assignment)}
                        title="Edit assignment"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <a
                        href={assignment.link}
                        target="_blank"
                        rel="noreferrer"
                        title="Open OneDrive"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <ExternalLink size={16} />
                      </a>
                      <button
                        onClick={() => deleteAssignment(assignment.id)}
                        title="Delete assignment"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAssignments.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              No assignments found.
            </p>
          )}
        </div>
      </div>

      {/* Create/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="my-6 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId ? "Edit Assignment" : "Create Assignment"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Provide the assignment details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Assignment title
            </label>
            <input
              required
              maxLength={200}
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              placeholder="Enter assignment title"
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>
            <textarea
              required
              maxLength={2000}
              rows="3"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the assignment..."
              className="mb-4 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Due date
            </label>
            <input
              required
              type="date"
              value={form.dueDate}
              onChange={(e) =>
                setForm({ ...form, dueDate: e.target.value })
              }
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              OneDrive submission link
            </label>
            <input
              required
              type="url"
              value={form.link}
              onChange={(e) =>
                setForm({ ...form, link: e.target.value })
              }
              placeholder="https://onedrive.live.com/..."
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Assign work to
            </label>
            <select
              value={form.assignedTo}
              onChange={(e) =>
                setForm({
                  ...form,
                  assignedTo: e.target.value,
                  groups: [],
                })
              }
              className="mb-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400"
            >
              <option value="all">All Students</option>
              <option value="selected">Specific Groups</option>
            </select>

            {form.assignedTo === "selected" && (
              <div className="mb-5 rounded-xl border border-slate-200 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Select groups
                </p>
                <div className="space-y-3">
                  {availableGroups.map((group) => (
                    <label
                      key={group}
                      className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                    >
                      <input
                        type="checkbox"
                        checked={form.groups.includes(group)}
                        onChange={() => handleGroupChange(group)}
                        className="h-4 w-4 accent-indigo-600"
                      />
                      {group}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {editingId ? "Save Changes" : "Create Assignment"}
            </button>
          </form>
        </div>
      )}

      {/* Feedback */}
      {message && (
        <div className="fixed bottom-5 right-5 z-[60] flex max-w-sm items-center gap-3 rounded-xl border border-emerald-100 bg-white p-4 shadow-xl">
          <CheckCircle2 className="shrink-0 text-emerald-500" size={20} />
          <p className="text-sm font-medium text-slate-700">{message}</p>
          <button onClick={() => setMessage("")}>
            <X size={17} className="text-slate-400" />
          </button>
        </div>
      )}
    </div>
  );
}
