
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Plus,
  Search,
  CalendarDays,
  ExternalLink,
  CheckCircle2,
  Clock,
  Users,
  X,
  Loader2,
  AlertCircle,
  Trash2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "../services/api";

const formatDate = (date) => {
  if (!date) return "No due date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function Assignments() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "ADMIN";

  const [assignments, setAssignments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    onedriveLink: "",
    assignToAll: true,
    groupIds: [],
  });

  // Load assignments and groups
  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [assignmentData, groupData] = await Promise.all([
          apiRequest("/assignments"),
          apiRequest("/groups"),
        ]);

        if (!active) return;

        setAssignments(assignmentData.assignments || []);
        setGroups(groupData.groups || []);
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load assignments.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const refreshAssignments = async () => {
    const data = await apiRequest("/assignments");
    setAssignments(data.assignments || []);
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Create assignment (Admin)
  const createAssignment = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/assignments", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          dueDate: form.dueDate,
          onedriveLink: form.onedriveLink.trim(),
          assignToAll: form.assignToAll,
          groupIds: form.assignToAll ? [] : form.groupIds,
        }),
      });

      await refreshAssignments();

      setShowCreate(false);
      setForm({
        title: "",
        description: "",
        dueDate: "",
        onedriveLink: "",
        assignToAll: true,
        groupIds: [],
      });

      setSuccess("Assignment created successfully.");
    } catch (err) {
      setError(err.message || "Could not create assignment.");
    } finally {
      setSubmitting(false);
    }
  };

  // Two-step student confirmation
  const confirmSubmission = async () => {
    if (!pendingConfirmation) return;

    setSubmitting(true);
    setError("");

    try {
      await apiRequest(
        `/assignments/${pendingConfirmation.id}/confirm`,
        {
          method: "POST",
          body: JSON.stringify({
            groupId: pendingConfirmation.group_id,
          }),
        }
      );

      await refreshAssignments();

      setPendingConfirmation(null);
      setSuccess("Your submission confirmation has been recorded.");
    } catch (err) {
      setError(err.message || "Could not confirm submission.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete assignment (Admin)
  const deleteAssignment = async (id) => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!shouldDelete) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/assignments/${id}`, {
        method: "DELETE",
      });

      await refreshAssignments();
      setSuccess("Assignment deleted successfully.");
    } catch (err) {
      setError(err.message || "Could not delete assignment.");
    }
  };

  const filteredAssignments = assignments.filter((assignment) => {
    const matchesSearch = assignment.title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const isConfirmed = isAdmin
      ? Number(assignment.total_members) > 0 &&
        Number(assignment.confirmed_members) >=
          Number(assignment.total_members)
      : assignment.confirmed_by_me;

    const matchesFilter =
      filter === "ALL" ||
      (filter === "CONFIRMED" && isConfirmed) ||
      (filter === "PENDING" && !isConfirmed);

    return matchesSearch && matchesFilter;
  });

  const totalAssignments = assignments.length;

  const completedAssignments = assignments.filter((assignment) =>
    isAdmin
      ? Number(assignment.total_members) > 0 &&
        Number(assignment.confirmed_members) >=
          Number(assignment.total_members)
      : assignment.confirmed_by_me
  ).length;

  const pendingAssignments = Math.max(
    totalAssignments - completedAssignments,
    0
  );

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">

      {/* Page header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <ClipboardList size={17} />
            Academic workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Assignments
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            {isAdmin
              ? "Create assignments and monitor student submission confirmations."
              : "View your assignments and keep track of your submission status."}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setError("");
              setShowCreate(true);
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Assignment
          </button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-100 bg-white p-4 text-sm text-emerald-700">
          <CheckCircle2 size={19} />
          <span className="flex-1">{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Assignments</p>
            <ClipboardList size={20} className="text-indigo-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalAssignments}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Available assignments
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {isAdmin ? "Fully Confirmed" : "Confirmed"}
            </p>
            <CheckCircle2 size={20} className="text-emerald-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {completedAssignments}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {isAdmin ? "All group members confirmed" : "Confirmed by you"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending</p>
            <Clock size={20} className="text-amber-500" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {pendingAssignments}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Awaiting confirmation
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignments..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="flex gap-2">
          {["ALL", "PENDING", "CONFIRMED"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                filter === item
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {item === "ALL"
                ? "All"
                : item === "PENDING"
                  ? "Pending"
                  : "Confirmed"}
            </button>
          ))}
        </div>
      </div>

      {/* Assignment list */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Loader2
            size={30}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading assignments...
          </p>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText size={35} className="mx-auto text-slate-400" />
          <h3 className="mt-3 font-semibold text-slate-800">
            No assignments found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "Try a different search term."
              : isAdmin
                ? "Create your first assignment to get started."
                : "You don't have any assignments available yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredAssignments.map((assignment) => {
            const confirmed = isAdmin
              ? Number(assignment.total_members) > 0 &&
                Number(assignment.confirmed_members) >=
                  Number(assignment.total_members)
              : assignment.confirmed_by_me;

            const progress = isAdmin
              ? Number(assignment.total_members) > 0
                ? Math.round(
                    (Number(assignment.confirmed_members) /
                      Number(assignment.total_members)) *
                      100
                  )
                : 0
              : confirmed
                ? 100
                : 0;

            return (
              <div
                key={`${assignment.id}-${assignment.group_id || "admin"}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <FileText size={21} />
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-900">
                        {assignment.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        Assignment #{assignment.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      confirmed
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {confirmed ? "Confirmed" : "Pending"}
                  </span>
                </div>

                <p className="mb-5 text-sm leading-6 text-slate-500">
                  {assignment.description || "No description provided."}
                </p>

                <div className="mb-5 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={15} />
                    Due: {formatDate(assignment.due_date)}
                  </span>

                  {!isAdmin && assignment.group_name && (
                    <span className="flex items-center gap-1.5">
                      <Users size={15} />
                      {assignment.group_name}
                    </span>
                  )}

                  {isAdmin && (
                    <span className="flex items-center gap-1.5">
                      <Users size={15} />
                      {assignment.assign_to_all
                        ? "All students"
                        : `${assignment.assigned_groups?.length || 0} groups`}
                    </span>
                  )}
                </div>

                {/* Admin progress */}
                {isAdmin && (
                  <div className="mb-5">
                    <div className="mb-2 flex justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        Submission confirmations
                      </span>
                      <span className="font-bold text-slate-800">
                        {assignment.confirmed_members || 0}/
                        {assignment.total_members || 0}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <a
                    href={assignment.onedrive_link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Open OneDrive <ExternalLink size={15} />
                  </a>

                  {isAdmin ? (
                    <button
                      onClick={() => deleteAssignment(assignment.id)}
                      className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  ) : confirmed ? (
                    <div className="flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
                      <ShieldCheck size={16} />
                      Submission Confirmed
                    </div>
                  ) : (
                    <button
                      onClick={() => setPendingConfirmation(assignment)}
                      className="rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Confirm Submission
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create assignment modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={createAssignment}
            className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create Assignment
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Share a task with students or selected groups.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Assignment title
                </label>
                <input
                  required
                  maxLength={200}
                  value={form.title}
                  onChange={(e) => updateForm("title", e.target.value)}
                  placeholder="e.g. React Dashboard Development"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                  placeholder="Describe the assignment..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Due date and time
                </label>
                <input
                  required
                  type="datetime-local"
                  value={form.dueDate}
                  onChange={(e) => updateForm("dueDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  OneDrive submission link
                </label>
                <input
                  required
                  type="url"
                  value={form.onedriveLink}
                  onChange={(e) =>
                    updateForm("onedriveLink", e.target.value)
                  }
                  placeholder="https://onedrive.live.com/..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="mb-3 text-sm font-semibold text-slate-700">
                  Assign this work to
                </p>

                <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                  <input
                    type="radio"
                    checked={form.assignToAll}
                    onChange={() => {
                      updateForm("assignToAll", true);
                      updateForm("groupIds", []);
                    }}
                    className="accent-indigo-600"
                  />
                  All students
                </label>

                <label className="mt-3 flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                  <input
                    type="radio"
                    checked={!form.assignToAll}
                    onChange={() => updateForm("assignToAll", false)}
                    className="accent-indigo-600"
                  />
                  Selected groups only
                </label>

                {!form.assignToAll && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {groups.length === 0 ? (
                      <p className="text-xs text-amber-600">
                        No groups available. Create a group first.
                      </p>
                    ) : (
                      groups.map((group) => (
                        <label
                          key={group.id}
                          className="flex cursor-pointer items-center gap-3 rounded-lg p-2 text-sm text-slate-700 hover:bg-slate-50"
                        >
                          <input
                            type="checkbox"
                            checked={form.groupIds.includes(group.id)}
                            onChange={(e) => {
                              const id = group.id;
                              updateForm(
                                "groupIds",
                                e.target.checked
                                  ? [...form.groupIds, id]
                                  : form.groupIds.filter(
                                      (groupId) => groupId !== id
                                    )
                              );
                            }}
                            className="h-4 w-4 accent-indigo-600"
                          />
                          {group.name}
                        </label>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                (!form.assignToAll && form.groupIds.length === 0)
              }
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting && (
                <Loader2 size={17} className="animate-spin" />
              )}
              {submitting ? "Creating..." : "Create Assignment"}
            </button>
          </form>
        </div>
      )}

      {/* Two-step confirmation modal */}
      {pendingConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={25} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Confirm your submission
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Have you completed and submitted{" "}
              <strong className="text-slate-800">
                {pendingConfirmation.title}
              </strong>
              ?
            </p>

            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
              By confirming, you declare that you have submitted the assignment.
              This confirmation will be recorded against your account.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => setPendingConfirmation(null)}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Not yet
              </button>

              <button
                onClick={confirmSubmission}
                disabled={submitting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 size={16} className="animate-spin" />
                )}
                Yes, I have submitted
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
