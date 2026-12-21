import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Eye, EyeOff, Mail, Lock, LoaderCircle, AlertCircle } from "lucide-react";
import LogoImg from "../img/logo.jpg";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pending = useRef(false);
  const navigate = useNavigate();
  const reduced = useReducedMotion();

  const handleLogin = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    pending.current = true;
    setError("");
    setLoading(true);
    try {
      await authService.login(email.trim(), password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err?.code === "auth/network-request-failed"
        ? "No pudimos conectarnos. Revisá tu conexión e intentá nuevamente."
        : err?.code === "auth/too-many-requests"
        ? "Demasiados intentos. Esperá unos minutos antes de volver a intentar."
        : "No pudimos iniciar sesión. Revisá tu correo y contraseña.");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  };

  const field = "min-h-12 w-full rounded-xl border border-brand-border bg-white py-3 pl-11 text-base text-brand-dark outline-none transition-colors placeholder:text-[#93A094] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 disabled:opacity-60";

  return (
    <main className="flex min-h-dvh flex-col bg-[#F2F4ED] text-brand-dark" style={{ backgroundImage: "radial-gradient(ellipse at 15% 0%, #DCE8D3 0%, transparent 53%), radial-gradient(ellipse at 90% 95%, #D9DFC1 0%, transparent 45%)" }}>
      <header className="mx-auto flex w-full max-w-6xl px-5 py-5 sm:px-8 sm:py-7">
        <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/80 bg-white/55 px-3.5 text-sm font-medium shadow-sm backdrop-blur-md transition-colors hover:bg-white"><ArrowLeft size={17} /> Volver al inicio</Link>
      </header>
      <div className="flex flex-1 items-center justify-center px-4 py-5 sm:py-8">
        <motion.section initial={reduced ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }} className="w-full max-w-[440px] rounded-[28px] border border-white/90 bg-white/85 p-6 shadow-[0_20px_65px_rgba(52,78,65,.10)] backdrop-blur-xl sm:p-10">
          <div className="mb-8 text-center">
            <img src={LogoImg} className="mx-auto mb-5 h-24 w-24 object-contain mix-blend-multiply" alt="Como Perros y Gatos" />
            <h1 className="font-serif text-[29px] font-semibold leading-tight tracking-tight">Panel de administración</h1>
            <p className="mt-2 text-sm text-[#69796D]">Ingresá para gestionar las fichas de adopción.</p>
          </div>
          {error && <div role="alert" className="mb-5 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}
          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-2">
              <label htmlFor="admin-email" className="text-sm font-semibold">Correo electrónico</label>
              <div className="relative">
                <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-primary" />
                <input id="admin-email" name="email" type="email" autoComplete="username" required disabled={loading} className={field + " pr-3"} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@email.com" />
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor="admin-password" className="text-sm font-semibold">Contraseña</label>
              <div className="relative">
                <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-primary" />
                <input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required disabled={loading} className={field + " pr-12"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Ingresá tu contraseña" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} aria-pressed={showPassword} className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[#728376] hover:bg-brand-light/40">{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-dark px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary disabled:opacity-60">{loading ? <><LoaderCircle size={18} className="animate-spin" /> Iniciando sesión…</> : "Iniciar sesión"}</button>
          </form>
          <p className="mt-6 text-center text-xs text-[#69796D]">Acceso exclusivo para personal autorizado.</p>
        </motion.section>
      </div>
      <footer className="px-4 py-5 text-center text-xs text-brand-dark/70">Desarrollado por <span className="font-semibold">G. Pasquinelli</span></footer>
    </main>
  );
}
