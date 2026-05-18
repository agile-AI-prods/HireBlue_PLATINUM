"use client";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

export default function DeleteAccountPage() {
  const router = useRouter();

  const onDelete = async () => {
    if (!confirm("This will permanently delete your account. Continue?")) return;
    const res = await fetch('/api/account/delete', { method: 'DELETE' });
    if (res.ok) {
      await signOut({ callbackUrl: '/' });
    }
  };

  return (
    <div className="auto-container layout-pt-60 layout-pb-60">
      <h2>Delete Account</h2>
      <p>This action is irreversible and will remove your profile and documents.</p>
      <button className="theme-btn btn-style-three" onClick={onDelete}>Delete My Account</button>
    </div>
  );
}


