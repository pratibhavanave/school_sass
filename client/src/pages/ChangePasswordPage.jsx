import React, { useState } from "react";
import AppLayout from "../components/AppLayout";
import api from "../api";

export default function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirm) {
      alert("New password and confirm password do not match");
      return;
    }
    if (newPassword.length < 6) {
      alert("New password should be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await api.post("/account/change-password", {
        currentPassword,
        newPassword,
      });
      alert("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error changing password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <h1 className="text-2xl font-semibold text-slate-800 mb-2">
        Change password
      </h1>
      <p className="text-sm text-slate-500 mb-4">
        Update your login password. Use something only you know.
      </p>

      <form
        onSubmit={handleSubmit}
        className="max-w-md bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
      >
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Current password
          </label>
          <input
            type="password"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            New password
          </label>
          <input
            type="password"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Confirm new password
          </label>
          <input
            type="password"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 px-5 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? "Saving..." : "Save password"}
        </button>
      </form>
    </AppLayout>
  );
}
