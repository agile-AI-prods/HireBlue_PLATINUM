"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

declare global {
  interface Window { bootstrap?: any }
}

// bootstrap modal helper
const closeModals = () => {
  if (typeof window === 'undefined') return;
  const open = document.querySelector('.modal.show') as any;
  if (open) {
    // @ts-ignore
    if (window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(open)?.hide();
    } else {
      (open.querySelector('.closed-modal') as HTMLButtonElement | null)?.click();
    }
  }
}

interface Props {
  role: 'candidate' | 'employer';
}

const FormContent = ({ role }: Props) => {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // First, register the user
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role, fullName })
      });
      if (!res.ok) {
        const data = await res.json().catch(()=>({ error: 'Registration failed' }));
        throw new Error(data.error || 'Registration failed');
      }
      
      // Close modal and go to confirm email screen
      closeModals();
      router.push('/confirm-email');
    } catch (err:any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="form-group">
        <label className="dark:text-white">Email Address</label>
        <input type="email" name="email" placeholder="you@example.com" required value={email} onChange={(e)=>setEmail(e.target.value)} />
      </div>
      {/* name */}

      <div className="form-group">
        <label className="dark:text-white">Full Name</label>
        <input type="text" name="fullName" placeholder="John Doe" required value={fullName} onChange={(e)=>setFullName(e.target.value)} />
      </div>

      <div className="form-group">
        <label className="dark:text-white">Password</label>
        <input id="password-field" type="password" name="password" placeholder="Password" required value={password} onChange={(e)=>setPassword(e.target.value)} />
      </div>
      {/* password */}

      {error && <div className="ui-danger mb-2">{error}</div>}
      <div className="form-group">
        <button className="theme-btn btn-style-one" type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </div>
      {/* login */}
    </form>
  );
};

export default FormContent;
