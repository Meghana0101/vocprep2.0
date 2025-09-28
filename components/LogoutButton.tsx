"use client";

import { signOut as firebaseSignOut } from "firebase/auth";
import { auth } from "@/firebase/client";
import { toast } from "sonner";

export default function LogoutButton() {
  const handleLogout = async () => {
    try {
      await firebaseSignOut(auth);
      await fetch("/api/logout", { method: "POST" });
      toast.success("Signed out successfully.");
      window.location.assign("/sign-in");
    } catch (error) {
      toast.error("Failed to sign out. Please try again.");
    }
  };

  return (
    <button onClick={handleLogout} className="btn btn-primary">
      Logout
    </button>
  );
}