import React, { useState } from "react";
import { 
  X, 
  Mail, 
  Lock, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck, 
  Key, 
  AlertCircle,
  Eye,
  EyeOff
} from "lucide-react";
import { 
  registerWithEmail, 
  loginWithEmail, 
  loginWithGoogle, 
  logoutUser, 
  UserProfile 
} from "../authService";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onOpenAdmin?: () => void;
  triggerToast: (msg: string) => void;
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  currentUser, 
  onOpenAdmin,
  triggerToast 
}: AuthModalProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      if (isRegister) {
        if (!name.trim()) {
          throw new Error("Please enter your name.");
        }
        await registerWithEmail(email, password, name);
        triggerToast("✨ Welcome to Hawlet Collection! Registration successful.");
      } else {
        await loginWithEmail(email, password);
        triggerToast("🗝️ Welcome back! Successfully logged in.");
      }
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Authentication failed. Please verify your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      await loginWithGoogle();
      triggerToast("✨ Logged in successfully with Google!");
      onClose();
    } catch (err: any) {
      console.error(err);
      let friendlyError = err.message || "Google Sign-In failed.";
      if (err.code === "auth/popup-closed-by-user" || err.message?.includes("popup-closed-by-user")) {
        friendlyError = "The login popup was closed before completion. If you are using the embedded preview, please use standard Email Login/Register, open the app in a new tab, or use the quick Demo Admin login helper below.";
      } else if (err.code === "auth/popup-blocked" || err.message?.includes("popup-blocked")) {
        friendlyError = "The login popup was blocked by your browser. Please allow popups, open the app in a new tab, or use the quick Demo Admin login helper below.";
      }
      setErrorMsg(friendlyError);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      try {
        await loginWithEmail("admin@hawlet.com", "hawlet2026");
      } catch (loginErr: any) {
        if (
          loginErr.code === "auth/user-not-found" || 
          loginErr.message?.includes("user-not-found") || 
          loginErr.code === "auth/invalid-credential" || 
          loginErr.message?.includes("invalid-credential")
        ) {
          await registerWithEmail("admin@hawlet.com", "hawlet2026", "Hawlet Boutique Admin");
        } else {
          throw loginErr;
        }
      }
      triggerToast("👑 Logged in successfully as Demo Admin!");
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Demo Admin login failed: " + (err.message || err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      triggerToast("👋 Logged out successfully. See you again soon!");
      onClose();
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to log out.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md bg-[#fffbfa] border border-[#ffd1d9] rounded-sm shadow-xl overflow-hidden relative font-sans">
        
        {/* Header decoration */}
        <div className="h-1.5 bg-[#801325] w-full" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-all focus:outline-none cursor-pointer"
        >
          <X size={18} />
        </button>

        {currentUser ? (
          /* LOGGED IN ACCOUNT PROFILE VIEW */
          <div className="p-6 md:p-8 text-center">
            <div className="flex flex-col items-center">
              {currentUser.photoURL ? (
                <img 
                  src={currentUser.photoURL} 
                  alt={currentUser.displayName || ""} 
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#C8A46B] shadow-sm mb-4"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center border border-stone-200 text-stone-600 font-bold text-xl mb-4">
                  {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : "U"}
                </div>
              )}
              
              <h3 className="text-base font-black uppercase tracking-wider text-stone-800">
                {currentUser.displayName}
              </h3>
              
              <div className="flex items-center space-x-1.5 mt-1 bg-stone-100 px-2 py-0.5 rounded-xs">
                {currentUser.role === "admin" ? (
                  <>
                    <ShieldCheck size={12} className="text-amber-600" />
                    <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">
                      Store Administrator
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">
                    Valued Member
                  </span>
                )}
              </div>

              <p className="text-xs text-stone-500 font-semibold mt-2">
                {currentUser.email}
              </p>
              
              <div className="w-full border-t border-stone-150 my-5 pt-4 text-left space-y-2.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span className="font-extrabold text-[10px] uppercase text-stone-400">Account ID</span>
                  <span className="font-mono text-[10px] font-semibold text-stone-800 select-all">{currentUser.uid.slice(0, 16)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-extrabold text-[10px] uppercase text-stone-400">Registered</span>
                  <span className="font-semibold text-stone-700">{new Date(currentUser.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="w-full space-y-2.5">
                {currentUser.role === "admin" && onOpenAdmin && (
                  <button
                    onClick={() => {
                      onOpenAdmin();
                      onClose();
                    }}
                    className="w-full py-2.5 bg-[#801325] hover:bg-[#680f1e] text-white text-[10px] font-black uppercase tracking-widest rounded-xs flex items-center justify-center space-x-2 transition-all shadow-xs cursor-pointer focus:outline-none"
                  >
                    <Key size={12} />
                    <span>Enter Administration Area</span>
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  disabled={loading}
                  className="w-full py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 hover:text-stone-900 text-[10px] font-black uppercase tracking-widest rounded-xs flex items-center justify-center space-x-2 transition-all cursor-pointer focus:outline-none"
                >
                  <LogOut size={12} />
                  <span>{loading ? "Signing Out..." : "Sign Out"}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* SIGN IN / REGISTER FORM */
          <div className="p-6 md:p-8">
            <div className="mb-6 text-center">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-[#801325]">
                {isRegister ? "Join Hawlet Collection" : "Boutique Member Portal"}
              </h3>
              <p className="text-[11px] text-stone-550 font-bold uppercase tracking-wider mt-1.5 leading-relaxed">
                {isRegister ? "Create an account to track orders & wishlist" : "Sign in to manage your fashion collections"}
              </p>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-150 rounded-xs flex items-start space-x-2">
                <AlertCircle size={14} className="text-red-650 shrink-0 mt-0.5" />
                <span className="text-[10px] font-bold text-red-700 leading-normal">
                  {errorMsg}
                </span>
              </div>
            )}

            <form onSubmit={handleAuthAction} className="space-y-4">
              {isRegister && (
                <div className="space-y-1">
                  <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon size={12} className="text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs px-8 py-2.5 border border-stone-200 bg-white focus:border-stone-400 focus:outline-none rounded-xs font-semibold text-stone-800"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={12} className="text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs px-8 py-2.5 border border-stone-200 bg-white focus:border-stone-400 focus:outline-none rounded-xs font-semibold text-stone-800"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="block text-[9px] font-extrabold uppercase text-stone-500 tracking-wider">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock size={12} className="text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs px-8 py-2.5 border border-stone-200 bg-white focus:border-stone-400 focus:outline-none rounded-xs font-semibold text-stone-800"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 focus:outline-none cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#801325] hover:bg-[#680f1e] text-white text-[10px] font-black uppercase tracking-widest rounded-xs flex items-center justify-center space-x-1 transition-all shadow-xs cursor-pointer focus:outline-none disabled:bg-stone-400"
              >
                <span>{loading ? "Processing..." : isRegister ? "Create Account" : "Sign In"}</span>
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-stone-150"></div>
              <span className="flex-shrink mx-3 text-[9px] text-stone-450 font-black uppercase tracking-widest">or continue with</span>
              <div className="flex-grow border-t border-stone-150"></div>
            </div>

            {/* Google Login Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-2.5 bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 hover:text-stone-900 text-[10px] font-black uppercase tracking-widest rounded-xs flex items-center justify-center space-x-2.5 transition-all cursor-pointer focus:outline-none"
            >
              <svg className="w-4.5 h-4.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.53-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-8.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.11 0-5.74-2.11-6.68-4.96H1.21v3.15C3.18 21.88 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.32 14.24c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.51H1.21C.44 8.05 0 9.77 0 11.6s.44 3.55 1.21 5.09l4.11-2.45z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.18 2.12 1.21 5.09l4.11 3.15c.94-2.85 3.57-4.96 6.68-4.96z"
                />
              </svg>
              <span>{loading ? "Connecting..." : "Google Account"}</span>
            </button>

            {/* Sandbox Quick-Access Bypass */}
            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-stone-150 border-dashed"></div>
              <span className="flex-shrink mx-3 text-[9px] text-amber-600/75 font-black uppercase tracking-widest">or sandbox quick-access</span>
              <div className="flex-grow border-t border-stone-150 border-dashed"></div>
            </div>

            <button
              type="button"
              onClick={handleDemoAdminLogin}
              disabled={loading}
              className="w-full py-2.5 bg-amber-50 hover:bg-amber-100/70 border border-amber-200 text-amber-800 text-[10px] font-black uppercase tracking-widest rounded-xs flex items-center justify-center space-x-2 transition-all cursor-pointer focus:outline-none"
              title="Click here to bypass any pop-up blocks and log in as standard Demo Admin"
            >
              <ShieldCheck size={13} className="text-amber-600" />
              <span>Login as Demo Admin (Bypass Iframe Popup)</span>
            </button>

            {/* Form Toggle Link */}
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-[10px] font-bold uppercase tracking-wider text-stone-500 hover:text-[#801325] transition-colors focus:outline-none cursor-pointer"
              >
                {isRegister ? "Already have an account? Sign In" : "New to the Collection? Create Account"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
