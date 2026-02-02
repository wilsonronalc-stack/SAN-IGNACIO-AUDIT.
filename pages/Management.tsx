import React from 'react';
import { PromotoriaMessage } from '../components/PromotoriaMessage';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { useFinancialData } from '../services/dataService';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const Approvals: React.FC = () => {
    const { requests, updateRequestStatus } = useFinancialData();
    // Mocking user role for access control
    const [userRole] = React.useState<'Contabilidad' | 'Promotoria' | 'Visitante'>('Contabilidad');

    const handleExportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(requests);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Requerimientos");
        XLSX.writeFile(workbook, "Control_Aprobaciones.xlsx");
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Centro de Aprobaciones", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Tipo', 'Concepto', 'Sede', 'Monto', 'Estado']],
            body: requests.map((r: any) => [r.id, r.type, r.concept || r.category, r.sede, r.amount.toFixed(2), r.status]),
            startY: 20,
            styles: { font: 'helvetica', fontSize: 10 },
            headStyles: { fillColor: [15, 23, 42] }
        });
        doc.save("Control_Aprobaciones.pdf");
    };

    const barData = {
        labels: ['Contabilidad', 'Logística', 'Mantenimiento', 'Estratégico'],
        datasets: [{
            label: 'Inversión por Área (S/)',
            data: [
                requests.filter((r: any) => r.type === 'accounting').reduce((sum: number, r: any) => sum + r.amount, 0),
                requests.filter((r: any) => r.type === 'logistics').reduce((sum: number, r: any) => sum + r.amount, 0),
                requests.filter((r: any) => r.type === 'maintenance').reduce((sum: number, r: any) => sum + r.amount, 0),
                requests.filter((r: any) => r.type === 'strategic').reduce((sum: number, r: any) => sum + r.amount, 0),
            ],
            backgroundColor: ['#3b82f6', '#f59e0b', '#8b5cf6', '#f43f5e'],
            borderRadius: 16,
            borderSkipped: false,
        }]
    };


    return (
        <div className="p-6 lg:p-10 fade-in font-sans space-y-10 max-w-[1400px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100 dark:border-gray-800 pb-12">
                <div className="flex flex-col gap-4 max-w-2xl">
                    <div className="flex items-center gap-3">
                        <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Auditoría Financiera</span>
                        <div className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 tracking-widest uppercase">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Sistema de Validación
                        </div>
                    </div>
                    <h2 className="text-[#0d121b] dark:text-white text-4xl md:text-[52px] font-black leading-none tracking-[-0.06em]">Panel de <span className="text-primary underline decoration-primary/20">Aprobaciones</span></h2>
                    <p className="text-slate-500 dark:text-[#94a3b8] text-lg font-medium max-w-lg italic">Gestión jerárquica de recursos y validación estratégica de gastos institucionales.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={handleExportExcel} className="flex items-center gap-3 bg-white dark:bg-gray-800 text-slate-900 dark:text-white px-8 py-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all shadow-xl border border-slate-100 dark:border-gray-700 hover:-translate-y-1">
                        <span className="material-symbols-outlined text-sm">table_view</span> EXCEL
                    </button>
                    <button onClick={handleExportPDF} className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all shadow-2xl hover:-translate-y-1 border-t border-white/10">
                        <span className="material-symbols-outlined text-sm text-rose-400">picture_as_pdf</span> PDF
                    </button>
                </div>
            </div>

            {/* Metrics Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-[#1a2230] p-12 rounded-[48px] border border-slate-100 dark:border-gray-800 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] dark:shadow-none h-[440px] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-40 transition-all group-hover:bg-primary/10"></div>
                    <div className="flex items-center justify-between mb-10 relative z-10">
                        <div>
                            <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">Curva de Requerimientos</h3>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Análisis por departamento</p>
                        </div>
                        <div className="w-12 h-12 bg-slate-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center text-slate-300">
                            <span className="material-symbols-outlined">query_stats</span>
                        </div>
                    </div>
                    <div className="h-[280px] relative z-10">
                        <Bar
                            data={barData}
                            options={{
                                maintainAspectRatio: false,
                                plugins: { legend: { display: false } },
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        grid: { color: 'rgba(0,0,0,0.02)', drawTicks: false },
                                        border: { display: false },
                                        ticks: { font: { weight: 'bold', size: 10 }, color: '#94a3b8' }
                                    },
                                    x: {
                                        grid: { display: false },
                                        border: { display: false },
                                        ticks: { font: { weight: 'bold', size: 10 }, color: '#94a3b8' }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-6">
                    <div className="bg-gradient-to-br from-[#0f172a] to-[#334155] p-10 rounded-[48px] shadow-2xl flex-1 flex flex-col justify-center relative overflow-hidden group">
                        <div className="absolute right-[-40px] bottom-[-40px] text-white/5 group-hover:text-white/10 transition-all group-hover:rotate-12">
                            <span className="material-symbols-outlined text-[200px]">pending_actions</span>
                        </div>
                        <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] mb-3 font-sans">En Trámite</p>
                        <h4 className="text-5xl font-black text-white tracking-tighter italic font-sans">S/ {requests.reduce((sum, r: any) => sum + r.amount, 0).toLocaleString()}</h4>
                        <div className="mt-8 flex items-center gap-2">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0f172a] bg-slate-700 flex items-center justify-center text-[10px] font-black font-sans">U{i}</div>)}
                            </div>
                            <span className="text-white/40 text-[10px] font-black uppercase tracking-widest font-sans ml-2">+{requests.filter((r: any) => r.status === 'Pendiente').length} pendientes</span>
                        </div>
                    </div>
                    <div className="bg-emerald-600 p-10 rounded-[48px] shadow-2xl flex-1 flex flex-col justify-center relative overflow-hidden group">
                        <div className="absolute right-[-40px] bottom-[-40px] text-white/10 group-hover:text-white/20 transition-all font-sans">
                            <span className="material-symbols-outlined text-[200px]">check_circle</span>
                        </div>
                        <p className="text-emerald-100 text-[10px] font-black uppercase tracking-[0.3em] mb-3 font-sans">Conciliado Hoy</p>
                        <h4 className="text-5xl font-black text-white tracking-tighter italic font-sans">S/ {requests.filter((r: any) => r.status === 'Aprobado').reduce((sum, r: any) => sum + r.amount, 0).toLocaleString()}</h4>
                        <p className="text-emerald-200/50 text-[10px] font-black uppercase tracking-widest mt-6 font-sans">Meta diaria: 85% completada</p>
                    </div>
                </div>
            </div>

            {/* Approvals Record */}
            <div className="bg-white dark:bg-[#1a2230] rounded-[56px] border border-slate-100 dark:border-gray-800 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.1)] overflow-hidden">
                <div className="px-12 py-10 border-b border-slate-50 dark:border-gray-800 flex justify-between items-center bg-slate-50/20 dark:bg-gray-800/10">
                    <div>
                        <h3 className="font-black text-slate-900 dark:text-white text-2xl tracking-tighter uppercase italic">Bitácora de Conciliación</h3>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Registros financieros de alta prioridad</p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 px-6 py-2.5 rounded-full border border-slate-200 dark:border-gray-700 text-[10px] font-black text-slate-500 uppercase tracking-[0.1em] shadow-sm italic">
                        {requests.length} OPERACIONES ACTIVAS
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-separate border-spacing-y-0">
                        <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-black uppercase tracking-[0.2em] text-[10px]">
                            <tr>
                                <th className="px-12 py-8">ID Registro</th>
                                <th className="px-12 py-8">Unidad Responsable</th>
                                <th className="px-12 py-8">Concepto de Gasto</th>
                                <th className="px-12 py-8 text-right">Inversión Bruta</th>
                                <th className="px-12 py-8 text-center">Estatus Final</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-gray-800">
                            {requests.map((req: any) => (
                                <tr key={req.id} className="hover:bg-primary/[0.01] transition-all group font-sans">
                                    <td className="px-12 py-8">
                                        <span className="font-black text-primary text-xs tracking-widest bg-primary/5 px-3 py-1 rounded-lg">{req.id}</span>
                                        <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase">{req.date}</p>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-2xl bg-slate-50 dark:bg-gray-800 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all">
                                                <span className="material-symbols-outlined text-sm">hub</span>
                                            </div>
                                            <span className="font-black text-slate-700 dark:text-white uppercase text-xs tracking-tighter italic">{req.type}</span>
                                        </div>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-slate-900 dark:text-white font-black text-sm uppercase tracking-tighter truncate max-w-[200px]">{req.category}</span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{req.concept}</span>
                                        </div>
                                    </td>
                                    <td className="px-12 py-8 text-right">
                                        <span className="text-slate-900 dark:text-white font-black text-lg italic tracking-tighter tabular-nums underline decoration-primary/20 underline-offset-4">S/ {req.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                    </td>
                                    <td className="px-12 py-8">
                                        <div className="flex justify-center flex-col gap-2">
                                            <select
                                                value={req.status}
                                                onChange={(e) => updateRequestStatus(req.id, e.target.value)}
                                                className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-[0.1em] border outline-none ${req.status === 'Aprobado' ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800' :
                                                    req.status === 'Pendiente' ? 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800' :
                                                        'bg-rose-50 text-rose-700 border-rose-100 dark:bg-rose-900/20 dark:border-rose-800'
                                                    } `}
                                            >
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="Aprobado">Aprobado</option>
                                                <option value="Rechazado">Rechazado</option>
                                            </select>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export const Reports: React.FC = () => {
    const { getAreaStats } = useFinancialData();
    // Mocking user role for access control
    const [userRole] = React.useState<'Contabilidad' | 'Promotoria' | 'Visitante'>('Contabilidad');

    const [period, setPeriod] = React.useState<'daily' | 'monthly'>('monthly');
    const [activeArea, setActiveArea] = React.useState('General');

    const areas = ['General', 'Contabilidad', 'Recursos Humanos', 'Logística', 'Dirección'];

    if (userRole !== 'Contabilidad' && userRole !== 'Promotoria') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-10 animate-in fade-in zoom-in-95 font-sans">
                <div className="w-24 h-24 bg-rose-100 dark:bg-rose-900/30 rounded-[32px] flex items-center justify-center text-rose-600 mb-4 shadow-2xl shadow-rose-200/20">
                    <span className="material-symbols-outlined text-5xl">lock_person</span>
                </div>
                <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight italic uppercase">Información Reservada</h2>
                <p className="text-slate-500 dark:text-gray-400 text-center max-w-md font-bold uppercase tracking-widest text-[10px] leading-relaxed">
                    Este panel de informes financieros es de acceso exclusivo para <span className="text-primary underline underline-offset-4">Dirección</span> y <span className="text-primary underline underline-offset-4">Contabilidad</span>.
                </p>
                <button
                    onClick={() => window.location.hash = '#/dashboard'}
                    className="mt-4 px-10 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-2xl"
                >
                    Regresar al Inicio
                </button>
            </div>
        );
    }

    const currentStats = getAreaStats(activeArea);

    const chartData = {
        labels: period === 'monthly' ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'] : ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'],
        datasets: [
            {
                label: 'Ingresos',
                data: period === 'monthly' ? [200000, 250000, 300000, 280000, 350000, 400000] : [15000, 18000, 12000, 22000, 25000, 10000],
                backgroundColor: 'rgba(59, 130, 246, 0.6)',
                borderColor: '#3b82f6',
                borderWidth: 0,
                borderRadius: 20,
            },
            {
                label: 'Gastos',
                data: period === 'monthly' ? [150000, 180000, 220000, 210000, 240000, 280000] : [12000, 14000, 10000, 18000, 20000, 8000],
                backgroundColor: 'rgba(244, 63, 94, 0.6)',
                borderColor: '#f43f5e',
                borderWidth: 0,
                borderRadius: 20,
            }
        ]
    };

    const areaDetails = [
        { name: 'Contabilidad', icon: 'account_balance_wallet', color: 'blue', desc: 'Gestión de caja chica y facturación.' },
        { name: 'Recursos Humanos', icon: 'groups', color: 'purple', desc: 'Planillas, adelantos y beneficios.' },
        { name: 'Logística', icon: 'inventory_2', color: 'amber', desc: 'Adquisiciones y suministros.' },
        { name: 'Dirección', icon: 'auto_graph', color: 'rose', desc: 'Inversión estratégica y eventos.' },
    ];

    const handleDownloadSpreadsheet = (reportType: 'diario' | 'mensual' | 'consolidado') => {
        let data: any[] = [];
        const fileName = `Reporte_${reportType}_${activeArea}_${new Date().toISOString().split('T')[0]}.xlsx`;

        if (reportType === 'diario') {
            data = [
                { Fecha: '2024-03-01', Area: activeArea, Sede: 'Loyola', Categoria: 'Operaciones', Detalle_del_Gasto: 'Compra de insumos de oficina (Tóner, Hojas A4)', Ingreso: 0, Egreso: 250.00, Saldo: -250.00 },
                { Fecha: '2024-03-01', Area: activeArea, Sede: 'Recalde', Categoria: 'Mantenimiento', Detalle_del_Gasto: 'Limpieza de tanques de agua', Ingreso: 0, Egreso: 200.00, Saldo: -200.00 },
                { Fecha: '2024-03-02', Area: activeArea, Sede: 'Loyola', Categoria: 'Ingresos', Detalle_del_Gasto: 'Cobro de pensión - Nro Operación 45521', Ingreso: 1200.00, Egreso: 0, Saldo: 1200.00 },
                { Fecha: '2024-03-02', Area: activeArea, Sede: 'Recalde', Categoria: 'Ingresos', Detalle_del_Gasto: 'Cobro de pensión - Nro Operación 88741', Ingreso: 800.00, Egreso: 0, Saldo: 800.00 },
                { Fecha: '2024-03-03', Area: activeArea, Sede: 'Loyola', Categoria: 'Servicios', Detalle_del_Gasto: 'Pago proporcional Luz Eléctrica Loyola', Ingreso: 0, Egreso: 500.00, Saldo: -500.00 },
                { Fecha: '2024-03-03', Area: activeArea, Sede: 'Recalde', Categoria: 'Servicios', Detalle_del_Gasto: 'Pago proporcional Luz Eléctrica Recalde', Ingreso: 0, Egreso: 350.00, Saldo: -350.00 },
            ];
        } else if (reportType === 'mensual') {
            data = [
                { Mes: 'Enero', Area: activeArea, Sede: 'Loyola', Ingresos: currentStats.loyola?.income || 0, Egresos: currentStats.loyola?.expenses || 0, Balance: (currentStats.loyola?.income || 0) - (currentStats.loyola?.expenses || 0) },
                { Mes: 'Enero', Area: activeArea, Sede: 'Recalde', Ingresos: currentStats.recalde?.income || 0, Egresos: currentStats.recalde?.expenses || 0, Balance: (currentStats.recalde?.income || 0) - (currentStats.recalde?.expenses || 0) },
                { Mes: 'Febrero', Area: activeArea, Sede: 'Loyola', Ingresos: (currentStats.loyola?.income || 0) * 1.1, Egresos: (currentStats.loyola?.expenses || 0) * 1.05, Balance: ((currentStats.loyola?.income || 0) * 1.1) - ((currentStats.loyola?.expenses || 0) * 1.05) },
                { Mes: 'Febrero', Area: activeArea, Sede: 'Recalde', Ingresos: (currentStats.recalde?.income || 0) * 0.95, Egresos: (currentStats.recalde?.expenses || 0) * 1.1, Balance: ((currentStats.recalde?.income || 0) * 0.95) - ((currentStats.recalde?.expenses || 0) * 1.1) },
            ];
        } else {
            // Consolidated report differentiating Loyola and Recalde
            data = areas.map(a => {
                const s = getAreaStats(a);
                return { Area: a, Sede: 'General', Ingresos: s.income, Gastos: s.expenses, Balance: s.balance };
            });
        }

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte_Sedes");
        XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-[1400px] mx-auto w-full flex flex-col gap-12 font-sans">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 bg-white dark:bg-[#1a2230] p-10 rounded-[48px] border border-slate-100 dark:border-gray-800 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.05)]">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">Análisis Estructural <span className="text-primary italic animate-pulse">Financiero</span></h1>
                    <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mt-2">Visibilidad completa de activos y pasivos institucionales</p>
                </div>
                <div className="flex bg-slate-50 dark:bg-gray-800 p-1.5 rounded-2xl shadow-inner">
                    <button
                        onClick={() => setPeriod('daily')}
                        className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${period === 'daily' ? 'bg-white dark:bg-gray-700 shadow-xl text-primary scale-105' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Diario
                    </button>
                    <button
                        onClick={() => setPeriod('monthly')}
                        className={`px-8 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${period === 'monthly' ? 'bg-white dark:bg-gray-700 shadow-xl text-primary scale-105' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Mensual
                    </button>
                </div>
            </div>

            {/* Area Selector */}
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-2 px-2 scrollbar-hide">
                {areas.map(a => (
                    <button
                        key={a}
                        onClick={() => setActiveArea(a)}
                        className={`px-8 py-4 rounded-3xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border-2 ${activeArea === a ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105' : 'bg-white dark:bg-gray-800 border-slate-100 dark:border-gray-700 text-slate-400 hover:border-primary/30 hover:text-primary'}`}
                    >
                        {a}
                    </button>
                ))}
            </div>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white dark:bg-[#1a2230] p-10 rounded-[56px] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                    <div className="absolute right-[-20px] top-[-20px] opacity-[0.03] text-blue-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[150px]">monetization_on</span>
                    </div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Ingresos Brutos ({activeArea})</p>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white italic tracking-tighter tabular-nums">S/ {currentStats.income.toLocaleString()}</h3>
                    <div className="mt-8 flex flex-col gap-2 relative z-10">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 dark:bg-gray-800/50 px-4 py-2 rounded-xl">
                            <span>Sede Loyola</span>
                            <span className="text-slate-700 dark:text-gray-200">S/ {(currentStats.loyola?.income || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 dark:bg-gray-800/50 px-4 py-2 rounded-xl">
                            <span>Sede Recalde</span>
                            <span className="text-slate-700 dark:text-gray-200">S/ {(currentStats.recalde?.income || 0).toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full w-fit">
                        <span className="material-symbols-outlined text-[14px]">trending_up</span> +12.5% rendimiento
                    </div>
                </div>
                <div className="bg-white dark:bg-[#1a2230] p-10 rounded-[56px] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group font-sans">
                    <div className="absolute right-[-20px] top-[-20px] opacity-[0.03] text-rose-600 group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[150px]">shopping_bag</span>
                    </div>
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Gastos Consolidados ({activeArea})</p>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white italic tracking-tighter tabular-nums">S/ {currentStats.expenses.toLocaleString()}</h3>
                    <div className="mt-8 flex flex-col gap-2 relative z-10">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 dark:bg-gray-800/50 px-4 py-2 rounded-xl">
                            <span>Sede Loyola</span>
                            <span className="text-slate-700 dark:text-gray-200">S/ {(currentStats.loyola?.expenses || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 dark:bg-gray-800/50 px-4 py-2 rounded-xl">
                            <span>Sede Recalde</span>
                            <span className="text-slate-700 dark:text-gray-200">S/ {(currentStats.recalde?.expenses || 0).toLocaleString()}</span>
                        </div>
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-rose-500 text-[10px] font-black uppercase tracking-widest bg-rose-50 dark:bg-rose-900/20 px-4 py-2 rounded-full w-fit">
                        <span className="material-symbols-outlined text-[14px]">trending_down</span> +4.2% variación
                    </div>
                </div>
                <div className="bg-slate-900 p-10 rounded-[56px] shadow-2xl relative overflow-hidden group border-t border-white/10">
                    <div className="absolute right-[-20px] top-[-20px] opacity-[0.1] text-white group-hover:scale-110 transition-transform">
                        <span className="material-symbols-outlined text-[150px]">account_balance</span>
                    </div>
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] mb-4 font-sans">Balance Neto Operativo</p>
                    <h3 className={`text-4xl font-black tracking-tighter italic tabular-nums ${currentStats.balance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {currentStats.balance < 0 ? '- ' : '+ '}S/ {Math.abs(currentStats.balance).toLocaleString()}
                    </h3>
                    <div className="mt-8 flex flex-col gap-2 relative z-10">
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/50 bg-white/5 px-4 py-2 rounded-xl">
                            <span>Sede Loyola</span>
                            <span className="text-white">S/ {(currentStats.loyola?.income || 0) - (currentStats.loyola?.expenses || 0)}</span>
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-white/50 bg-white/5 px-4 py-2 rounded-xl">
                            <span>Sede Recalde</span>
                            <span className="text-white">S/ {(currentStats.recalde?.income || 0) - (currentStats.recalde?.expenses || 0)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Comparativo Chart */}
            <div className="bg-white dark:bg-[#1a2230] rounded-[56px] border border-slate-100 dark:border-gray-800 shadow-2xl p-12">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Histórico Comparativo</h3>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Periodo: {period === 'monthly' ? 'Semestral' : 'Semanal'}</p>
                    </div>
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3">
                            <div className="w-4 h-4 bg-blue-500 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)]"></div>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Ingresos</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-4 h-4 bg-rose-500 rounded-full shadow-[0_0_15px_rgba(244,63,94,0.3)]"></div>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Gastos</span>
                        </div>
                    </div>
                </div>
                <div className="h-[400px]">
                    <Bar
                        data={chartData}
                        options={{
                            maintainAspectRatio: false,
                            plugins: { legend: { display: false } },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    grid: { color: 'rgba(0,0,0,0.02)', drawTicks: false },
                                    border: { display: false },
                                    ticks: { font: { weight: 'bold', size: 10 }, color: '#94a3b8' }
                                },
                                x: {
                                    grid: { display: false },
                                    border: { display: false },
                                    ticks: { font: { weight: 'bold', size: 10 }, color: '#94a3b8' }
                                }
                            }
                        }}
                    />
                </div>
            </div>

            {/* Area Grid and Exports */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-32">
                {areaDetails.map((detail, idx) => (
                    <div key={idx} className="bg-white dark:bg-[#1a2230] p-10 rounded-[48px] border border-slate-100 dark:border-gray-800 shadow-xl hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group">
                        <div className={`w-16 h-16 rounded-[24px] bg-${detail.color}-100 dark:bg-${detail.color}-900/30 text-${detail.color}-600 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg shadow-${detail.color}-200/20`}>
                            <span className="material-symbols-outlined text-[32px]">{detail.icon}</span>
                        </div>
                        <h4 className="font-black text-slate-900 dark:text-white text-xl tracking-tighter italic uppercase mb-3">{detail.name}</h4>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.15em] leading-relaxed mb-8 h-12">{detail.desc}</p>
                        <div className="flex justify-between items-center pt-8 border-t border-slate-50 dark:border-gray-800">
                            <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Media Semanal</span>
                            <span className="text-base font-black text-slate-900 dark:text-white font-sans">S/ {(Math.random() * 50000).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Floating Operations */}
            <div className="fixed bottom-12 right-12 z-50 flex flex-col gap-5 items-end animate-in slide-in-from-right-12 font-sans">
                <button
                    onClick={() => handleDownloadSpreadsheet('diario')}
                    className="flex items-center gap-4 bg-white dark:bg-gray-800 text-slate-900 dark:text-white px-8 py-5 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-gray-700 hover:scale-105 active:scale-95 transition-all text-[10px] font-black uppercase tracking-[0.2em] group"
                >
                    <span className="material-symbols-outlined text-emerald-500 group-hover:rotate-12 transition-transform">article</span> DIARIO OPERATIVO
                </button>
                <button
                    onClick={() => handleDownloadSpreadsheet('mensual')}
                    className="flex items-center gap-4 bg-white dark:bg-gray-800 text-slate-900 dark:text-white px-8 py-5 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-gray-700 hover:scale-105 active:scale-95 transition-all text-[10px] font-black uppercase tracking-[0.2em] group"
                >
                    <span className="material-symbols-outlined text-blue-500 group-hover:rotate-12 transition-transform">summarize</span> CIERRE MENSUAL
                </button>
                <button
                    onClick={() => handleDownloadSpreadsheet('consolidado')}
                    className="flex items-center gap-5 bg-slate-900 text-white px-10 py-6 rounded-[32px] shadow-[0_32px_64px_rgba(0,0,0,0.4)] hover:scale-105 active:scale-95 transition-all group border-t border-white/20"
                >
                    <span className="material-symbols-outlined text-rose-500 group-hover:scale-125 transition-transform">verified_user</span>
                    <span className="font-black text-xs uppercase tracking-[0.3em]">Cierre de Auditoría Anual</span>
                </button>
            </div>
        </div>
    );
};

export const Director: React.FC = () => {
    const { strategicRequirements, addStrategicRequirement, updateStrategicRequirement } = useFinancialData();
    const [activity, setActivity] = React.useState('');
    const [otherActivity, setOtherActivity] = React.useState('');
    const [date, setDate] = React.useState('');
    const [amount, setAmount] = React.useState('');
    const [concept, setConcept] = React.useState('');

    const [activeDirectorTab, setActiveDirectorTab] = React.useState('registration'); // 'registration' or 'discharge'

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const activityFinal = activity === 'Otra' ? otherActivity : activity;
        const newReq = {
            id: `DIR-${Math.floor(Math.random() * 1000)}`,
            activity: activityFinal,
            date,
            amount: parseFloat(amount),
            concept,
            status: 'Pendiente',
            spentAmount: 0
        };
        addStrategicRequirement(newReq);
        setActivity(''); setOtherActivity(''); setDate(''); setAmount(''); setConcept('');
    };

    const handleUpdateSpentStrategic = (id: string, value: string) => {
        const val = parseFloat(value) || 0;
        const req = strategicRequirements.find((r: any) => r.id === id);
        if (req) {
            updateStrategicRequirement(id, { ...req, spentAmount: val });
        }
    };

    const directorDischargeSummary = strategicRequirements.reduce((acc, req) => {
        const diff = req.amount - (req.spentAmount || 0);
        if (diff === 0) acc.zero++;
        else if (diff > 0) acc.positive++;
        else acc.negative++;
        return acc;
    }, { positive: 0, negative: 0, zero: 0 });

    const directorDischargeChartData = {
        labels: ['Saldo Positivo', 'Saldo Negativo', 'Saldo Cero'],
        datasets: [{
            data: [directorDischargeSummary.positive, directorDischargeSummary.negative, directorDischargeSummary.zero],
            backgroundColor: ['#10b981', '#f43f5e', '#64748b'],
            hoverOffset: 4,
            borderWidth: 0,
        }]
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(strategicRequirements);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Requerimientos Estratégicos");
        XLSX.writeFile(workbook, "Requerimientos_Direccion.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Requerimientos Estratégicos de Dirección", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Actividad', 'Fecha', 'Presupuesto', 'Gasto Real', 'Estado']],
            body: strategicRequirements.map((r: any) => [r.id, r.activity, r.date, `S/ ${r.amount}`, `S/ ${r.spentAmount || 0}`, r.status]),
            startY: 20,
        });
        doc.save("Reporte_Direccion.pdf");
    };

    const barData = {
        labels: strategicRequirements.map(r => r.activity.substring(0, 15) + '...'),
        datasets: [{
            label: 'Inversión por Actividad (S/)',
            data: strategicRequirements.map(r => r.amount),
            backgroundColor: '#3b82f6',
            borderRadius: 8,
        }]
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-7xl mx-auto flex flex-col gap-8 font-sans">
            <PromotoriaMessage />
            <div className="flex justify-between items-end">
                <div className="flex flex-col gap-2">
                    <h2 className="text-3xl font-black tracking-tight text-[#0d121b] dark:text-white">Gestión de Dirección</h2>
                    <p className="text-[#4c669a] dark:text-gray-400">Control estratégico y planeamiento de actividades institucionales.</p>
                </div>
            </div>

            {/* Director Tabs */}
            <div className="flex border-b border-[#e7ebf3] dark:border-gray-700">
                <button
                    onClick={() => setActiveDirectorTab('registration')}
                    className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${activeDirectorTab === 'registration' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Planificación y Registro
                </button>
                <button
                    onClick={() => setActiveDirectorTab('discharge')}
                    className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${activeDirectorTab === 'discharge' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Descargo y Auditoría
                </button>
            </div>

            {activeDirectorTab === 'registration' ? (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
                        {[
                            { l: "Presupuesto Institucional", v: "S/ 500,000", i: "account_balance", c: "blue" },
                            { l: "Inversión Acumulada", v: `S / ${strategicRequirements.reduce((sum, r) => sum + r.amount, 0).toLocaleString()} `, i: "event_note", c: "purple" },
                            { l: "Solicitudes Registradas", v: strategicRequirements.length, i: "list_alt", c: "amber" }
                        ].map((s, i) => (
                            <div key={i} className="bg-white dark:bg-[#1a2230] p-6 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                                <div className={`absolute right - [-20px] top - [-20px] opacity - [0.03] group - hover: opacity - [0.07] transition - opacity text - ${s.c} -600`}>
                                    <span className="material-symbols-outlined text-[140px]">{s.i}</span>
                                </div>
                                <p className="text-slate-500 dark:text-gray-400 text-xs font-black uppercase tracking-widest mb-2">{s.l}</p>
                                <h3 className="text-3xl font-black text-slate-900 dark:text-white">{s.v}</h3>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Form Section */}
                        <div className="bg-white dark:bg-[#1a2230] rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden">
                            <div className="border-b border-slate-100 dark:border-gray-700 px-8 py-5 bg-slate-50/50 dark:bg-slate-800/30">
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">add_circle</span>
                                    Nuevo Requerimiento Estratégico
                                </h3>
                            </div>
                            <div className="p-8">
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 gap-4">
                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Actividad</label>
                                        <select
                                            required
                                            className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl py-3 px-4 text-sm outline-none dark:text-white"
                                            value={activity}
                                            onChange={(e) => setActivity(e.target.value)}
                                        >
                                            <option value="" disabled>Seleccione actividad</option>
                                            <option value="Día de la Madre">Día de la Madre</option>
                                            <option value="Día del Padre">Día del Padre</option>
                                            <option value="Aniversario del Colegio">Aniversario del Colegio</option>
                                            <option value="Día del Maestro">Día del Maestro</option>
                                            <option value="Día del Estudiante">Día del Estudiante</option>
                                            <option value="Otra">Otra actividad</option>
                                        </select>

                                        {activity === 'Otra' && (
                                            <input
                                                required
                                                className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl py-3 px-4 text-sm dark:text-white"
                                                placeholder="Nombre de la actividad"
                                                value={otherActivity}
                                                onChange={(e) => setOtherActivity(e.target.value)}
                                            />
                                        )}

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Fecha</label>
                                                <input required type="date" className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl py-3 px-4 text-sm dark:text-white" value={date} onChange={(e) => setDate(e.target.value)} />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1 tracking-wider">Monto (S/)</label>
                                                <input required type="number" step="0.01" className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl py-3 px-4 text-sm dark:text-white" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
                                            </div>
                                        </div>

                                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Concepto Detallado</label>
                                        <textarea required className="w-full bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-600 rounded-xl py-3 px-4 text-sm dark:text-white resize-none" rows={3} placeholder="Describa el objetivo..." value={concept} onChange={(e) => setConcept(e.target.value)}></textarea>
                                    </div>
                                    <button className="w-full bg-primary hover:bg-black text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                                        <span className="material-symbols-outlined">send</span> Enviar a Promotoría
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Graph Section */}
                        <div className="bg-white dark:bg-[#1a2230] rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm p-8">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Proyección de Inversión</h3>
                            <div className="h-[300px]">
                                <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                            </div>
                        </div>
                    </div>

                    {/* Registry Table Section */}
                    <div className="bg-white dark:bg-[#1a2230] rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden">
                        <div className="px-8 py-5 border-b border-slate-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/30 dark:bg-slate-800/30">
                            <h3 className="text-lg font-bold dark:text-white">Registro de Actividades Estratégicas</h3>
                            <div className="flex gap-2">
                                <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold transition-all">
                                    <span className="material-symbols-outlined text-[18px]">table_view</span> Excel
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-bold uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Actividad</th>
                                        <th className="px-6 py-4">Fecha</th>
                                        <th className="px-6 py-4 text-right">Monto</th>
                                        <th className="px-6 py-4">Concepto</th>
                                        <th className="px-6 py-4 text-center">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                                    {strategicRequirements.map((req, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                            <td className="px-6 py-4 font-mono font-bold text-primary">{req.id}</td>
                                            <td className="px-6 py-4 font-bold dark:text-white">{req.activity}</td>
                                            <td className="px-6 py-4 dark:text-gray-300">{req.date}</td>
                                            <td className="px-6 py-4 text-right font-black dark:text-white">S/ {req.amount.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td>
                                            <td className="px-6 py-4 max-w-xs truncate dark:text-gray-400">{req.concept}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px - 2.5 py - 1 rounded - full text - xs font - bold ${req.status === 'Aprobado' ? 'bg-green-100 text-green-700' :
                                                    req.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'
                                                    } `}>{req.status}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white dark:bg-[#1a2230] rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                    <div className="px-8 py-5 border-b border-slate-100 dark:border-gray-700 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white">Descargo Institucional de Dirección</h3>
                            <p className="text-xs text-slate-500">Resumen y liquidación profesional de actividades.</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={exportToExcel} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded hover:bg-emerald-700">Excel</button>
                            <button onClick={exportToPDF} className="px-3 py-1.5 bg-rose-600 text-white text-xs font-bold rounded hover:bg-rose-700">PDF</button>
                        </div>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-4 gap-8 bg-slate-50/30 dark:bg-gray-800/20 border-b border-slate-100 dark:border-gray-700 items-center">
                        <div className="md:col-span-1 h-[200px]">
                            <Doughnut
                                data={directorDischargeChartData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: {
                                        legend: { display: false }
                                    },
                                    cutout: '75%'
                                }}
                            />
                        </div>
                        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 shadow-sm transition-all hover:shadow-md">
                                <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Items con Ahorro</p>
                                <h4 className="text-3xl font-black text-slate-900 dark:text-white">{directorDischargeSummary.positive}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Saldo Positivo</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-rose-100 dark:border-rose-900/30 shadow-sm transition-all hover:shadow-md">
                                <p className="text-[10px] font-black text-rose-600 uppercase tracking-widest mb-1">Items con Déficit</p>
                                <h4 className="text-3xl font-black text-slate-900 dark:text-white">{directorDischargeSummary.negative}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Saldo Negativo</p>
                            </div>
                            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm transition-all hover:shadow-md">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Items Exactos</p>
                                <h4 className="text-3xl font-black text-slate-900 dark:text-white">{directorDischargeSummary.zero}</h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Saldo Cero</p>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">ID / Actividad</th>
                                    <th className="px-6 py-4 text-right">Presupuesto</th>
                                    <th className="px-6 py-4 text-center">Gasto Ejecutado</th>
                                    <th className="px-6 py-4 text-right">Ahorro / Déficit</th>
                                    <th className="px-6 py-4 text-center">Estado Auditoría</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                                {strategicRequirements.map((req, i) => {
                                    const diff = req.amount - (req.spentAmount || 0);
                                    let statusLabel = '';
                                    let statusColor = '';

                                    if (diff === 0) {
                                        statusLabel = 'Saldo Cero';
                                        statusColor = 'bg-slate-100 text-slate-600';
                                    } else if (diff > 0) {
                                        statusLabel = 'Saldo Positivo';
                                        statusColor = 'bg-emerald-100 text-emerald-700';
                                    } else {
                                        statusLabel = 'Saldo Negativo';
                                        statusColor = 'bg-rose-100 text-rose-700';
                                    }

                                    return (
                                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-primary">{req.id}</p>
                                                <p className="text-xs text-slate-500">{req.activity}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium dark:text-white">S/ {req.amount.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex justify-center items-center gap-1">
                                                    <span className="text-slate-400 text-[10px]">S/</span>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        className="w-24 bg-slate-50 dark:bg-gray-800 border-none rounded text-center font-bold text-sm focus:ring-2 focus:ring-primary/20 dark:text-white"
                                                        value={req.spentAmount || ''}
                                                        onChange={(e) => handleUpdateSpentStrategic(req.id, e.target.value)}
                                                        placeholder="0.00"
                                                    />
                                                </div>
                                            </td>
                                            <td className={`px-6 py-4 text-right font-black ${diff < 0 ? 'text-rose-600' : diff > 0 ? 'text-emerald-600' : 'dark:text-white'}`}>
                                                S/ {Math.abs(diff).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${statusColor}`}>
                                                    {statusLabel}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export const Audit: React.FC = () => {
    const { auditLogs } = useFinancialData();

    const handleExportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(auditLogs);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "AuditLogs");
        XLSX.writeFile(workbook, "Auditoria_Sistema.xlsx");
    };

    // Calculate actions per user
    const userActivity = auditLogs.reduce((acc: any, log: any) => {
        acc[log.user] = (acc[log.user] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const sortedUsers = Object.entries(userActivity).sort((a: any, b: any) => b[1] - a[1]);

    const chartData = {
        labels: sortedUsers.map(u => u[0]),
        datasets: [{
            label: 'Movimientos realizados',
            data: sortedUsers.map(u => u[1]),
            backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(139, 92, 246, 0.8)',
            ],
            borderRadius: 8,
            borderWidth: 0,
        }]
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-[1400px] mx-auto space-y-12 font-sans">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-slate-100 dark:border-gray-800">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-primary animate-ping"></span>
                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Monitoreo en Tiempo Real</p>
                    </div>
                    <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase italic">Centro de <span className="text-primary italic">Auditoría</span></h2>
                    <p className="text-slate-400 font-medium max-w-xl italic">Trazabilidad completa de operaciones financieras y administrativas del sistema San Ignacio.</p>
                </div>
                <button onClick={handleExportExcel} className="flex items-center gap-3 bg-slate-900 text-white px-10 py-5 rounded-3xl text-[10px] font-black uppercase tracking-widest transition-all shadow-2xl hover:-translate-y-1 active:scale-95">
                    <span className="material-symbols-outlined text-sm">download_for_offline</span> Descargar Log Completo
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white dark:bg-[#1a2230] p-10 rounded-[48px] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Total de Registros</p>
                    <h3 className="text-5xl font-black text-slate-900 dark:text-white italic tracking-tighter">{auditLogs.length}</h3>
                    <div className="mt-6 flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-full w-fit">
                        Sincronizado
                    </div>
                </div>
                <div className="bg-white dark:bg-[#1a2230] p-10 rounded-[48px] border border-slate-100 dark:border-gray-800 shadow-xl relative overflow-hidden group">
                    <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">Acciones de Hoy</p>
                    <h3 className="text-5xl font-black text-slate-900 dark:text-white italic tracking-tighter">
                        {auditLogs.filter((l: any) => l.timestamp.startsWith(new Date().toISOString().split('T')[0])).length}
                    </h3>
                    <div className="mt-6 flex items-center gap-2 text-primary text-[10px] font-black uppercase tracking-widest bg-primary/5 px-4 py-2 rounded-full w-fit">
                        Actividad Reciente
                    </div>
                </div>
                <div className="bg-slate-900 p-10 rounded-[48px] shadow-2xl flex flex-col justify-center border-t border-white/10">
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-widest mb-4 font-sans">Estado de Integridad</p>
                    <h3 className="text-3xl font-black text-emerald-400 tracking-tighter italic uppercase font-sans">Verificado 100%</h3>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-white dark:bg-[#1a2230] rounded-[56px] border border-slate-100 dark:border-gray-800 shadow-2xl overflow-hidden">
                <div className="px-12 py-8 border-b border-slate-50 dark:border-gray-800 bg-slate-50/20 dark:bg-gray-800/10">
                    <h3 className="font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Bitácora de Transacciones</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-separate border-spacing-y-0">
                        <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-black uppercase tracking-[0.2em] text-[10px]">
                            <tr>
                                <th className="px-12 py-8">ID / Usuario</th>
                                <th className="px-12 py-8">Acción Efectuada</th>
                                <th className="px-12 py-8">Glosario de Detalles</th>
                                <th className="px-12 py-8 text-right">Cronología</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-gray-800">
                            {auditLogs.map((log: any) => (
                                <tr key={log.id} className="hover:bg-primary/[0.01] transition-all group font-sans">
                                    <td className="px-12 py-8">
                                        <p className="font-black text-slate-900 dark:text-white uppercase text-xs tracking-tighter">{log.user}</p>
                                        <p className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-widest">{log.id}</p>
                                    </td>
                                    <td className="px-12 py-8">
                                        <span className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/5 text-primary border border-primary/10">
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-12 py-8 text-slate-500 dark:text-gray-400 font-medium italic">{log.details}</td>
                                    <td className="px-12 py-8 text-right text-slate-400 dark:text-gray-500 font-black text-[10px] tabular-nums uppercase">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export const Notifications: React.FC = () => {
    const { requests, updateRequestStatus } = useFinancialData();
    const [composerArea, setComposerArea] = React.useState('Contabilidad');
    const [composerMessage, setComposerMessage] = React.useState('');
    const [composerPriority, setComposerPriority] = React.useState('Importante');

    const areas = ['accounting', 'logistics', 'hr', 'maintenance', 'strategic'];
    const areaLabels: { [key: string]: string } = {
        'accounting': 'Contabilidad',
        'logistics': 'Logística',
        'hr': 'RRHH',
        'maintenance': 'Mantenimiento',
        'strategic': 'Dirección'
    };

    const getPriorityStyle = (priority: string) => {
        switch (priority) {
            case 'Urgente': return 'bg-rose-500 text-white shadow-rose-200';
            case 'Importante': return 'bg-amber-500 text-white shadow-amber-200';
            case 'Delegable': return 'bg-blue-500 text-white shadow-blue-200';
            default: return 'bg-slate-500 text-white';
        }
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        alert(`Mensaje enviado a ${composerArea} con prioridad ${composerPriority}: ${composerMessage} `);
        setComposerMessage('');
    };

    const statsData = areas.map(area => {
        const areaLogs = requests.filter((n: any) => n.type === area);
        return {
            area,
            pending: areaLogs.filter((l: any) => l.status === 'Pendiente').length,
            approved: areaLogs.filter((l: any) => l.status === 'Aprobado').length
        };
    });

    const chartData = {
        labels: areas.map(a => areaLabels[a]),
        datasets: [
            {
                label: 'Soli. Pendientes',
                data: statsData.map(s => s.pending),
                backgroundColor: '#f43f5e',
                borderRadius: 6,
            },
            {
                label: 'Soli. Aprobadas',
                data: statsData.map(s => s.approved),
                backgroundColor: '#10b981',
                borderRadius: 6,
            }
        ]
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-[1400px] mx-auto space-y-8 font-sans">
            <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden border border-white/10">
                <div className="absolute right-[-20px] top-[-20px] opacity-10">
                    <span className="material-symbols-outlined text-[200px]">verified_user</span>
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <span className="px-3 py-1 bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/30">Promotoría Global</span>
                            <h2 className="text-sm font-bold opacity-60">Control Centralizado de Notificaciones</h2>
                        </div>
                        <h1 className="text-4xl font-black tracking-tighter">Bandeja de Aprobaciones</h1>
                        <p className="mt-2 text-slate-400 max-w-xl text-sm leading-relaxed">Priorice, delegue y comunique decisiones corporativas de manera instantánea a todas las áreas institucionales.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Visualizer and Summary */}
                <div className="xl:col-span-2 space-y-8">
                    <div className="bg-white dark:bg-[#1a2230] p-8 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-sm">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Aprobaciones por Departamento</h3>
                                <p className="text-xs text-slate-500 mt-1">Comparativa de carga administrativa.</p>
                            </div>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span><span className="text-[10px] font-bold text-slate-500">Pendiente</span></div>
                                <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span><span className="text-[10px] font-bold text-slate-500">Aprobado</span></div>
                            </div>
                        </div>
                        <div className="h-[280px]">
                            <Bar
                                data={chartData}
                                options={{
                                    maintainAspectRatio: false,
                                    plugins: { legend: { display: false } },
                                    scales: {
                                        x: { grid: { display: false } },
                                        y: { grid: { color: 'rgba(0,0,0,0.03)' }, ticks: { stepSize: 1 } }
                                    }
                                }}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-rose-50 dark:bg-rose-900/20 p-6 rounded-3xl border border-rose-100 dark:border-rose-800 flex justify-between items-center">
                            <div>
                                <p className="text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest mb-1">Items Pendientes</p>
                                <h4 className="text-4xl font-black text-rose-700 dark:text-rose-300">
                                    {requests.filter((n: any) => n.status === 'Pendiente').length}
                                </h4>
                            </div>
                            <span className="material-symbols-outlined text-rose-200 dark:text-rose-800 text-[60px]">error</span>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-3xl border border-emerald-100 dark:border-emerald-800 flex justify-between items-center">
                            <div>
                                <p className="text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-1">Items Aprobados</p>
                                <h4 className="text-4xl font-black text-emerald-700 dark:text-emerald-300">
                                    {requests.filter((n: any) => n.status === 'Aprobado').length}
                                </h4>
                            </div>
                            <span className="material-symbols-outlined text-emerald-200 dark:text-emerald-800 text-[60px]">check_circle</span>
                        </div>
                    </div>
                </div>

                {/* Personalized Message Composer */}
                <div className="bg-white dark:bg-[#1a2230] p-8 rounded-3xl border border-slate-200 dark:border-gray-700 shadow-xl flex flex-col gap-6 sticky top-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                            <span className="material-symbols-outlined">send</span>
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900 dark:text-white">Nuevo Comunicado</h3>
                            <p className="text-xs text-slate-500">Enviar mensaje por área.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSendMessage} className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Área Destino</label>
                            <select
                                value={composerArea}
                                onChange={(e) => setComposerArea(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-3 px-4 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                            >
                                {areas.map(a => <option key={a} value={a}>{areaLabels[a]}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nivel de Prioridad</label>
                            <div className="grid grid-cols-3 gap-2">
                                {['Urgente', 'Importante', 'Delegable'].map(p => (
                                    <button
                                        type="button"
                                        key={p}
                                        onClick={() => setComposerPriority(p)}
                                        className={`py-2 rounded-xl text-[10px] font-black uppercase transition-all ${composerPriority === p ? getPriorityStyle(p) + ' shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Mensaje Corto</label>
                            <textarea
                                required
                                value={composerMessage}
                                onChange={(e) => setComposerMessage(e.target.value)}
                                placeholder="Escriba el comunicado aquí..."
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl p-4 text-sm text-slate-700 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all min-h-[120px] resize-none"
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-primary text-white py-4 rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">rocket_launch</span> Enviar Notificación
                        </button>
                    </form>
                </div>
            </div>

            {/* Categorized Notifications */}
            <div className="space-y-12 pb-10">
                {areas.map(area => {
                    const logs = requests.filter((n: any) => n.type === area);
                    if (logs.length === 0) return null;

                    return (
                        <div key={area} className="space-y-6">
                            <div className="flex items-center gap-4 px-2">
                                <div className="w-12 h-12 rounded-3xl bg-slate-100 dark:bg-gray-800 flex items-center justify-center text-slate-600 dark:text-white shadow-inner">
                                    <span className="material-symbols-outlined">hub</span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{areaLabels[area]}</h3>
                                    <p className="text-xs text-slate-500 font-medium">Bandeja de decisiones para el área correspondiente</p>
                                </div>
                                <div className="h-px bg-slate-100 dark:bg-gray-800 flex-1 ml-4 opacity-50"></div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {logs.map((log: any) => (
                                    <div key={log.id} className="group bg-white dark:bg-[#1a2230] p-7 rounded-[40px] border border-slate-200 dark:border-gray-700 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                                        <div className={`absolute top-0 right-10 px-4 py-1.5 rounded-b-2xl text-[10px] font-black uppercase tracking-widest shadow-sm ${log.status === 'Pendiente' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}>
                                            {log.status === 'Pendiente' ? 'PRIORIDAD ALTA' : 'PROCESADO'}
                                        </div>
                                        <div className={`absolute top-0 left-0 w-2.5 h-full ${log.status === 'Pendiente' ? 'bg-rose-500' : 'bg-emerald-500'}`}></div>

                                        <div className="flex justify-between items-start pt-4">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${log.status === 'Pendiente' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                        {log.status}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-slate-400">{log.id} • {log.date}</span>
                                                </div>
                                                <h4 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-primary transition-colors leading-tight">{log.category} - {log.concept}</h4>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-slate-400 text-sm font-bold">S/</span>
                                                    <span className="text-3xl font-black text-slate-900 dark:text-white">{log.amount.toLocaleString()}</span>
                                                </div>
                                                <p className="text-xs text-slate-500 italic">{log.description}</p>
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                {log.status === 'Pendiente' && (
                                                    <>
                                                        <button onClick={() => updateRequestStatus(log.id, 'Aprobado')} className="h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center shadow-inner group-hover:scale-110">
                                                            <span className="material-symbols-outlined">check</span>
                                                        </button>
                                                        <button onClick={() => updateRequestStatus(log.id, 'Rechazado')} className="h-12 w-12 rounded-full bg-rose-50 dark:bg-rose-900/40 text-rose-600 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center shadow-inner group-hover:scale-110">
                                                            <span className="material-symbols-outlined">close</span>
                                                        </button>
                                                    </>
                                                )}
                                                <button className="h-12 w-12 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-500 hover:bg-primary hover:text-white transition-all flex items-center justify-center shadow-inner group-hover:scale-110">
                                                    <span className="material-symbols-outlined">visibility</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};