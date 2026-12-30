import React from "react";
import { ArrowLeft, KeyRound, ServerCog, ShieldCheck, Terminal } from "lucide-react";

interface ForgetPasswordProps {
  onBackToLogin: () => void;
}

const ForgetPassword: React.FC<ForgetPasswordProps> = ({ onBackToLogin }) => {
  return (
    <div className="min-h-screen bg-[#040711] flex flex-col justify-center items-center px-4 sm:px-6 relative overflow-x-clip py-12">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-indigo-600/[0.12] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-cyan-500/[0.08] rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-md flex items-center justify-between mb-8 z-10">
        <button
          onClick={onBackToLogin}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Back to Login</span>
        </button>

        <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-400/20">
          Server Managed
        </span>
      </div>

      <div className="w-full max-w-md rounded-3xl bg-[#090e1c]/95 border border-white/10 p-8 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl relative z-10 space-y-6">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mb-4">
            <KeyRound className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Admin Password Reset
          </h1>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            All 4 CodeStorm administrator accounts (name, email, role, bcrypt-hashed password) are stored exclusively in MongoDB.
          </p>
        </div>

        <div className="space-y-3 text-xs text-slate-300">
          <div className="p-4 rounded-2xl bg-[#050811] border border-white/[0.08] space-y-2">
            <div className="flex items-center gap-2 text-cyan-300 font-semibold">
              <ServerCog className="w-4 h-4" />
              <span>How to rotate an admin password</span>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-400 leading-relaxed">
              <li>If you know your current password, sign in and update it under <strong>Settings → Change Password</strong> (saved in MongoDB).</li>
              <li>If locked out, ask another admin to remove/re-add your slot or update your bcrypt hash in the MongoDB <code className="text-cyan-300 font-mono">admins</code> collection.</li>
              <li>All admin profiles and credentials live strictly in MongoDB (none in <code className="text-cyan-300 font-mono">.env</code>).</li>
            </ol>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/20 flex items-start gap-2.5 text-emerald-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Tip: You may store either a strong plain-text password or a <strong>bcrypt hash</strong> (<code className="font-mono text-white">$2b$10$...</code>) in <code className="font-mono text-white">.env</code>.
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] flex items-center gap-2.5 text-slate-400 font-mono text-[11px]">
            <Terminal className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>MongoDB Collection: admins (max 4 accounts)</span>
          </div>
        </div>

        <button
          onClick={onBackToLogin}
          className="w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-sm shadow-lg hover:shadow-cyan-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Sign In</span>
        </button>
      </div>
    </div>
  );
};

export default ForgetPassword;
