"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedRoute from "../../components/ProtectedRoute";
import { useAuth } from "../../context/AuthContext";

function ProfileContent() {
  const { user, logout, updateProfile } = useAuth();
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio || "");
    }
  }, [user]);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({ name, bio });
    setEditing(false);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <main className="min-h-[calc(100svh-80px)] bg-cream px-5 py-14 sm:px-8">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-forest/15 bg-white shadow-sm">
        <div className="bg-forest px-8 py-10 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-5">
              <img
                src="/images/avatar.gif"
                alt={user.name}
                className="h-20 w-20 rounded-full border-2 border-leaf object-cover p-1"
              />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
                  Traveller Profile
                </p>
                <h1 className="mt-1 font-display text-3xl font-semibold">
                  {user.name}
                </h1>
                <p className="text-sm text-white/75">{user.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="rounded-full border border-white/30 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white hover:text-forest"
            >
              Log out
            </button>
          </div>
        </div>

        <div className="p-8">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="edit-name" className="block text-sm font-semibold text-forest">
                  Full Name
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
                />
              </div>
              <div>
                <label htmlFor="edit-bio" className="block text-sm font-semibold text-forest">
                  Bio
                </label>
                <textarea
                  id="edit-bio"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-forest/20 bg-cream/40 p-4 text-forest outline-none focus:border-forest"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90"
                >
                  Save changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-full border border-forest/20 px-6 py-2.5 text-sm font-semibold text-forest hover:bg-cream"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-forest/60">
                  About
                </h2>
                <p className="mt-2 text-forest/85">{user.bio}</p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-cream/70 p-4">
                  <p className="text-xs uppercase tracking-wider text-forest/60">
                    Member Since
                  </p>
                  <p className="mt-1 font-semibold text-forest">{user.joinedAt}</p>
                </div>
                <div className="rounded-xl bg-cream/70 p-4">
                  <p className="text-xs uppercase tracking-wider text-forest/60">
                    Account Status
                  </p>
                  <p className="mt-1 font-semibold text-forest">Active Traveller</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => setEditing(true)}
                  className="rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                >
                  Edit Profile
                </button>
                <Link
                  href="/destinations"
                  className="rounded-full border border-forest/20 px-6 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                >
                  Explore Destinations →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}