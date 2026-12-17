"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import UnderlineExtension from "@tiptap/extension-underline";

import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
} from "lucide-react";

type Props = {
  onChange: (value: string) => void;
};

export default function EmailEditor({ onChange }: Props) {

  const editor = useEditor({
    immediatelyRender: false,

    extensions: [
      StarterKit,
      UnderlineExtension,
    ],

    content: "",

    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">

      {/* Toolbar */}
      <div className="flex flex-wrap gap-2 p-2 bg-slate-50 border-b">

        <button
          type="button"
          disabled={!editor}
          title="Bold"
          onClick={() => editor?.chain().focus().toggleBold().run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("bold") ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <Bold size={18} />
        </button>

        <button
          type="button"
          disabled={!editor}
          title="Italic"
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("italic") ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <Italic size={18} />
        </button>

        <button
          type="button"
          disabled={!editor}
          title="Underline"
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("underline") ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <Underline size={18} />
        </button>

        <div className="w-px h-6 bg-slate-300 mx-1" />

        <button
          type="button"
          disabled={!editor}
          title="Heading"
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("heading", { level: 2 }) ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <Heading2 size={18} />
        </button>

        <button
          type="button"
          disabled={!editor}
          title="Bullet List"
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("bulletList") ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <List size={18} />
        </button>

        <button
          type="button"
          disabled={!editor}
          title="Number List"
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded hover:bg-blue-100 ${editor?.isActive("orderedList") ? "bg-blue-100 text-blue-600" : "text-slate-600"}`}
        >
          <ListOrdered size={18} />
        </button>

      </div>

      {/* Editor */}
      <EditorContent
        editor={editor}
        className="email-editor min-h-[220px] px-4 py-3 text-sm text-slate-700"
      />

      {/* Styling */}
      <style jsx global>{`

        .email-editor .tiptap {
          min-height: 220px;
          outline: none;
        }

        .email-editor .tiptap p {
          margin-bottom: 8px;
        }

        .email-editor .tiptap h2 {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .email-editor .tiptap ul {
          list-style-type: disc;
          padding-left: 25px;
        }

        .email-editor .tiptap ol {
          list-style-type: decimal;
          padding-left: 25px;
        }

        .email-editor .tiptap p.is-editor-empty:first-child::before {
          content: "Write your email message here...";
          color: #94a3b8;
          pointer-events: none;
          float: left;
          height: 0;
        }

      `}</style>

    </div>
  );
}
