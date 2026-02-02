import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { useFinancialData } from '../services/dataService';

export const Landing: React.FC = () => {
    const SectionCard = ({ title, links, color }: { title: string, links: any[], color: string }) => (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-shadow">
            <h3 className={`text-lg font-bold mb-4 flex items-center gap-2 text-${color}-600 dark:text-${color}-400`}>
                {title}
            </h3>
            <div className="flex flex-col gap-2">
                {links.map((l: any) => (
                    <Link key={l.to} to={l.to} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-600 dark:text-slate-300 transition-colors group">
                        <span className={`material-symbols-outlined text-xl group-hover:text-${color}-500 transition-colors`}>{l.icon}</span>
                        <span className="text-sm font-medium">{l.label}</span>
                        <span className="material-symbols-outlined text-sm ml-auto opacity-0 group-hover:opacity-100 transition-opacity">arrow_forward</span>
                    </Link>
                ))}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center p-6 font-sans">
            <div className="max-w-4xl w-full py-12">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center size-20 bg-primary rounded-2xl text-white mb-6 shadow-xl shadow-primary/30">
                        <span className="material-symbols-outlined text-5xl">account_balance</span>
                    </div>
                    <h1 className="text-5xl font-black text-slate-900 dark:text-white mb-3 tracking-tight italic uppercase">SAN IGNACIO</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-xl font-medium">Ecosistema Financiero Institucional</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <SectionCard title="Accesos" links={[
                        { to: "/login", label: "Login Estándar", icon: "login" },
                        { to: "/login-blue", label: "Login Identidad", icon: "badge" },
                    ]} color="blue" />

                    <SectionCard title="Módulos Principales" links={[
                        { to: "/dashboard", label: "Dashboard Maestro", icon: "grid_view" },
                        { to: "/approvals", label: "Centro de Control", icon: "verified" },
                    ]} color="indigo" />

                    <SectionCard title="Áreas Operativas" links={[
                        { to: "/accounting", label: "Contabilidad", icon: "calculate" },
                        { to: "/logistics", label: "Logística", icon: "inventory_2" },
                        { to: "/hr", label: "Recursos Humanos", icon: "groups" },
                    ]} color="emerald" />

                    <SectionCard title="Inteligencia" links={[
                        { to: "/reports", label: "Reportes Inteligentes", icon: "analytics" },
                        { to: "/ai-scanner", label: "Escáner AI", icon: "document_scanner" },
                    ]} color="amber" />
                </div>
            </div>
        </div>
    );
};

export const Login: React.FC = () => {
    const { setCurrentUser, addAuditLog } = useFinancialData();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (mode === 'login') {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                if (data.user) {
                    setCurrentUser({ email: data.user.email, id: data.user.id });
                    addAuditLog('Login', `Usuario ${data.user.email} inició sesión`, data.user.email);
                }
                navigate('/dashboard');
            } else {
                const { error, data } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                if (data.user && data.session) {
                    setCurrentUser({ email: data.user.email, id: data.user.id });
                    addAuditLog('Registro', `Nuevo usuario registrado: ${data.user.email}`, data.user.email);
                    setMessage("Registro exitoso.");
                    setTimeout(() => navigate('/dashboard'), 1000);
                } else {
                    setMessage("Registro exitoso. Verifique su correo.");
                }
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#f8fafc] dark:bg-[#0f172a] overflow-hidden p-6 font-sans">
            <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.05]"
                style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

            <div className="relative z-10 w-full max-w-[480px] animate-in slide-in-from-bottom-5 duration-700">
                <div className="mb-10 flex flex-col items-center">
                    <div className="h-20 w-20 rounded-[28px] bg-primary shadow-2xl shadow-primary/20 flex items-center justify-center mb-6">
                        <span className="material-symbols-outlined text-white text-4xl">account_balance</span>
                    </div>
                    <h1 className="text-[#0d121b] dark:text-white text-3xl font-black tracking-tight italic uppercase">SAN IGNACIO</h1>
                    <p className="text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] mt-2">Plataforma Estándar</p>
                </div>

                <div className="w-full rounded-[40px] bg-white dark:bg-[#1a2230] shadow-2xl border border-slate-100 dark:border-slate-800 p-10 lg:p-12 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>

                    <div className="mb-10 text-center relative z-10">
                        <h2 className="text-[#0d121b] dark:text-white text-2xl font-black uppercase italic tracking-tight">
                            {mode === 'login' ? 'Bienvenido' : 'Crear Cuenta'}
                        </h2>
                        <p className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase mt-2 tracking-widest leading-relaxed">
                            {mode === 'login' ? 'Identificación Requerida' : 'Nuevo Registro de Usuario'}
                        </p>
                    </div>

                    {error && <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center border border-rose-100 dark:border-rose-900/50">{error}</div>}
                    {message && <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center border border-emerald-100 dark:border-emerald-900/50">{message}</div>}

                    <form className="flex flex-col gap-6 relative z-10" onSubmit={handleSubmit}>
                        <div className="space-y-2">
                            <label className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] px-1">Correo Electrónico</label>
                            <input
                                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-sm font-bold h-14 px-6 outline-none focus:ring-4 focus:ring-primary/5 border border-transparent focus:border-primary/20 transition-all dark:text-white"
                                placeholder="usuario@institucion.pe"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] px-1">Contraseña</label>
                            <input
                                className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-sm font-bold h-14 px-6 outline-none focus:ring-4 focus:ring-primary/5 border border-transparent focus:border-primary/20 transition-all dark:text-white"
                                placeholder="••••••••"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full mt-4 h-16 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 group/btn"
                        >
                            {loading ? 'Procesando...' : (mode === 'login' ? 'Entrar' : 'Registrar')}
                            <span className="material-symbols-outlined text-lg group-hover/btn:translate-x-1 transition-transform">{mode === 'login' ? 'login' : 'person_add'}</span>
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-slate-50 dark:border-slate-800/50 flex flex-col gap-4 items-center">
                        <button
                            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                            className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors flex items-center gap-2"
                        >
                            {mode === 'login' ? '¿No tiene cuenta? Regístrese' : '¿Ya tiene cuenta? Ingrese'}
                            <span className="material-symbols-outlined text-sm">arrow_forward_ios</span>
                        </button>
                    </div>
                </div>

                <div className="mt-12 flex justify-center gap-10">
                    <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors">Volver al Inicio</Link>
                    <a className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors" href="#">Soporte Técnico</a>
                </div>
            </div>
        </div>
    );
};

export const LoginBlue: React.FC = () => (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden p-6 bg-[#001233] text-slate-900 font-sans">
        <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#00205b] via-[#001233] to-black"></div>
        <div className="relative z-10 w-full max-w-[480px] flex flex-col items-center animate-in fade-in duration-1000">
            <div className="mb-10 flex flex-col items-center text-white drop-shadow-[0_20px_20px_rgba(0,0,0,0.4)]">
                <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-[32px] bg-white/5 shadow-inner ring-1 ring-white/20 backdrop-blur-2xl">
                    <span className="material-symbols-outlined text-white text-5xl">account_balance</span>
                </div>
                <h1 className="text-4xl font-black tracking-tight text-center italic uppercase">SAN IGNACIO</h1>
                <p className="mt-2 text-[10px] font-black tracking-[0.4em] uppercase text-blue-400/80">Identidad Corporativa</p>
            </div>

            <div className="w-full overflow-hidden rounded-[40px] bg-white shadow-[0_40px_100px_-20px_rgba(0,0,0,0.5)] relative">
                <div className="h-2 w-full bg-gradient-to-r from-[#00205b] via-[#800020] to-[#00205b]"></div>
                <div className="p-12">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-black text-[#001233] uppercase italic tracking-tight mb-2">Acceso Reservado</h2>
                        <div className="h-1 w-12 bg-blue-600 mx-auto rounded-full"></div>
                    </div>
                    <form className="flex flex-col gap-6" onSubmit={(e) => { e.preventDefault(); window.location.href = '/#/dashboard-maroon'; }}>
                        <div className="space-y-2">
                            <label className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] px-1">ID Corporativo</label>
                            <input className="h-14 w-full rounded-2xl border border-slate-100 px-6 text-sm font-bold bg-slate-50 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="USUARIO-XYZ" type="text" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] px-1">Token de Seguridad</label>
                            <input className="h-14 w-full rounded-2xl border border-slate-100 px-6 text-sm font-bold bg-slate-50 outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" placeholder="••••••••" type="password" />
                        </div>
                        <button type="submit" className="mt-6 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-[#001233] text-xs font-black uppercase tracking-[0.3em] text-white shadow-2xl hover:bg-black transition-all group">
                            <span>Validar y Entrar</span>
                            <span className="material-symbols-outlined text-lg group-hover:rotate-45 transition-transform">security</span>
                        </button>
                    </form>
                </div>
            </div>
            <Link to="/" className="mt-12 text-[10px] font-black uppercase tracking-[0.3em] text-blue-200/30 hover:text-white transition-colors border-b border-white/0 hover:border-white/20 pb-1">Retornar al Sistema Base</Link>
        </div>
    </div>
);