
import { useState, useEffect } from "react";
import {
  Users,
  Plus,
  Search,
  MoreHorizontal,
  Mail,
  Crown,
  ArrowUpRight,
  X,
  UserPlus,
  CheckCircle2,
  FolderOpen,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "../services/api";

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const colors = [
  {
    color: "bg-indigo-500",
    light: "bg-indigo-50 text-indigo-600",
  },
  {
    color: "bg-emerald-500",
    light: "bg-emerald-50 text-emerald-600",
  },
  {
    color: "bg-violet-500",
    light: "bg-violet-50 text-violet-600",
  },
];

const formatGroup = (group, index) => ({
  ...group,
  code: `JG-${String(group.id).padStart(4, "0")}`,
  description: group.description || "Collaborating and working together.",
  members: (group.members || []).map((member) => ({
    ...member,
    initials: initials(member.name),
    role: member.role === "ADMIN" ? "Admin" : "Member",
  })),
  progress: 0,
  ...colors[index % colors.length],
});

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [search, setSearch] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [showInvite, setShowInvite] = useState(null);

  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [memberEmail, setMemberEmail] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Load groups from PostgreSQL
  useEffect(() => {
    let isMounted = true;

    const loadGroups = async () => {
      try {
        const data = await apiRequest("/groups");

        if (!isMounted) return;

        setGroups(
          (data.groups || []).map((group, index) =>
            formatGroup(group, index)
          )
        );
        setError("");
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load groups.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadGroups();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh groups after create or invite
  const refreshGroups = async () => {
    const data = await apiRequest("/groups");

    setGroups(
      (data.groups || []).map((group, index) =>
        formatGroup(group, index)
      )
    );
  };

  // Create group
  const createGroup = async (e) => {
    e.preventDefault();

    if (!groupName.trim()) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      await apiRequest("/groups", {
        method: "POST",
        body: JSON.stringify({
          name: groupName.trim(),
        }),
      });

      await refreshGroups();

      setGroupName("");
      setDescription("");
      setShowCreate(false);
      setMessage("Your group has been created successfully!");
    } catch (err) {
      setError(err.message || "Could not create group.");
    } finally {
      setSubmitting(false);
    }
  };

  // Invite registered student
  const inviteMember = async (e) => {
    e.preventDefault();

    if (!memberEmail.trim() || !showInvite) return;

    setSubmitting(true);
    setError("");
    setMessage("");

    try {
      const data = await apiRequest(
        `/groups/${showInvite.id}/members`,
        {
          method: "POST",
          body: JSON.stringify({
            email: memberEmail.trim().toLowerCase(),
          }),
        }
      );

      await refreshGroups();

      setShowInvite(null);
      setMemberEmail("");
      setMessage(data.message || "Student added successfully!");
    } catch (err) {
      setError(err.message || "Could not add student.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalMembers = groups.reduce(
    (total, group) => total + group.members.length,
    0
  );

  const completedGroups = groups.filter(
    (group) => group.progress === 100
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f8fc] p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Users size={16} />
            Team collaboration
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Groups
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Organize your teams, invite members and work better together.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setShowCreate(true);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create New Group
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} />
          <span className="flex-1">{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* Success */}
      {message && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-100 bg-white p-4 shadow-sm">
          <CheckCircle2 className="shrink-0 text-emerald-500" size={20} />
          <p className="flex-1 text-sm font-medium text-slate-700">
            {message}
          </p>
          <button onClick={() => setMessage("")}>
            <X size={17} className="text-slate-400" />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Groups</p>
            <Users className="text-indigo-500" size={20} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {groups.length}
          </h2>
          <p className="mt-1 text-xs text-slate-400">Your active teams</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Total Members</p>
            <UserPlus className="text-violet-500" size={20} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {totalMembers}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Across all your groups
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Completed Groups</p>
            <CheckCircle2 className="text-emerald-500" size={20} />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-slate-900">
            {completedGroups}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Assignment progress will appear here
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your groups..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <p className="text-sm text-slate-500">
          Showing{" "}
          <span className="font-semibold text-slate-800">
            {filteredGroups.length}
          </span>{" "}
          groups
        </p>
      </div>

      {/* Group cards */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Loader2 className="mx-auto animate-spin text-indigo-600" size={32} />
          <p className="mt-3 text-sm text-slate-500">
            Loading your groups...
          </p>
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FolderOpen className="mx-auto text-slate-400" size={35} />
          <h3 className="mt-3 font-semibold text-slate-800">
            No groups found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {search
              ? "Try another search."
              : "Create your first group to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
          {filteredGroups.map((group) => (
            <div
              key={group.id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`h-1.5 ${group.color}`} />

              <div className="p-5">
                <div className="mb-4 flex items-start justify-between">
                  <div className={`rounded-xl p-3 ${group.light}`}>
                    <Users size={22} />
                  </div>
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {group.name}
                </h3>

                <p className="mt-1 min-h-10 text-sm text-slate-500">
                  {group.description}
                </p>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span>Group ID: {group.code}</span>
                  <span className="font-semibold text-slate-700">
                    {group.members.length} members
                  </span>
                </div>

                {/* Members */}
                <div className="mt-5 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {group.members.slice(0, 4).map((member) => (
                      <div
                        key={member.id}
                        title={member.name}
                        className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-xs font-bold text-indigo-700"
                      >
                        {member.initials}
                      </div>
                    ))}

                    {group.members.length > 4 && (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-xs font-bold text-slate-600">
                        +{group.members.length - 4}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setShowInvite(group);
                      setMemberEmail("");
                      setError("");
                      setMessage("");
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    <UserPlus size={15} /> Invite
                  </button>
                </div>

                {/* Progress */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="mb-2 flex justify-between text-xs">
                    <span className="font-medium text-slate-500">
                      Assignment progress
                    </span>
                    <span className="font-bold text-slate-800">
                      {group.progress}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${group.color}`}
                      style={{ width: `${group.progress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Progress updates when assignment tracking is connected.
                  </p>
                </div>

                {/* Members list */}
                <details className="mt-4">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-slate-600 hover:text-indigo-600">
                    View members{" "}
                    <ArrowUpRight className="inline" size={15} />
                  </summary>

                  <div className="mt-3 space-y-3">
                    {group.members.map((member) => (
                      <div key={member.id} className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                          {member.initials}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800">
                            {member.name}
                          </p>
                          <p className="truncate text-xs text-slate-400">
                            {member.email}
                          </p>
                        </div>

                        {member.role === "Admin" && (
                          <Crown size={15} className="text-amber-500" />
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={createGroup}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Create a group
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Start collaborating with your classmates.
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

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Group name
            </label>

            <input
              required
              maxLength={100}
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Innovation Squad"
              className="mb-4 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              rows="3"
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will your group work on?"
              className="mb-6 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />

            <p className="mb-4 text-xs text-slate-400">
              Group descriptions will be saved when description support is added to the database.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting && <Loader2 size={17} className="animate-spin" />}
              {submitting ? "Creating..." : "Create Group"}
            </button>
          </form>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={inviteMember}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Invite a member
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add someone to {showInvite.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowInvite(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Student email address
            </label>

            <div className="relative">
              <Mail
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                required
                type="email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <p className="my-4 text-xs leading-5 text-slate-500">
              Only registered student accounts can be added to your group.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting && <Loader2 size={17} className="animate-spin" />}
              {submitting ? "Adding member..." : "Add Member"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
