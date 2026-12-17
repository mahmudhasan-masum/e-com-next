"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import dynamic from "next/dynamic";

import {
  Mail,
  Send,
  User,
  FileText,
  MessageSquare,
} from "lucide-react";


// Dynamic Import
const EmailEditor = dynamic(
  () => import("@/components/Email/email-editor"),
  {
    ssr: false,

    loading: () => (
      <div className="min-h-[220px] border rounded-xl p-4 text-slate-400">
        Loading Editor...
      </div>
    ),
  }
);


export default function EmailService() {

  const [data, setData] = useState({
    to: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState("");

  // Editor Reset Key
  const [editorKey, setEditorKey] = useState(0);


  // Submit Function
  const handelSubmit = async (e: FormEvent<HTMLFormElement>) => {

    e.preventDefault();

    setLoading(true);
    setStatus("");

    try {

      const res = await fetch("/api/email", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Email sending failed");
      }


      // Success Message
      setStatus("Email sent successfully!");


      // Form Clear
      setData({
        to: "",
        subject: "",
        message: "",
      });


      // Editor Clear
      setEditorKey((prev) => prev + 1);


    } catch (error) {

      if (error instanceof Error) {
        setStatus(error.message);
      } else {
        setStatus("Something went wrong!");
      }

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-3">

      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">


        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">

          <div className="flex items-center gap-3 mb-4">

            <div className="bg-white/20 p-3 rounded-xl">
              <Mail size={28} />
            </div>

            <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
              Email Service
            </span>

          </div>

          <h1 className="text-3xl font-bold mb-2">
            Send an Email
          </h1>

          <p className="text-blue-100 text-sm">
            Write your message and send it to anyone, anywhere.
          </p>

        </div>


        {/* Form */}
        <form
          onSubmit={handelSubmit}
          className="p-6 space-y-5"
        >


          {/* To */}
          <div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">

              <User size={17} />

              To

            </label>

            <input
              required
              value={data.to}

              onChange={(e) =>
                setData({ ...data, to: e.target.value })
              }

              type="email"

              placeholder="Enter recipient email address"

              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 placeholder:text-slate-400"
            />

          </div>


          {/* Subject */}
          <div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">

              <FileText size={17} />

              Subject

            </label>

            <input
              required
              value={data.subject}

              onChange={(e) =>
                setData({ ...data, subject: e.target.value })
              }

              type="text"

              placeholder="Enter email subject"

              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none transition-all focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 placeholder:text-slate-400"
            />

          </div>


          {/* Message Editor */}
          <div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">

              <MessageSquare size={17} />

              Your Message

            </label>


            <EmailEditor

              key={editorKey}

              onChange={(value) =>

                setData((prev) => ({
                  ...prev,
                  message: value,
                }))

              }

            />

          </div>


          {/* Status Message */}
          {status && (

            <div
              className={`p-3 rounded-lg text-sm font-medium ${
                status.includes("successfully")
                  ? "bg-green-50 text-green-600"
                  : "bg-red-50 text-red-600"
              }`}
            >

              {status}

            </div>

          )}


          {/* Send Button */}
          <button
            disabled={loading}
            type="submit"

            className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3.5 rounded-xl transition-all duration-300 shadow-lg shadow-blue-600/20"
          >

            <Send size={19} />

            {loading ? "Sending Email..." : "Send Email"}

          </button>


          <p className="text-center text-xs text-slate-400">

            Your message will be delivered securely.

          </p>


        </form>

      </div>

    </div>

  );

}