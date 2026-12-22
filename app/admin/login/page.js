'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      router.push('/admin');
      router.refresh();
    } else {
      toast.error(data.error || 'Login failed');
    }
  }

  return (
    <div className="min-h-screen bg-white grid grid-cols-1 lg:grid-cols-12">
      {/* Left Fashion Editorial Visual */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-[#FBF8F8] border-r border-[#EDE7E8]">
        <Image
          src="/images/hero/hero-model.jpg"
          alt="ZIA TRENDS Luxury Ethnic Fashion"
          fill
          priority
          sizes="50vw"
          className="object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#262025]/65 via-[#262025]/10 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <span className="text-[11px] uppercase tracking-[0.26em] text-[#F1D79B] font-semibold block mb-2">
            Let&rsquo;s Set the Trend!
          </span>
          <h2 className="font-display text-4xl font-semibold leading-tight">
            ZIA TRENDS Management Studio
          </h2>
          <p className="text-sm text-white/85 mt-2 max-w-md">
            Curate collections, fulfill orders, manage inventory, and track store performance from one refined workspace.
          </p>
        </div>
      </div>

      {/* Right Clean White Login Panel */}
      <div className="lg:col-span-6 flex items-center justify-center px-5 py-12 bg-white">
        <form
          onSubmit={submit}
          className="w-full max-w-[400px] bg-white rounded-[18px] border border-[#EDE7E8] p-8 sm:p-10 shadow-[0_12px_40px_-16px_rgba(40,20,30,0.08)]"
        >
          <div className="text-center mb-8">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <Image
                src="/logo.png"
                alt="ZIA TRENDS"
                fill
                sizes="96px"
                className="object-contain"
                priority
              />
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-[0.06em] text-[#871C45]">
              ZIA TRENDS
            </h1>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#AE7C28] font-semibold mt-1">
              Admin Access
            </p>
            <div className="h-px w-14 bg-[#D5A64A] mx-auto mt-4" />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#777078] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                placeholder="admin@ziatrends.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="zia-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#777078] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="zia-input w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="btn-primary w-full mt-7 text-xs uppercase tracking-[0.16em] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShieldCheck size={15} />
            <span>{loading ? 'Authenticating…' : 'Sign In to Dashboard'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
