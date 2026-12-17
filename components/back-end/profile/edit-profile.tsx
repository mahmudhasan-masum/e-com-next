"use client";

import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { toast } from "react-toastify";
import { UserRound, Save, Camera, X } from "lucide-react";

type EditProfileProps = {
    name: string;
    image: string | null;
};

export default function EditProfile({
    name,
    image,
}: EditProfileProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [fullName, setFullName] = useState(name);
    const [profileImage, setProfileImage] = useState(image || "");
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WebP images are allowed");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5MB");
            return;
        }

        setSelectedFile(file);
        setProfileImage(URL.createObjectURL(file));
    };

    const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!fullName.trim()) {
            toast.error("Name is required");
            return;
        }

        setLoading(true);

        try {
            let imageUrl = image || "";

            // Upload selected image
            if (selectedFile) {
                const formData = new FormData();
                formData.append("image", selectedFile);

                const response = await fetch("/api/profile/image", {
                    method: "POST",
                    body: formData,
                });

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(result.message || "Image upload failed");
                }

                imageUrl = result.image;
            }

            // Update Better Auth user
            const { error } = await authClient.updateUser({
                name: fullName.trim(),
                ...(selectedFile ? { image: imageUrl } : {}),
            });

            if (error) {
                throw new Error(error.message || "Profile update failed");
            }

            toast.success("Profile updated successfully");

            setSelectedFile(null);

            // Refresh server-rendered profile information
            window.location.reload();

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold">Edit Profile</h2>

            <form onSubmit={handleUpdate} className="space-y-5">

                {/* Profile Image */}
                <div>
                    <label className="mb-3 block text-sm font-medium">
                        Profile Image
                    </label>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            {profileImage ? (
                                <img
                                    src={profileImage}
                                    alt="Profile"
                                    className="h-24 w-24 rounded-full border object-cover"
                                />
                            ) : (
                                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                                    <UserRound size={40} />
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute bottom-0 right-0 rounded-full bg-blue-600 p-2 text-white shadow hover:bg-blue-700"
                            >
                                <Camera size={16} />
                            </button>
                        </div>

                        <div>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
                            >
                                Choose Image
                            </button>

                            <p className="mt-2 text-xs text-gray-500">
                                JPG, PNG or WebP. Maximum 5MB.
                            </p>
                        </div>
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageSelect}
                        className="hidden"
                    />

                    {selectedFile && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedFile(null);
                                setProfileImage(image || "");
                                if (fileInputRef.current) {
                                    fileInputRef.current.value = "";
                                }
                            }}
                            className="mt-3 inline-flex items-center gap-1 text-sm text-red-600"
                        >
                            <X size={15} />
                            Remove selected image
                        </button>
                    )}
                </div>

                {/* Full Name */}
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Full Name
                    </label>

                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full rounded-lg border px-3 py-2.5 outline-none focus:border-blue-500"
                    />
                </div>

                {/* Update Button */}
                <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                    <Save size={17} />
                    {loading ? "Updating..." : "Update Profile"}
                </button>
            </form>
        </div>
    );
}