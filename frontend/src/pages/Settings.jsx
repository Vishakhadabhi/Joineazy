
import { useState } from "react";
import { User, Bell, Lock, Save } from "lucide-react";

export default function Settings() {
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [name, setName] = useState(savedUser.name || "");
  const [email] = useState(savedUser.email || "");
  const [notifications, setNotifications] = useState(true);
  const [message, setMessage] = useState("");

  const handleSave = () => {
    const updatedUser = { ...savedUser, name };
    localStorage.setItem("user", JSON.stringify(updatedUser));
    setMessage("Profile settings saved successfully.");
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="mt-2 text-slate-500">
          Manage your account and application preferences.
        </p>

        <div className="mt-8 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-6 flex items-center gap-3">
              <User className="text-indigo-600" />
              <div>
                <h2 className="font-semibold text-slate-900">Profile Settings</h2>
                <p className="text-sm text-slate-500">Your personal information</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">Full Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Email Address</label>
                <input
                  value={email}
                  disabled
                  className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <Bell className="text-indigo-600" />
              <div className="flex-1">
                <h2 className="font-semibold text-slate-900">Notifications</h2>
                <p className="text-sm text-slate-500">Manage notification preferences</p>
              </div>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="h-5 w-5 accent-indigo-600"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <Lock className="text-indigo-600" />
              <div>
                <h2 className="font-semibold text-slate-900">Security</h2>
                <p className="text-sm text-slate-500">
                  Your account is protected with JWT authentication.
                </p>
              </div>
            </div>
          </section>

          {message && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
          >
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
