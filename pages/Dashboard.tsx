import React from 'react';
import { Link } from 'react-router-dom';
import { useFinancialData } from '../services/dataService';
import { PromotoriaMessage } from '../components/PromotoriaMessage';

export const Dashboard: React.FC = () => {
    const { totalIncome, totalExpenses, balance, incomeBySede, expensesBySede, requests } = useFinancialData();

    const pendingRequests = requests.filter((r: any) => r.status === 'Pendiente').slice(0, 5);

    return (
        <div className="flex flex-col h-full font-sans">
            <div className="sticky top-0 z-10 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md border-b border-[#e7ebf3] dark:border-gray-800 px-6 py-4 lg:px-10">
                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-[#0d121b] dark:text-white text-2xl lg:text-3xl font-bold leading-tight tracking-[-0.033em]">SISTEMA SAN IGNACIO</h1>
                        <p className="text-[#4c669a] dark:text-gray-400 text-sm font-normal leading-normal">Bienvenido, Promotor. Revisando Loyola y Recalde.</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link to="/income" className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium shadow-md hover:bg-emerald-700 transition-colors">
                            <span className="material-symbols-outlined text-lg">monetization_on</span>
                            <span>Registrar Ingreso</span>
                        </Link>
                        <Link to="/accounting" className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium shadow-md hover:bg-primary/90 transition-colors">
                            <span className="material-symbols-outlined text-lg">add</span>
                            <span>Nueva Solicitud</span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="p-6 lg:p-10 flex flex-col gap-10 fade-in flex-1 max-w-[1600px] mx-auto w-full">
                <PromotoriaMessage />
                {/* Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Card 1: Ingresos */}
                    <div className="flex flex-col gap-6 rounded-[32px] p-8 bg-white dark:bg-[#1a2230] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                        <div className="flex justify-between items-start relative z-10">
                            <div className="flex flex-col gap-1">
                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Ingresos Totales</p>
                                <p className="text-emerald-500 text-[9px] font-black flex items-center gap-1 uppercase">
                                    <span className="material-symbols-outlined text-xs">sync</span> Sincronizado
                                </p>
                            </div>
                            <span className="material-symbols-outlined text-emerald-500 group-hover:scale-110 transition-transform">monetization_on</span>
                        </div>
                        <p className="text-[#0d121b] dark:text-white tracking-tighter text-4xl font-black italic tabular-nums">S/ {totalIncome.toLocaleString()}</p>
                        <div className="space-y-2 pt-4 border-t border-slate-50 dark:border-gray-800/50">
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                                <span>Loyola</span>
                                <span className="text-slate-900 dark:text-white font-black">S/ {incomeBySede('Loyola').toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                                <span>Recalde</span>
                                <span className="text-slate-900 dark:text-white font-black">S/ {incomeBySede('Recalde').toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Gastos */}
                    <div className="flex flex-col gap-6 rounded-[32px] p-8 bg-white dark:bg-[#1a2230] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                        <div className="flex justify-between items-start relative z-10">
                            <div className="flex flex-col gap-1">
                                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Gasto Ejecutado</p>
                                <p className="text-rose-500 text-[9px] font-black flex items-center gap-1 uppercase">
                                    <span className="material-symbols-outlined text-xs">analytics</span> Consolidado
                                </p>
                            </div>
                            <span className="material-symbols-outlined text-rose-500 group-hover:scale-110 transition-transform">payments</span>
                        </div>
                        <p className="text-[#0d121b] dark:text-white tracking-tighter text-4xl font-black italic tabular-nums">S/ {totalExpenses.toLocaleString()}</p>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-4 border-t border-slate-50 dark:border-gray-800/50">
                            <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter text-slate-400">
                                <span>Loyola</span>
                                <span className="text-slate-900 dark:text-white">{expensesBySede('Loyola').toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-[8px] font-black uppercase tracking-tighter text-slate-400">
                                <span>Recalde</span>
                                <span className="text-slate-900 dark:text-white">{expensesBySede('Recalde').toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Saldo */}
                    <div className="flex flex-col gap-6 rounded-[32px] p-8 bg-slate-900 dark:bg-slate-900 border border-white/10 shadow-2xl relative overflow-hidden group">
                        <div className="flex justify-between items-start relative z-10">
                            <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Saldo Disponible</p>
                            <span className="material-symbols-outlined text-emerald-400 group-hover:scale-110 transition-transform">savings</span>
                        </div>
                        <p className="text-white tracking-tighter text-4xl font-black italic tabular-nums">S/ {balance.toLocaleString()}</p>
                        <div className="space-y-2 pt-4 border-t border-white/5">
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/40">
                                <span>Loyola</span>
                                <span className="text-white">S/ {(incomeBySede('Loyola') - expensesBySede('Loyola')).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/40">
                                <span>Recalde</span>
                                <span className="text-white">S/ {(incomeBySede('Recalde') - expensesBySede('Recalde')).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Alerta */}
                    <div className="flex flex-col gap-6 rounded-[32px] p-8 bg-white dark:bg-[#1a2230] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                        <div className="flex justify-between items-start relative z-10">
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Alertas de Sede</p>
                            <span className="material-symbols-outlined text-amber-500 animate-pulse">warning</span>
                        </div>
                        <div className="flex flex-col gap-1">
                            <p className="text-[#0d121b] dark:text-white text-sm font-black uppercase italic tracking-tighter">Infraestructura Juliaca</p>
                            <p className="text-amber-600 text-[10px] font-black uppercase tracking-widest">Cerca del límite anual</p>
                        </div>
                        <div className="mt-auto pt-4 border-t border-slate-50 dark:border-gray-800/50">
                            <div className="w-full bg-slate-100 dark:bg-gray-800 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-amber-500 h-full w-[94%]"></div>
                            </div>
                            <p className="text-[9px] text-slate-400 font-black mt-2 uppercase tracking-widest">Ejecución: 94%</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Charts Section */}
                    <div className="lg:col-span-2 rounded-[40px] border border-slate-100 dark:border-gray-800 bg-white dark:bg-[#1a2230] p-10 shadow-xl">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-[#0d121b] dark:text-white text-xl font-black tracking-tight uppercase italic">Distribución Operativa</h3>
                                <p className="text-[#4c669a] dark:text-gray-400 text-xs font-medium mt-1 uppercase tracking-widest">Consolidado por Sede</p>
                            </div>
                            <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest">
                                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary/20"></div><span>Ingresos</span></div>
                                <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-primary"></div><span>Gastos</span></div>
                            </div>
                        </div>
                        <div className="relative h-[320px] w-full mt-4 flex items-end justify-around px-12 pb-6 bg-slate-50/50 dark:bg-gray-800/20 rounded-[32px] border border-slate-50 dark:border-gray-800/50">
                            <div className="flex flex-col items-center gap-4 w-1/3">
                                <div className="flex items-end gap-5 h-52">
                                    <div className="w-14 bg-primary/20 rounded-2xl transition-all" style={{ height: `${(incomeBySede('Loyola') / Math.max(1, totalIncome)) * 100}%` }}></div>
                                    <div className="w-14 bg-primary rounded-2xl shadow-xl transition-all" style={{ height: `${(expensesBySede('Loyola') / Math.max(1, totalExpenses)) * 100}%` }}></div>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter">Loyola-Puno</p>
                                </div>
                            </div>
                            <div className="flex flex-col items-center gap-4 w-1/3">
                                <div className="flex items-end gap-5 h-52">
                                    <div className="w-14 bg-indigo-500/20 rounded-2xl transition-all" style={{ height: `${(incomeBySede('Recalde') / Math.max(1, totalIncome)) * 100}%` }}></div>
                                    <div className="w-14 bg-indigo-500 rounded-2xl shadow-xl transition-all" style={{ height: `${(expensesBySede('Recalde') / Math.max(1, totalExpenses)) * 100}%` }}></div>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tighter">Recalde-Juliaca</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Area Status List */}
                    <div className="rounded-[40px] border border-slate-100 dark:border-gray-800 bg-white dark:bg-[#1a2230] p-10 shadow-xl flex flex-col justify-between">
                        <h3 className="text-[#0d121b] dark:text-white text-xl font-black mb-8 uppercase italic tracking-tighter">Estado de Áreas</h3>
                        <div className="flex flex-col gap-6">
                            {[
                                { area: "Contabilidad", val: "88%", colorCls: "bg-blue-500", textCls: "text-blue-600", bgCls: "bg-blue-50", icon: "calculate" },
                                { area: "RRHH", val: "72%", colorCls: "bg-indigo-500", textCls: "text-indigo-600", bgCls: "bg-indigo-50", icon: "groups" },
                                { area: "Logística", val: "94%", colorCls: "bg-rose-500", textCls: "text-rose-600", bgCls: "bg-rose-50", icon: "inventory_2" },
                                { area: "Secretaría", val: "45%", colorCls: "bg-amber-500", textCls: "text-amber-600", bgCls: "bg-amber-50", icon: "edit_note" },
                                { area: "Dirección", val: "61%", colorCls: "bg-emerald-500", textCls: "text-emerald-600", bgCls: "bg-emerald-50", icon: "corporate_fare" },
                            ].map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className={`${item.bgCls} dark:bg-gray-800 p-2.5 rounded-xl ${item.textCls}`}>
                                            <span className="material-symbols-outlined text-lg">{item.icon}</span>
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-tight italic">{item.area}</p>
                                            <div className="w-24 h-1 bg-slate-100 dark:bg-gray-800 rounded-full mt-1.5 overflow-hidden">
                                                <div className={`h-full ${item.colorCls} rounded-full`} style={{ width: item.val }}></div>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="text-sm font-black text-[#0d121b] dark:text-white italic tabular-nums">{item.val}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bottom Table Section */}
                <div className="flex flex-col gap-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-[#0d121b] dark:text-white text-[22px] font-bold leading-tight tracking-[-0.015em]">Solicitudes Pendientes</h2>
                        <Link to="/management" className="text-primary text-sm font-medium hover:underline">Ir a Notificaciones</Link>
                    </div>
                    <div className="rounded-[32px] border border-slate-100 dark:border-gray-800 bg-white dark:bg-[#1a2230] shadow-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 dark:bg-gray-800/50 border-b border-slate-100 dark:border-gray-800">
                                    <tr>
                                        {["ID Solicitud", "Departamento", "Monto", "Sede", "Fecha", "Estado"].map((h, i) => (
                                            <th key={i} className="py-5 px-6 text-[10px] font-black uppercase tracking-widest text-[#4c669a] dark:text-gray-400">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 dark:divide-gray-800">
                                    {pendingRequests.map((row: any, i: number) => (
                                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/50 transition-colors">
                                            <td className="py-5 px-6 text-sm font-bold text-slate-900 dark:text-white">{row.id}</td>
                                            <td className="py-5 px-6 text-xs font-black text-slate-600 dark:text-gray-300 uppercase italic">{row.type}</td>
                                            <td className="py-5 px-6 text-sm font-black text-slate-900 dark:text-white tabular-nums">S/ {row.amount.toLocaleString()}</td>
                                            <td className="py-5 px-6">
                                                <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${row.sede === 'Loyola' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                                    {row.sede}
                                                </span>
                                            </td>
                                            <td className="py-5 px-6 text-[10px] font-bold text-slate-400 uppercase">{row.date}</td>
                                            <td className="py-5 px-6">
                                                <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {pendingRequests.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="py-10 text-center text-slate-400 text-sm font-medium italic">No hay solicitudes pendientes</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};


export const DashboardVariant: React.FC = () => (
    <div className="bg-gray-100 min-h-screen flex font-sans">
        <div className="w-80 bg-[#0f2043] text-white flex flex-col justify-between hidden lg:flex sticky top-0 h-screen">
            <div className="p-4">
                <div className="flex gap-3 items-center px-2 py-4">
                    <div className="bg-white/10 rounded-full size-12 flex items-center justify-center font-bold text-xl">SI</div>
                    <div><h1 className="text-lg font-bold">San Ignacio</h1><p className="text-gray-400 text-xs">Finanzas</p></div>
                </div>
                <div className="mt-4 flex flex-col gap-1">
                    <div className="px-3 py-3 rounded-lg bg-white/10 border-l-4 border-[#800020]">Panel de Control</div>
                    <div className="px-3 py-3 text-gray-400 hover:text-white">Contabilidad</div>
                    <div className="px-3 py-3 text-gray-400 hover:text-white">Reportes</div>
                </div>
            </div>
            <div className="p-4 border-t border-white/10">
                <Link to="/" className="text-sm text-white">Salir</Link>
            </div>
        </div>
        <div className="flex-1 p-8">
            <h1 className="text-[#800020] text-3xl font-bold mb-6">Resumen Financiero (Variante)</h1>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-[#800020]">
                    <p className="text-gray-500 text-sm">Presupuesto</p>
                    <p className="text-[#0f2043] text-3xl font-bold">S/ 1.2M</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-sm border-t-4 border-[#800020]">
                    <p className="text-gray-500 text-sm">Gasto</p>
                    <p className="text-[#0f2043] text-3xl font-bold">S/ 850K</p>
                </div>
            </div>
            <p className="text-gray-500">Esta es una variante visual con paleta de colores institucional alternativa.</p>
        </div>
    </div>
);