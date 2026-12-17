/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

import { createClient } from '@/utils/supabase/client';

type UserType = {
  name: string
  id: number
  email: string
}

export default function Createuser({
  onCreate,
  onUpdate,
  updetuser
}: {
  onCreate: (user: UserType[]) => void
  onUpdate: (user: UserType) => void
  updetuser: null | UserType
}) {

  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const db = createClient();


  // Edit Data Input
  useEffect(() => {

    if (updetuser) {
      setOpen(true);
      setEmail(updetuser.email);
      setName(updetuser.name);
    }

  }, [updetuser])


  // Create & Update
  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();

    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);


    // Update User
    if (updetuser) {

      const { data, error } = await db
        .from("user")
        .update({
          name: name.trim(),
          email: email.trim()
        })
        .eq("id", updetuser.id)
        .select()
        .single();

      if (error) {
        console.log(error.message);
        setIsSubmitting(false);
        return;
      }

      onUpdate(data);

    }

    // Create User
    else {

      const { data, error } = await db
        .from("user")
        .insert({
          name: name.trim(),
          email: email.trim()
        })
        .select()
        .single();

      if (error) {
        console.log(error.message);
        setIsSubmitting(false);
        return;
      }

      onCreate([data]);

    }


    // Reset Form
    setName("");
    setEmail("");
    setOpen(false);
    setIsSubmitting(false);

  };


  return (
    <div>

      <Dialog open={open} onOpenChange={setOpen}>

        <DialogTrigger render={<Button>Create</Button>} />

        <DialogContent>

          <DialogHeader>

            <DialogTitle>
              {updetuser ? "Update User" : "Create New User"}
            </DialogTitle>

            <DialogDescription
              render={
                <form onSubmit={handleSubmit} className="space-y-4">

                  <div className="space-y-2">

                    <Label htmlFor="name">
                      Name
                    </Label>

                    <Input
                      id="name"
                      type="text"
                      placeholder="e.g. Alice Johnson"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />

                  </div>


                  <div className="space-y-2">

                    <Label htmlFor="email">
                      Email
                    </Label>

                    <Input
                      id="email"
                      type="email"
                      placeholder="e.g. alice@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />

                  </div>


                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Saving..."
                      : updetuser
                        ? "Update User"
                        : "Add User"
                    }
                  </Button>

                </form>
              }
            />

          </DialogHeader>

        </DialogContent>

      </Dialog>

    </div>
  )
}