"use client";

import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";

import Usertabel from "./user-tabel";
import { Input } from "@/components/ui/input";

export type UserType = {
  id: string;
  name: string;
  email: string;
  role: string;
  emailVerified: boolean;
  image: string | null;
  createdAt: string;
};

export default function UserCinet() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  useEffect(() => {
    async function getUsers() {
      try {
        const response = await fetch("/api/admin/users");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load users");
        }

        setUsers(result.users);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    getUsers();
  }, []);

  async function handleDelete(userId: string) {
    const response = await fetch("/api/admin/users/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to delete user");
    }

    setUsers((previousUsers) =>
      previousUsers.filter((user) => user.id !== userId)
    );
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="w-full rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Users Management</h2>
          <p className="text-sm text-gray-500">
            Manage your registered users.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2">
          <Users size={20} className="text-blue-600" />
          <span className="font-semibold text-blue-700">
            {users.length} Users
          </span>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="w-full max-w-xs">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Users</option>
            <option value="user">Normal Users</option>
            <option value="admin">Admins</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="py-8 text-center text-gray-500">
          Loading users...
        </p>
      ) : error ? (
        <p className="py-8 text-center text-red-500">{error}</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500">
            Showing {filteredUsers.length} of {users.length} users
          </p>

          <Usertabel
            users={filteredUsers}
            onDelete={handleDelete}
          />
        </>
      )}
    </div>
  );
}