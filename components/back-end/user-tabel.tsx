"use client";

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import Usertablerow from "@/components/back-end/user-tablerow";
import type { UserType } from "./userCinet";

export default function Usertabel({
  users,
  onDelete,
}: {
  users: UserType[];
  onDelete: (id: string) => Promise<void>;
}) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Email Verified</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {users.map((user) => (
            <Usertablerow
              key={user.id}
              user={user}
              onDelete={onDelete}
            />
          ))}

          {users.length === 0 && (
            <TableRow>
              <TableHead colSpan={7} className="py-8 text-center">
                No registered users found.
              </TableHead>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}