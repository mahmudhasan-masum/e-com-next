"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { TableRow, TableCell } from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import {
  Eye,
  Mail,
  Calendar,
  Shield,
  User,
  Fingerprint,
  Save,
  Trash2,
} from "lucide-react";

import type { UserType } from "./userCinet";

export default function Usertablerow({
  user,
  onDelete,
}: {
  user: UserType;
  onDelete: (id: string) => Promise<void>;
}) {
  const [role, setRole] = useState(user.role || "user");
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");

  async function handleRoleUpdate() {
    if (role === user.role) return;

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch("/api/admin/users/role", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          role,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Role update failed");
      }

      user.role = role;
      setMessage("Role updated successfully!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
      setRole(user.role || "user");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    try {
      setDeleting(true);
      setDeleteError("");

      await onDelete(user.id);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "Failed to delete user"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <TableRow>
      <TableCell className="max-w-32 truncate font-medium">
        {user.id}
      </TableCell>

      <TableCell className="font-medium">{user.name}</TableCell>

      <TableCell className="text-gray-500">{user.email}</TableCell>

      <TableCell>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700 capitalize">
          {role}
        </span>
      </TableCell>

      <TableCell>
        {user.emailVerified ? (
          <span className="text-green-600">Verified</span>
        ) : (
          <span className="text-orange-600">Not Verified</span>
        )}
      </TableCell>

      <TableCell>
        {new Date(user.createdAt).toLocaleDateString("en-GB")}
      </TableCell>

      <TableCell>
        <div className="flex justify-end gap-2">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setMessage("");
            }}
            disabled={loading}
            className="rounded-md border px-2 py-1 text-sm"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>

          <Button
            size="sm"
            onClick={handleRoleUpdate}
            disabled={loading || role === user.role}
          >
            <Save size={15} />
            {loading ? "Saving..." : "Save"}
          </Button>

          <Dialog>
            <DialogTrigger
              render={
                <Button variant="outline" size="sm">
                  <Eye size={16} />
                  Details
                </Button>
              }
            />

            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>User Details</DialogTitle>
                <DialogDescription>
                  Complete information about this user.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="text-center">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name}
                      className="mx-auto h-20 w-20 rounded-full border object-cover"
                    />
                  ) : (
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                      <User size={35} />
                    </div>
                  )}

                  <h3 className="mt-3 font-semibold">{user.name}</h3>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>

                <p className="break-all text-sm">
                  <Fingerprint className="mr-2 inline" size={17} />
                  {user.id}
                </p>

                <p className="text-sm">
                  <Shield className="mr-2 inline" size={17} />
                  Role: <span className="capitalize">{role}</span>
                </p>

                <p className="text-sm">
                  <Mail className="mr-2 inline" size={17} />
                  Email: {user.email}
                </p>

                <p className="text-sm">
                  <Calendar className="mr-2 inline" size={17} />
                  Joined: {new Date(user.createdAt).toLocaleString("en-GB")}
                </p>

                <p className="text-sm">
                  Email verification: {user.emailVerified ? "Verified" : "Not Verified"}
                </p>
              </div>
            </DialogContent>
          </Dialog>

          <AlertDialog>
            <AlertDialogTrigger
              render={
                <Button variant="destructive" size="sm">
                  <Trash2 size={16} />
                </Button>
              }
            />

            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Delete this user?
                </AlertDialogTitle>

                <AlertDialogDescription>
                  Are you sure you want to delete {user.name}?
                  This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>

              {deleteError && (
                <p className="text-sm text-red-600">
                  {deleteError}
                </p>
              )}

              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>
                  Cancel
                </AlertDialogCancel>

                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleting}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        {message && (
          <p className="mt-2 text-right text-xs text-green-600">
            {message}
          </p>
        )}
      </TableCell>
    </TableRow>
  );
}