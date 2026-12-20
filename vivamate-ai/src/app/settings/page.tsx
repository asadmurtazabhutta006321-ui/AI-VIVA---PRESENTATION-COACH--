"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Loader2,
  Lock,
  LogOut,
  Save,
  Trash2,
  User,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useTheme } from "@/components/providers/theme-provider";
import { useToast } from "@/components/providers/toast-provider";
import type { Language, ThemeMode } from "@/types";

export default function SettingsPage() {
  const router = useRouter();
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Language>("roman-urdu");
  const [themePref, setThemePref] = useState<ThemeMode>(theme);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUniversity(user.university || "");
      setDepartment(user.department || "");
      setPreferredLanguage(user.preferredLanguage || "roman-urdu");
      setThemePref(user.theme || theme);
    }
  }, [user, theme]);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          university,
          department,
          preferredLanguage,
          theme: themePref,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Failed to update profile.", "error");
        return;
      }
      setUser(data.user);
      setTheme(themePref);
      toast("Profile & preferences saved!", "success");
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast("New password must be at least 8 characters.", "error");
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch("/api/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not change password.", "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast("Password changed successfully!", "success");
    } finally {
      setSavingPw(false);
    }
  };

  const exportData = async () => {
    const res = await fetch("/api/history", { cache: "no-store" });
    if (!res.ok) {
      toast("Could not export data.", "error");
      return;
    }
    const payload = await res.json();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vivamate-study-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Exported study data as JSON.", "success");
  };

  const clearHistory = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete all your uploaded presentations, explanations, viva sessions, and refined answers?"
    );
    if (!confirmed) return;
    const res = await fetch("/api/settings/data", { method: "DELETE" });
    if (res.ok) {
      toast("All study data cleared.", "info");
    } else {
      toast("Failed to clear data.", "error");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  return (
    <AppShell
      title="Settings & Profile"
      subtitle="Manage your student profile, password, language, theme, and saved data."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={saveProfile} className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border-subtle)]">
            <User className="h-5 w-5 text-[#39D9FF]" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Profile & Preferences
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="vm-input px-3.5 py-2.5 text-sm opacity-60 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                University
              </label>
              <input
                type="text"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="e.g. NUST, FAST, LUMS"
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Science"
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Default Explanation Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as Language)}
                className="vm-input px-3.5 py-2.5 text-sm"
              >
                <option value="roman-urdu" className="bg-[#131936] text-white">Simple Roman Urdu</option>
                <option value="en" className="bg-[#131936] text-white">Simple English</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Theme Preference
              </label>
              <select
                value={themePref}
                onChange={(e) => {
                  const next = e.target.value as ThemeMode;
                  setThemePref(next);
                  setTheme(next);
                }}
                className="vm-input px-3.5 py-2.5 text-sm"
              >
                <option value="dark" className="bg-[#131936] text-white">Dark Mode (Midnight Navy)</option>
                <option value="light" className="bg-[#131936] text-white">Light Mode</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </form>

        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={changePassword} className="glass-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[var(--border-subtle)]">
              <Lock className="h-5 w-5 text-[#B9A7FF]" />
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Change Password
              </h2>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="vm-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingPw}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
            >
              {savingPw && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>

          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Data Management & Account
            </h2>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={exportData}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Study Data
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
