import React from 'react';
import { PromotoriaMessage } from '../components/PromotoriaMessage';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { useState } from 'react';
import { useFinancialData } from '../services/dataService';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export const AccountingRequest: React.FC = () => {
    const navigate = useNavigate();
    const { requests, addRequest } = useFinancialData();
    const [loading, setLoading] = useState(false);
    const [filterSede, setFilterSede] = useState('Todas');
    const [category, setCategory] = useState('SUNAT');
    const [subCategory, setSubCategory] = useState('');
    const [amount, setAmount] = useState('');
    const [date, setDate] = useState('');
    const [provider, setProvider] = useState('');
    const [description, setDescription] = useState('');
    const [sede, setSede] = useState('Loyola');

    const categories = [
        { id: 'SUNAT', label: 'PAGO SUNAT', icon: 'account_balance' },
        { id: 'SUNAFIL', label: 'PAGO SUNAFIL', icon: 'gavel' },
        { id: 'PRESTAMOS', label: 'PAGO PRESTAMOS', icon: 'credit_score' },
        { id: 'SERVICIOS', label: 'SERVICIOS BASICOS', icon: 'bolt' },
        { id: 'TELEFONIA', label: 'INTERNET Y TELEFONIA', icon: 'router' },
        { id: 'PLANILLA', label: 'PAGO PLANILLA', icon: 'groups' },
        { id: 'ALQUILER', label: 'PAGO ALQUILER', icon: 'domain' },
        { id: 'OTROS', label: 'OTROS GASTOS', icon: 'receipt_long' },
    ];

    const getSubCategories = (catId: string) => {
        switch (catId) {
            case 'SUNAT': return ['NPS', 'AFP-NET', 'ITAN'];
            case 'SUNAFIL': return ['Fraccionamiento Loyola', 'Fraccionamiento Recalde'];
            case 'PRESTAMOS': return ['Cajas', 'Financieras', 'Bancos'];
            case 'SERVICIOS': return ['Agua Loyola', 'Agua Recalde', 'Luz Loyola', 'Luz Recalde'];
            case 'TELEFONIA': return ['Telefonica', 'Claro', 'Entel', 'Bitel', 'Cable Estación', 'Directv'];
            case 'PLANILLA': return ['Loyola', 'Recalde'];
            case 'ALQUILER': return ['Loyola', 'Recalde'];
            default: return [];
        }
    };

    const handleCategoryChange = (newCat: string) => {
        setCategory(newCat);
        setSubCategory('');
        if (newCat !== 'OTROS') setProvider('');
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            const finalCategory = category === 'OTROS' ? 'OTROS' : `${category} - ${subCategory}`;

            const newReq = {
                id: `REQ-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
                type: 'accounting',
                category: finalCategory,
                concept: category === 'OTROS' ? provider : subCategory,
                sede,
                provider: category === 'OTROS' ? provider : category,
                amount: parseFloat(amount),
                date: new Date().toISOString().split('T', 1)[0],
                due_date: date,
                status: 'Pendiente',
                description,
                created_at: new Date().toLocaleString()
            };

            addRequest(newReq);
            alert("Solicitud enviada exitosamente al área de notificaciones");
            setAmount(''); setDescription(''); setSubCategory('');
        } catch (error: any) {
            alert("Error al enviar solicitud");
        } finally {
            setLoading(false);
        }
    };

    const accountingRequests = requests.filter((r: any) => r.type === 'accounting');
    const filteredRequests = accountingRequests.filter((req: any) => filterSede === 'Todas' || req.sede === filterSede);

    const accountingChartData = {
        labels: categories.map(c => c.label),
        datasets: [
            {
                label: 'Monto Solicitado (S/)',
                data: categories.map(c =>
                    accountingRequests.filter((r: any) => r.category.includes(c.id)).reduce((sum: number, r: any) => sum + r.amount, 0)
                ),
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderRadius: 4,
            }
        ]
    };

    const accountingChartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            title: { display: true, text: 'Requerimientos por Categoría' }
        },
        scales: {
            y: { beginAtZero: true }
        }
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredRequests);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Requerimientos");
        XLSX.writeFile(workbook, "requerimientos_contables.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Historial de Requerimientos Contables", 14, 15);

        const tableColumn = ["Categoría", "Concepto", "Sede", "Proveedor", "Monto", "Concepto/Detalle", "Fecha Solici.", "Vencimiento", "Estado"];
        const tableRows = filteredRequests.map(req => [
            req.category,
            req.concept,
            req.sede,
            req.provider,
            `S/ ${req.amount.toFixed(2)}`,
            req.description,
            req.created_at,
            req.due_date,
            req.status
        ]);

        (doc as any).autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 20,
        });

        doc.save("requerimientos_contables.pdf");
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 p-6 lg:p-10 fade-in font-sans">
            <PromotoriaMessage />
            <div className="space-y-4">
                <nav aria-label="Breadcrumb" className="flex">
                    <ol className="flex items-center space-x-2 text-sm">
                        <li><Link to="/dashboard" className="text-slate-500 hover:text-primary dark:text-slate-400">Inicio</Link></li>
                        <li className="text-slate-400">/</li>
                        <li className="text-primary font-medium">Contabilidad</li>
                    </ol>
                </nav>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Panel Contable</h1>
                        <p className="mt-2 text-slate-600 dark:text-slate-400 text-base">Gestión de pagos, solicitudes y presupuesto.</p>
                    </div>
                </div>
            </div>

            {/* Dashboard Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                    <Bar data={accountingChartData} options={accountingChartOptions} />
                </div>
                <div className="space-y-6">
                    <div className="bg-blue-600 text-white rounded-2xl p-6 shadow-md">
                        <h3 className="text-lg font-bold opacity-90">Total por Pagar</h3>
                        <p className="text-3xl font-black mt-2">S/ 24,500.00</p>
                        <p className="text-sm opacity-80 mt-1">Próximos 30 días</p>
                    </div>
                    <div className="bg-emerald-500 text-white rounded-2xl p-6 shadow-md">
                        <h3 className="text-lg font-bold opacity-90">Pagado este Mes</h3>
                        <p className="text-3xl font-black mt-2">S/ 8,450.00</p>
                        <p className="text-sm opacity-80 mt-1">Enero 2026</p>
                    </div>
                </div>
            </div>

            {/* Sede Payment Status Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Loyola Chart */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Estado de Pagos: Loyola</h3>
                    <div className="h-64 flex justify-center items-center">
                        <Doughnut
                            data={{
                                labels: ['Pagado', 'Pendiente'],
                                datasets: [{
                                    data: [15000, 5000],
                                    backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
                                    borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
                                    borderWidth: 1
                                }]
                            }}
                            options={{ plugins: { legend: { position: 'bottom' } } }}
                        />
                    </div>
                    <div className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
                        Total: S/ 20,000.00
                    </div>
                </div>

                {/* Recalde Chart */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Estado de Pagos: Recalde</h3>
                    <div className="h-64 flex justify-center items-center">
                        <Doughnut
                            data={{
                                labels: ['Pagado', 'Pendiente'],
                                datasets: [{
                                    data: [8000, 4500],
                                    backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
                                    borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
                                    borderWidth: 1
                                }]
                            }}
                            options={{ plugins: { legend: { position: 'bottom' } } }}
                        />
                    </div>
                    <div className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
                        Total: S/ 12,500.00
                    </div>
                </div>
            </div>

            {/* New Request Form */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                    <h3 className="font-bold text-slate-900 dark:text-white">Nueva Solicitud de Pago</h3>
                </div>
                <div className="p-6 md:p-8 space-y-8">
                    <div className="space-y-4">
                        <label className="text-sm font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Categoría</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => handleCategoryChange(cat.id)}
                                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border transition-all ${category === cat.id ? 'border-primary bg-primary/5 text-primary ring-2 ring-primary ring-offset-2 dark:ring-offset-slate-900' : 'border-slate-200 hover:border-primary/50 text-slate-500 hover:text-primary dark:border-slate-700 dark:hover:bg-slate-800'}`}
                                    type="button"
                                >
                                    <span className="material-symbols-outlined text-3xl">{cat.icon}</span>
                                    <span className="text-[10px] sm:text-xs font-bold uppercase text-center leading-tight">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Sede</label>
                            <select
                                className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary"
                                value={sede}
                                onChange={(e) => setSede(e.target.value)}
                            >
                                <option value="Loyola">Loyola</option>
                                <option value="Recalde">Recalde</option>
                                <option value="General">General</option>
                            </select>
                        </div>

                        {category !== 'OTROS' ? (
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Sub-categoría</label>
                                <select
                                    className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary"
                                    value={subCategory}
                                    onChange={(e) => setSubCategory(e.target.value)}
                                >
                                    <option value="">Seleccione...</option>
                                    {getSubCategories(category).map((sub, i) => (
                                        <option key={i} value={sub}>{sub}</option>
                                    ))}
                                </select>
                            </div>
                        ) : (
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Detalle del Gasto</label>
                                <input
                                    className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary"
                                    placeholder="Especifique el gasto..."
                                    type="text"
                                    value={provider}
                                    onChange={(e) => setProvider(e.target.value)}
                                    autoFocus
                                />
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Monto (S/)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400">S/</span>
                                <input
                                    className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 pl-8 pr-3 focus:ring-primary focus:border-primary"
                                    placeholder="0.00"
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Fecha Vencimiento</label>
                            <input
                                className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary"
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />
                        </div>

                        <div className="md:col-span-2 space-y-1">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Concepto / Comentario (Describe el requerimiento)</label>
                            <textarea
                                className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary min-h-[100px]"
                                placeholder="Ejemplo: Pago de NPS mes de diciembre..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        {(category !== 'OTROS' && !['PLANILLA', 'SUNAT'].includes(category)) && (
                            <div className="space-y-1">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Proveedor (Opcional)</label>
                                <input
                                    className="block w-full rounded-lg border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-white py-2.5 px-3 focus:ring-primary focus:border-primary"
                                    placeholder="Nombre del proveedor"
                                    type="text"
                                    value={provider} // Note: This shares state with OTROS detail in this simplified implementation. In real app, separate them.
                                    onChange={(e) => setProvider(e.target.value)}
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3">
                        <button onClick={() => navigate('/dashboard')} className="px-6 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 transition-colors">Cancelar</button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-medium shadow-lg hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                            <span className="material-symbols-outlined text-sm">send</span>
                            {loading ? 'Procesando...' : 'Registrar Pago'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Requests List */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">Historial de Requerimientos</h3>
                        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                            {['Todas', 'Loyola', 'Recalde'].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setFilterSede(s)}
                                    className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterSede === s ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={exportToExcel} className="p-2 text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-100" title="Exportar Excel">
                            <span className="material-symbols-outlined">table_view</span>
                        </button>
                        <button onClick={exportToPDF} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Exportar PDF">
                            <span className="material-symbols-outlined">picture_as_pdf</span>
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Categoría</th>
                                <th className="px-6 py-4">Concepto</th>
                                <th className="px-6 py-4">Sede</th>
                                <th className="px-6 py-4">Proveedor</th>
                                <th className="px-6 py-4 text-right">Monto</th>
                                <th className="px-6 py-4">Fecha Solici.</th>
                                <th className="px-6 py-4">Concepto / Detalle</th>
                                <th className="px-6 py-4">Vencimiento</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filteredRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{req.category}</td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{req.concept}</td>
                                    <td className="px-6 py-4 text-slate-500">{req.sede}</td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{req.provider}</td>
                                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">S/ {req.amount.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-slate-500 text-xs">{req.created_at}</td>
                                    <td className="px-6 py-4 text-slate-500 max-w-xs truncate" title={req.description}>{req.description}</td>
                                    <td className="px-6 py-4 text-slate-500">{req.due_date}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${req.status === 'Pagado' ? 'bg-green-100 text-green-800' :
                                                req.status === 'Aprobado' ? 'bg-blue-100 text-blue-800' :
                                                    'bg-yellow-100 text-yellow-800'}`}>
                                            {req.status}
                                        </span>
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

export const Logistics: React.FC = () => {
    const { requests, addRequest } = useFinancialData();
    const [filterSede, setFilterSede] = useState('Todas');
    const [activeLogTab, setActiveLogTab] = useState('list');

    // Form states
    const [newId, setNewId] = useState('');
    const [newCategory, setNewCategory] = useState('Infraestructura');
    const [newSubject, setNewSubject] = useState('');
    const [newAmount, setNewAmount] = useState('');
    const [newSede, setNewSede] = useState('Loyola');
    const [newDate, setNewDate] = useState('');
    const [newDescription, setNewDescription] = useState('');

    const logisticsRequests = requests.filter((r: any) => r.type === 'logistics');

    const handleAddRequirement = (e: React.FormEvent) => {
        e.preventDefault();
        const id = newId || `LOG-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const newReq = {
            id,
            type: 'logistics',
            date: newDate || new Date().toISOString().split('T')[0],
            category: newCategory,
            concept: newSubject,
            subject: newSubject, // legacy support for export
            amount: parseFloat(newAmount),
            status: 'Pendiente',
            sede: newSede,
            description: newDescription,
            spentAmount: 0 // for liquidations
        };
        addRequest(newReq);
        setNewId(''); setNewSubject(''); setNewAmount(''); setNewDescription(''); setNewDate('');
    };

    const handleUpdateSpent = (id: string, value: string) => {
        // This should theoretically go through a specialized update function in dataService
        // For now we simulate it or just use it for local display if we had a local update
        // Since we want global, I'll assume we can use a generic update if I add it to dataService
    };

    const dischargeSummary = logisticsRequests.reduce((acc: any, req: any) => {
        const diff = req.amount - (req.spentAmount || 0);
        if (diff === 0) acc.zero++;
        else if (diff > 0) acc.positive++;
        else acc.negative++;
        return acc;
    }, { positive: 0, negative: 0, zero: 0 });

    const dischargeChartData = {
        labels: ['Saldo Positivo', 'Saldo Negativo', 'Saldo Cero'],
        datasets: [{
            data: [dischargeSummary.positive, dischargeSummary.negative, dischargeSummary.zero],
            backgroundColor: ['#10b981', '#f43f5e', '#64748b'],
            hoverOffset: 4,
            borderWidth: 0,
        }]
    };

    const filteredList = logisticsRequests.filter((req: any) => filterSede === 'Todas' || req.sede === filterSede);

    const dynamicStats = {
        approved: logisticsRequests.filter((r: any) => r.status === 'Aprobado').length,
        rejected: logisticsRequests.filter((r: any) => r.status === 'Rechazado').length,
        observed: logisticsRequests.filter((r: any) => r.status === 'Observado').length,
        pending: logisticsRequests.filter((r: any) => r.status === 'Pendiente').length
    };

    const doughnutData = {
        labels: ['Aprobados', 'Rechazados', 'Observados', 'Pendientes'],
        datasets: [
            {
                label: '# de Requerimientos',
                data: [dynamicStats.approved, dynamicStats.rejected, dynamicStats.observed, dynamicStats.pending],
                backgroundColor: [
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(234, 179, 8, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                ],
                borderColor: [
                    'rgba(34, 197, 94, 1)',
                    'rgba(239, 68, 68, 1)',
                    'rgba(234, 179, 8, 1)',
                    'rgba(59, 130, 246, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredList);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Requerimientos");
        XLSX.writeFile(workbook, "Requerimientos_Logistica.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Requerimientos - Logística", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Fecha', 'Sede', 'Categoría', 'Asunto', 'Monto (S/)', 'Estado']],
            body: filteredList.map((req: any) => [req.id, req.date, req.sede, req.category, req.subject || req.concept, req.amount, req.status]),
            startY: 20,
        });
        doc.save("Requerimientos_Logistica.pdf");
    };

    const totalLoyola = logisticsRequests.filter((r: any) => r.sede === 'Loyola').reduce((sum: number, r: any) => sum + r.amount, 0);
    const totalRecalde = logisticsRequests.filter((r: any) => r.sede === 'Recalde').reduce((sum: number, r: any) => sum + r.amount, 0);

    return (
        <div className="p-6 lg:p-10 fade-in max-w-[1200px] mx-auto flex flex-col gap-8 font-sans">
            <PromotoriaMessage />
            <div className="flex justify-between items-end">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-black tracking-tight text-[#0d121b] dark:text-white">Logística e Infraestructura</h1>
                    <p className="text-[#4c669a] dark:text-gray-400">Gestione compras y mantenimiento para las sedes.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg border border-blue-100 dark:border-blue-800">
                        <p className="text-xs text-blue-600 dark:text-blue-300 font-bold uppercase">Total Loyola</p>
                        <p className="text-xl font-black text-[#0d121b] dark:text-white">S/ {totalLoyola.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                    </div>
                    <div className="bg-purple-50 dark:bg-purple-900/20 px-4 py-2 rounded-lg border border-purple-100 dark:border-purple-800">
                        <p className="text-xs text-purple-600 dark:text-purple-300 font-bold uppercase">Total Recalde</p>
                        <p className="text-xl font-black text-[#0d121b] dark:text-white">S/ {totalRecalde.toLocaleString('es-PE', { minimumFractionDigits: 2 })}</p>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Estado de Requerimientos</h3>
                    <div className="h-64 flex justify-center">
                        <Doughnut data={doughnutData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-6 flex flex-col items-center justify-center border border-green-100 dark:border-green-800">
                        <span className="text-4xl font-black text-green-600 dark:text-green-400">{dynamicStats.approved}</span>
                        <span className="text-sm font-bold text-green-800 dark:text-green-300 mt-2">Aprobados</span>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 flex flex-col items-center justify-center border border-red-100 dark:border-red-800">
                        <span className="text-4xl font-black text-red-600 dark:text-red-400">{dynamicStats.rejected}</span>
                        <span className="text-sm font-bold text-red-800 dark:text-red-300 mt-2">Rechazados</span>
                    </div>
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-6 flex flex-col items-center justify-center border border-yellow-100 dark:border-yellow-800">
                        <span className="text-4xl font-black text-yellow-600 dark:text-yellow-400">{dynamicStats.observed}</span>
                        <span className="text-sm font-bold text-yellow-800 dark:text-yellow-300 mt-2">Observados</span>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-6 flex flex-col items-center justify-center border border-blue-100 dark:border-blue-800">
                        <span className="text-4xl font-black text-blue-600 dark:text-blue-400">{dynamicStats.pending}</span>
                        <span className="text-sm font-bold text-blue-800 dark:text-blue-300 mt-2">Pendientes</span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-[#e7ebf3] dark:border-gray-700">
                <button
                    onClick={() => setActiveLogTab('list')}
                    className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${activeLogTab === 'list' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Gestión de Requerimientos
                </button>
                <button
                    onClick={() => setActiveLogTab('discharge')}
                    className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${activeLogTab === 'discharge' ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                >
                    Descargo de Requerimientos (Liquidación)
                </button>
            </div>

            {activeLogTab === 'list' ? (
                <>
                    {/* New Requirement Form */}
                    <section className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-4">
                        <div className="border-b border-[#e7ebf3] dark:border-gray-700 px-6 py-4 bg-slate-50/50 dark:bg-slate-800/50">
                            <h3 className="font-bold text-slate-900 dark:text-white">Generar Nuevo Requerimiento</h3>
                        </div>
                        <div className="p-6">
                            <form onSubmit={handleAddRequirement} className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">ID Requerimiento</label>
                                    <input
                                        required
                                        type="text"
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm font-mono font-bold"
                                        placeholder="REQ-000"
                                        value={newId}
                                        onChange={(e) => setNewId(e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Sede</label>
                                    <select
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm"
                                        value={newSede}
                                        onChange={(e) => setNewSede(e.target.value)}
                                    >
                                        <option value="Loyola">Loyola</option>
                                        <option value="Recalde">Recalde</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Categoría</label>
                                    <select
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm"
                                        value={newCategory}
                                        onChange={(e) => setNewCategory(e.target.value)}
                                    >
                                        <option value="Infraestructura">Infraestructura</option>
                                        <option value="Mantenimiento">Mantenimiento</option>
                                        <option value="Insumos">Insumos</option>
                                        <option value="Otros">Otros</option>
                                    </select>
                                </div>
                                <div className="md:col-span-3">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Fecha</label>
                                    <input
                                        type="date"
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm"
                                        value={newDate}
                                        onChange={(e) => setNewDate(e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-3">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Monto (S/)</label>
                                    <input
                                        required
                                        type="number"
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm font-bold"
                                        placeholder="0.00"
                                        value={newAmount}
                                        onChange={(e) => setNewAmount(e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-12">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Asunto / Resumen</label>
                                    <input
                                        required
                                        className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2.5 px-3 text-sm"
                                        placeholder="Ej: Reparación de sistema eléctrico"
                                        type="text"
                                        value={newSubject}
                                        onChange={(e) => setNewSubject(e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-12 text-right">
                                    <button type="submit" className="px-8 py-2.5 rounded-lg text-sm font-bold text-white bg-primary hover:bg-blue-700 shadow-lg flex items-center gap-2 ml-auto">
                                        <span className="material-symbols-outlined text-[20px]">send</span> Enviar Requerimiento
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>

                    {/* List and Export Section */}
                    <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden anim-in">
                        <div className="px-6 py-5 border-b border-[#e7ebf3] dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Listado General de Requerimientos</h2>
                            <div className="flex flex-col sm:flex-row gap-3 items-center">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-slate-500 dark:text-gray-400">Sede:</span>
                                    <select
                                        className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-sm rounded-lg p-2 focus:ring-primary focus:border-primary dark:text-white"
                                        value={filterSede}
                                        onChange={(e) => setFilterSede(e.target.value)}
                                    >
                                        <option value="Todas">Todas</option>
                                        <option value="Loyola">Loyola</option>
                                        <option value="Recalde">Recalde</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={exportToExcel} className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">table_view</span> Excel
                                    </button>
                                    <button onClick={exportToPDF} className="flex items-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors">
                                        <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span> PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-[#f6f6f8] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-semibold uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Fecha</th>
                                        <th className="px-6 py-4">Sede</th>
                                        <th className="px-6 py-4">Categoría</th>
                                        <th className="px-6 py-4">Asunto</th>
                                        <th className="px-6 py-4 text-right">Monto Solicitado</th>
                                        <th className="px-6 py-4 text-center">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {filteredList.map((req, i) => (
                                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{req.id}</td>
                                            <td className="px-6 py-4 text-slate-500 dark:text-gray-400">{req.date}</td>
                                            <td className="px-6 py-4 text-slate-700 dark:text-gray-300 font-medium">{req.sede}</td>
                                            <td className="px-6 py-4 text-slate-500 dark:text-gray-400">{req.category}</td>
                                            <td className="px-6 py-4 text-slate-700 dark:text-gray-300">{req.subject || req.concept}</td>
                                            <td className="px-6 py-4 text-right font-medium text-slate-900 dark:text-white">S/ {req.amount.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                ${req.status === 'Aprobado' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                                        req.status === 'Rechazado' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                                            req.status === 'Observado' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                                                                'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                                                    {req.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            ) : (
                <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                    {/* ... existing header ... */}
                    <div className="px-6 py-4 border-b border-[#e7ebf3] dark:border-gray-700 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-base">Liquidación y Descargos</h3>
                            <p className="text-xs text-slate-500">Resumen visual y detalle de saldos ejecutados.</p>
                        </div>
                    </div>

                    {/* Summary Section */}
                    {/* ... existing charts section ... */}

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">ID / Asunto</th>
                                    <th className="px-6 py-4 text-right">Monto Solicitado</th>
                                    <th className="px-6 py-4 text-center">Monto Ejecutado (Descargo)</th>
                                    <th className="px-6 py-4 text-right">Diferencia</th>
                                    <th className="px-6 py-4 text-center">Estado de Saldo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                                {logisticsRequests.map((req, i) => {
                                    const diff = req.amount - (req.spentAmount || 0);
                                    let statusLabel = diff === 0 ? 'Saldo Cero' : diff > 0 ? 'Saldo Positivo' : 'Saldo Negativo';
                                    let statusColor = diff === 0 ? 'bg-slate-100 text-slate-600' : diff > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700';

                                    return (
                                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-gray-800/30">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-primary">{req.id}</p>
                                                <p className="text-xs text-slate-500 truncate max-w-[200px]">{req.subject || req.concept}</p>
                                            </td>
                                            <td className="px-6 py-4 text-right font-medium dark:text-white">S/ {req.amount.toFixed(2)}</td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex justify-center items-center gap-2">
                                                    <span className="text-slate-400 text-xs">S/</span>
                                                    <input
                                                        type="number"
                                                        className="w-24 bg-slate-50 dark:bg-gray-800 border-b border-slate-200 dark:border-gray-600 rounded text-center font-bold text-sm focus:ring-2 focus:ring-primary/20 dark:text-white"
                                                        value={req.spentAmount || ''}
                                                        onChange={(e) => handleUpdateSpent(req.id, e.target.value)}
                                                    />
                                                </div>
                                            </td>
                                            <td className={`px-6 py-4 text-right font-black ${diff < 0 ? 'text-rose-600' : diff > 0 ? 'text-emerald-600' : 'dark:text-white'}`}>
                                                S/ {Math.abs(diff).toFixed(2)}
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
    )
};

export const HR: React.FC = () => {
    const { addAuditLog, staff, addStaff, updateStaff } = useFinancialData();
    const [filterSede, setFilterSede] = useState('Todas');

    const [newName, setNewName] = useState('');
    const [newRole, setNewRole] = useState('');
    const [newSalary, setNewSalary] = useState('');
    const [newSede, setNewSede] = useState('Loyola');

    const handleAddStaff = (e: React.FormEvent) => {
        e.preventDefault();
        const newEntry = {
            id: staff.length + 1,
            name: newName,
            role: newRole,
            salary: parseFloat(newSalary),
            status: 'Activo',
            sede: newSede
        };
        addStaff(newEntry);
        setNewName(''); setNewRole(''); setNewSalary('');
    };

    const toggleStatus = (id: number) => {
        const person = staff.find((s: any) => s.id === id);
        if (person) {
            updateStaff(id, { ...person, status: person.status === 'Activo' ? 'Baja' : 'Activo' });
        }
    };

    const filteredStaff = staff.filter(s => filterSede === 'Todas' || s.sede === filterSede);
    const activeStaff = staff.filter(s => s.status === 'Activo').length;
    const inactiveStaff = staff.length - activeStaff;
    const totalStaff = staff.length;
    const activePercentage = totalStaff > 0 ? (activeStaff / totalStaff) * 100 : 0;

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredStaff);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Personal");
        XLSX.writeFile(workbook, "RRHH_Personal.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Recursos Humanos", 14, 16);
        (doc as any).autoTable({
            head: [['Nombre', 'Cargo', 'Sede', 'Sueldo', 'Estado']],
            body: filteredStaff.map(s => [s.name, s.role, s.sede, s.salary, s.status]),
            startY: 20,
        });
        doc.save("RRHH_Personal.pdf");
    };

    const legalIssues = [
        { entity: 'SUNAFIL', status: 'Pendiente', sede: 'Loyola' },
        { entity: 'MINEDU', status: 'Descargado', sede: 'Recalde' }
    ];

    const legalChartData = {
        labels: ['Loyola', 'Recalde'],
        datasets: [
            {
                label: 'Pendiente',
                data: [
                    legalIssues.filter(i => i.sede === 'Loyola' && i.status === 'Pendiente').length,
                    legalIssues.filter(i => i.sede === 'Recalde' && i.status === 'Pendiente').length
                ],
                backgroundColor: 'rgba(234, 179, 8, 0.8)',
                borderRadius: 4,
            },
            {
                label: 'Descargado',
                data: [
                    legalIssues.filter(i => i.sede === 'Loyola' && i.status === 'Descargado').length,
                    legalIssues.filter(i => i.sede === 'Recalde' && i.status === 'Descargado').length
                ],
                backgroundColor: 'rgba(34, 197, 94, 0.8)',
                borderRadius: 4,
            }
        ]
    };

    const legalChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { position: 'bottom' as const, labels: { boxWidth: 12, usePointStyle: true } }
        },
        scales: {
            x: { stacked: true, grid: { display: false } },
            y: { stacked: true, grid: { color: '#f3f4f6' }, ticks: { stepSize: 1 } }
        }
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-7xl mx-auto flex flex-col gap-8 font-sans">
            <PromotoriaMessage />
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0d121b] dark:text-white">RRHH y Legal</h1>
                    <p className="text-[#4c669a] dark:text-gray-400 mt-1">Gestión de personal y seguimiento legal.</p>
                </div>
            </div>

            <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#e7ebf3] dark:border-gray-700 bg-[#f6f6f8] dark:bg-gray-800/50">
                    <h3 className="font-bold text-slate-900 dark:text-white">Registro de Nuevo Colaborador</h3>
                </div>
                <form onSubmit={handleAddStaff} className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase">Nombre Completo</label>
                        <input required className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2 px-3 text-sm" placeholder="Ej: Juan Pérez" value={newName} onChange={(e) => setNewName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase">Cargo / Rol</label>
                        <input required className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2 px-3 text-sm" placeholder="Ej: Docente" value={newRole} onChange={(e) => setNewRole(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase">Remuneración (S/)</label>
                        <input required type="number" className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2 px-3 text-sm" placeholder="0.00" value={newSalary} onChange={(e) => setNewSalary(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase">Sede</label>
                        <select className="w-full rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white py-2 px-3 text-sm" value={newSede} onChange={(e) => setNewSede(e.target.value)}>
                            <option value="Loyola">Loyola</option>
                            <option value="Recalde">Recalde</option>
                        </select>
                    </div>
                    <div className="md:col-span-4 flex justify-end">
                        <button type="submit" className="px-6 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">person_add</span> Registrar Colaborador
                        </button>
                    </div>
                </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6 flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Resumen de Personal</h3>
                        <p className="text-sm text-slate-500 dark:text-gray-400">Distribución de colaboradores activos vs bajas.</p>
                    </div>
                    <div className="mt-6 flex items-center gap-8">
                        <div className="relative size-32">
                            <svg className="size-full -rotate-90" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                                <path className="fill-none stroke-gray-100 dark:stroke-gray-700" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeWidth="3" strokeDasharray="100, 100" />
                                <path className="fill-none stroke-primary" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" strokeWidth="3" strokeDasharray={`${activePercentage}, 100`} />
                            </svg>
                            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                                <span className="text-2xl font-bold text-slate-900 dark:text-white">{totalStaff}</span>
                                <span className="block text-[10px] text-slate-500 uppercase font-bold">Total</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-3 flex-1">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="size-3 rounded-full bg-primary"></div>
                                    <span className="text-sm font-medium text-slate-700 dark:text-gray-300">Activos</span>
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{activeStaff}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <div className="size-3 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                                    <span className="text-sm font-medium text-slate-700 dark:text-gray-300">Baja / Inactivo</span>
                                </div>
                                <span className="text-sm font-bold text-slate-900 dark:text-white">{inactiveStaff}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6 flex flex-col justify-center items-center text-center">
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-full mb-3 text-primary">
                            <span className="material-symbols-outlined text-3xl">groups</span>
                        </div>
                        <h4 className="text-3xl font-bold text-slate-900 dark:text-white">{activeStaff}</h4>
                        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">Personal Activo Total</p>
                    </div>
                    <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6 flex flex-col justify-center items-center text-center">
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-full mb-3 text-orange-600 dark:text-orange-400">
                            <span className="material-symbols-outlined text-3xl">person_off</span>
                        </div>
                        <h4 className="text-3xl font-bold text-slate-900 dark:text-white">{inactiveStaff}</h4>
                        <p className="text-sm text-slate-500 dark:text-gray-400 font-medium">Personal de Baja</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-[#e7ebf3] dark:border-gray-700 flex flex-wrap justify-between items-center gap-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-lg font-bold">Gestión de Colaboradores</h2>
                            <div className="flex bg-slate-100 dark:bg-gray-800 rounded-lg p-1">
                                {['Todas', 'Loyola', 'Recalde'].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setFilterSede(s)}
                                        className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${filterSede === s ? 'bg-white dark:bg-gray-700 shadow-sm text-primary' : 'text-slate-500'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={exportToExcel} className="p-2 text-slate-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors border border-transparent hover:border-green-100" title="Exportar Excel">
                                <span className="material-symbols-outlined text-sm">table_view</span>
                            </button>
                            <button onClick={exportToPDF} className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Exportar PDF">
                                <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                            </button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#f6f6f8] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Colaborador</th>
                                    <th className="px-6 py-4">Rol / Cargo</th>
                                    <th className="px-6 py-4 text-center">Estado</th>
                                    <th className="px-6 py-4 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#e7ebf3] dark:divide-gray-700">
                                {filteredStaff.map((row) => (
                                    <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4 text-sm font-medium dark:text-white">
                                            {row.name}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 dark:text-gray-400">
                                            {row.role}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase
                                                ${row.status === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {row.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <button onClick={() => toggleStatus(row.id)} className="text-slate-400 hover:text-primary p-1 rounded-full hover:bg-slate-100 dark:hover:bg-gray-700 transition-colors">
                                                <span className="material-symbols-outlined text-sm">sync</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="lg:col-span-4 bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Casos Legales por Sede</h3>
                    <div className="h-64">
                        <Bar data={legalChartData} options={legalChartOptions} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export const Maintenance: React.FC = () => {
    const { addRequest, addAuditLog } = useFinancialData();
    const [filterSede, setFilterSede] = useState('Todas');
    const [maintenanceTasks, setMaintenanceTasks] = useState([
        { id: 'MNT-001', date: '2023-11-20', type: 'Preventivo', location: 'Loyola', description: 'Revisión de generadores', cost: 1200, status: 'Completado' },
        { id: 'MNT-002', date: '2023-11-21', type: 'Correctivo', location: 'Recalde', description: 'Reparación de filtración baño 2do piso', cost: 450, status: 'Pendiente' },
        { id: 'MNT-003', date: '2023-11-22', type: 'Mejora', location: 'Loyola', description: 'Luminarias LED Pasillos', cost: 800, status: 'En Proceso' },
        { id: 'MNT-004', date: '2023-11-23', type: 'Preventivo', location: 'Recalde', description: 'Mantenimiento Aire Acondicionado', cost: 2500, status: 'Completado' },
        { id: 'MNT-005', date: '2023-11-24', type: 'Urgente', location: 'Loyola', description: 'Falla tablero eléctrico principal', cost: 3500, status: 'Observado' },
    ]);

    const [newType, setNewType] = useState('Preventivo');
    const [newLocation, setNewLocation] = useState('Loyola');
    const [newDesc, setNewDesc] = useState('');
    const [newCost, setNewCost] = useState('');
    const [newDate, setNewDate] = useState('');

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        const newTask = {
            id: `MNT-${(maintenanceTasks.length + 1).toString().padStart(3, '0')}`,
            date: newDate || new Date().toISOString().split('T')[0],
            type: newType,
            location: newLocation,
            description: newDesc,
            cost: parseFloat(newCost),
            status: 'Pendiente'
        };
        setMaintenanceTasks([...maintenanceTasks, newTask]);
        if (parseFloat(newCost) > 0) {
            addRequest({
                id: `REQ-MNT-${newTask.id}`,
                type: 'maintenance',
                category: `Mantenimiento ${newType}`,
                concept: newDesc,
                amount: parseFloat(newCost),
                sede: newLocation,
                status: 'Pendiente',
                date: newTask.date
            });
        }
        addAuditLog('Tarea de Mantenimiento', `Nueva tarea ${newTask.id} en sede ${newLocation}`);
        setNewDesc(''); setNewCost('');
    };

    const filteredTasks = maintenanceTasks.filter(t => filterSede === 'Todas' || t.location === filterSede);
    const totalLoyola = maintenanceTasks.filter(t => t.location === 'Loyola').reduce((sum, t) => sum + t.cost, 0);
    const totalRecalde = maintenanceTasks.filter(t => t.location === 'Recalde').reduce((sum, t) => sum + t.cost, 0);

    const stats = {
        completed: maintenanceTasks.filter(t => t.status === 'Completado').length,
        pending: maintenanceTasks.filter(t => t.status === 'Pendiente').length,
        inProgress: maintenanceTasks.filter(t => t.status === 'En Proceso').length,
        observed: maintenanceTasks.filter(t => t.status === 'Observado').length,
    };

    const doughnutData = {
        labels: ['Completado', 'Pendiente', 'En Proceso', 'Observado'],
        datasets: [{
            data: [stats.completed, stats.pending, stats.inProgress, stats.observed],
            backgroundColor: ['#22c55e', '#3b82f6', '#eab308', '#ef4444'],
        }]
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(filteredTasks);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Mantenimiento");
        XLSX.writeFile(workbook, "Infraestructura_Mantenimiento.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Infraestructura y Mantenimiento", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Sede', 'Tipo', 'Descripción', 'Costo', 'Estado']],
            body: filteredTasks.map(t => [t.id, t.location, t.type, t.description, t.cost, t.status]),
            startY: 20,
        });
        doc.save("Reporte_Mantenimiento.pdf");
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-7xl mx-auto flex flex-col gap-8 font-sans">
            <PromotoriaMessage />
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#0d121b] dark:text-white">Infraestructura y Mantenimiento</h1>
                    <p className="text-[#4c669a] dark:text-gray-400 mt-1">Control de obras y mantenimiento preventivo.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-emerald-50 dark:bg-emerald-900/20 px-4 py-2 rounded-lg border border-emerald-100 dark:border-emerald-800">
                        <p className="text-xs text-emerald-600 dark:text-emerald-300 font-bold uppercase">Loyola</p>
                        <p className="text-xl font-black text-[#0d121b] dark:text-white">S/ {totalLoyola.toLocaleString()}</p>
                    </div>
                    <div className="bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-lg border border-amber-100 dark:border-amber-800">
                        <p className="text-xs text-amber-600 dark:text-amber-300 font-bold uppercase">Recalde</p>
                        <p className="text-xl font-black text-[#0d121b] dark:text-white">S/ {totalRecalde.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm p-6">
                    <h3 className="text-lg font-bold dark:text-white mb-4">Avance de Tareas</h3>
                    <div className="h-64 flex justify-center">
                        <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 flex flex-col items-center justify-center border border-green-100 dark:border-green-800">
                        <span className="text-4xl font-black text-green-600 dark:text-green-400">{stats.completed}</span>
                        <span className="text-xs font-bold text-green-800 dark:text-green-300 mt-1">Completados</span>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex flex-col items-center justify-center border border-blue-100 dark:border-blue-800">
                        <span className="text-4xl font-black text-blue-600 dark:text-blue-400">{stats.pending}</span>
                        <span className="text-xs font-bold text-blue-800 dark:text-blue-300 mt-1">Pendientes</span>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="border-b border-[#e7ebf3] dark:border-gray-700 px-6 py-4 bg-slate-50/50 dark:bg-slate-800/50">
                    <h3 className="font-bold text-slate-900 dark:text-white">Registrar Nueva Tarea</h3>
                </div>
                <form onSubmit={handleAddTask} className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select className="rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-sm" value={newLocation} onChange={(e) => setNewLocation(e.target.value)}>
                        <option value="Loyola">Loyola</option>
                        <option value="Recalde">Recalde</option>
                    </select>
                    <select className="rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-sm" value={newType} onChange={(e) => setNewType(e.target.value)}>
                        <option value="Preventivo">Preventivo</option>
                        <option value="Correctivo">Correctivo</option>
                        <option value="Mejora">Mejora</option>
                        <option value="Urgente">Urgente</option>
                    </select>
                    <input type="number" className="rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-sm" placeholder="Monto" value={newCost} onChange={(e) => setNewCost(e.target.value)} />
                    <input className="rounded-lg border-[#cfd7e7] dark:border-gray-600 bg-white dark:bg-gray-800 py-2 px-3 text-sm" placeholder="Descripción" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                    <div className="md:col-span-4 flex justify-end">
                        <button type="submit" className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-bold shadow-sm">Registrar Tarea</button>
                    </div>
                </form>
            </div>

            <div className="bg-white dark:bg-[#1a2230] rounded-xl border border-[#e7ebf3] dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-[#e7ebf3] dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold">Bitácora de Tareas</h2>
                    <div className="flex gap-2">
                        <button onClick={exportToExcel} className="p-2 text-slate-500 hover:text-green-600 border border-transparent hover:border-green-100 rounded-lg">
                            <span className="material-symbols-outlined text-sm">table_view</span>
                        </button>
                        <button onClick={exportToPDF} className="p-2 text-slate-500 hover:text-red-600 border border-transparent hover:border-red-100 rounded-lg">
                            <span className="material-symbols-outlined text-sm">picture_as_pdf</span>
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#f6f6f8] dark:bg-gray-800/50 text-[#4c669a] font-semibold">
                            <tr>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Sede</th>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">Descripción</th>
                                <th className="px-6 py-4 text-right">Costo</th>
                                <th className="px-6 py-4 text-center">Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e7ebf3] dark:divide-gray-700">
                            {filteredTasks.map((task) => (
                                <tr key={task.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                                    <td className="px-6 py-4">{task.id}</td>
                                    <td className="px-6 py-4">{task.location}</td>
                                    <td className="px-6 py-4">{task.type}</td>
                                    <td className="px-6 py-4">{task.description}</td>
                                    <td className="px-6 py-4 text-right">S/ {task.cost.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${task.status === 'Completado' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{task.status}</span>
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

export const Secretary: React.FC = () => {
    const { procedures, addProcedure, updateProcedureStatus } = useFinancialData();

    const [showForm, setShowForm] = useState(false);
    const [newStudent, setNewStudent] = useState('');
    const [newType, setNewType] = useState('Certificado de Estudios');
    const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);

    const handleAddProcedure = (e: React.FormEvent) => {
        e.preventDefault();
        const newId = `SEC-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        const procedure = {
            id: newId,
            student: newStudent,
            type: newType,
            date: newDate,
            status: 'Pendiente'
        };
        addProcedure(procedure);
        setNewStudent('');
        setShowForm(false);
    };

    const handleStatusChange = (id: string, newStatus: string) => {
        updateProcedureStatus(id, newStatus);
    };

    const exportToExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(procedures);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Tramites_Secretaria");
        XLSX.writeFile(workbook, "Tramites_Secretaria.xlsx");
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("Reporte de Trámites - Secretaría San Ignacio", 14, 16);
        (doc as any).autoTable({
            head: [['ID', 'Alumno', 'Tipo', 'Fecha', 'Estado']],
            body: procedures.map((t: any) => [t.id, t.student, t.type, t.date, t.status]),
            startY: 20,
        });
        doc.save("Reporte_Secretaria.pdf");
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-7xl mx-auto font-display flex flex-col gap-8">
            <PromotoriaMessage />
            <div className="flex justify-between items-end">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Gestión de Secretaría</h1>
                    <p className="text-slate-500 dark:text-gray-400 text-sm">Registro de trámites documentarios y atención al centro educativo.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-lg hover:bg-primary/90 text-sm font-bold shadow-lg shadow-primary/20 transition-all font-sans"
                    >
                        <span className="material-symbols-outlined">{showForm ? 'close' : 'add_circle'}</span>
                        {showForm ? 'Cancelar' : 'Nuevo Trámite'}
                    </button>
                    <button className="flex items-center gap-2 bg-white dark:bg-gray-800 text-slate-700 dark:text-white px-4 py-2.5 rounded-lg border border-slate-200 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-gray-700 text-sm font-bold transition-all font-sans">
                        <span className="material-symbols-outlined">print</span> Imprimir
                    </button>
                </div>
            </div>

            {showForm && (
                <div className="bg-white dark:bg-[#1a2230] p-8 rounded-3xl border border-primary/20 shadow-2xl animate-in zoom-in-95 duration-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined">edit_square</span>
                        </div>
                        <h3 className="text-xl font-bold dark:text-white">Registrar Nuevo Trámite</h3>
                    </div>
                    <form onSubmit={handleAddProcedure} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Nombre Completo del Alumno</label>
                            <input
                                required
                                type="text"
                                placeholder="Ej: Juan Perez"
                                value={newStudent}
                                onChange={(e) => setNewStudent(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-3 px-4 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tipo de Documentación</label>
                            <select
                                value={newType}
                                onChange={(e) => setNewType(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-3 px-4 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
                            >
                                <option>Certificado de Estudios</option>
                                <option>Constancia de Matrícula</option>
                                <option>Duplicado de Carnet</option>
                                <option>Constancia de Buena Conducta</option>
                                <option>Reserva de Vacante</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Fecha de Solicitud</label>
                            <input
                                required
                                type="date"
                                value={newDate}
                                onChange={(e) => setNewDate(e.target.value)}
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-3 px-4 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="md:col-span-3 flex justify-end">
                            <button
                                type="submit"
                                className="bg-primary text-white py-3 px-10 rounded-2xl text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                <span className="material-symbols-outlined text-sm">save</span> Guardar Trámite
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-[#1a2230] p-6 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm transition-all hover:border-primary/20 group">
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Trámites de Hoy</p>
                    <div className="flex justify-between items-end">
                        <h3 className="text-4xl font-black text-slate-900 dark:text-white">{procedures.filter((t: any) => t.date === new Date().toISOString().split('T')[0]).length || 0}</h3>
                        <span className="material-symbols-outlined text-slate-200 dark:text-gray-800 text-4xl group-hover:text-primary/20 transition-colors">today</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#1a2230] p-6 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm transition-all hover:border-rose-200/20 group">
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Pendientes de Firma</p>
                    <div className="flex justify-between items-end">
                        <h3 className="text-4xl font-black text-rose-600">{procedures.filter((t: any) => t.status === 'Pendiente').length}</h3>
                        <span className="material-symbols-outlined text-slate-200 dark:text-gray-800 text-4xl group-hover:text-rose-600/20 transition-colors">ink_pen</span>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#1a2230] p-6 rounded-2xl border border-slate-200 dark:border-gray-700 shadow-sm transition-all hover:border-emerald-200/20 group">
                    <p className="text-slate-500 dark:text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">Listos para Entrega</p>
                    <div className="flex justify-between items-end">
                        <h3 className="text-4xl font-black text-emerald-600">{procedures.filter((t: any) => t.status === 'Listo').length}</h3>
                        <span className="material-symbols-outlined text-slate-200 dark:text-gray-800 text-4xl group-hover:text-emerald-600/20 transition-colors">check_circle</span>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-[#1a2230] rounded-3xl border border-slate-200 dark:border-gray-700 shadow-xl overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center bg-slate-50/50 dark:bg-gray-800/50 gap-4">
                    <h3 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Registro General de Alumnos</h3>
                    <div className="flex items-center gap-3">
                        <button onClick={exportToExcel} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-100 dark:shadow-none font-sans">
                            <span className="material-symbols-outlined text-sm">table_view</span> Excel
                        </button>
                        <button onClick={exportToPDF} className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-rose-100 dark:shadow-none font-sans">
                            <span className="material-symbols-outlined text-sm">picture_as_pdf</span> PDF
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 font-black uppercase tracking-widest text-[10px]">
                            <tr>
                                <th className="px-8 py-5">Identificador</th>
                                <th className="px-8 py-5">Nombre del Alumno</th>
                                <th className="px-8 py-5">Trámite / Solicitud</th>
                                <th className="px-8 py-5 text-center">Fecha</th>
                                <th className="px-8 py-5 text-center">Cambiar Estado</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                            {procedures.map((task: any) => (
                                <tr key={task.id} className="hover:bg-primary/[0.02] dark:hover:bg-primary/[0.05] transition-colors group">
                                    <td className="px-8 py-5 font-black text-primary text-xs">{task.id}</td>
                                    <td className="px-8 py-5 font-bold text-slate-900 dark:text-white">{task.student}</td>
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary/40"></span>
                                            <span className="text-slate-600 dark:text-slate-300 font-medium">{task.type}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-center text-slate-400 font-bold text-xs">{task.date}</td>
                                    <td className="px-8 py-5">
                                        <div className="flex justify-center">
                                            <select
                                                value={task.status}
                                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm border-none cursor-pointer focus:ring-2 focus:ring-primary/20 transition-all ${task.status === 'Listo' ? 'bg-emerald-100 text-emerald-700' :
                                                    task.status === 'En trámite' ? 'bg-amber-100 text-amber-700' :
                                                        'bg-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                <option value="Pendiente">Pendiente</option>
                                                <option value="En trámite">En trámite</option>
                                                <option value="Listo">Listo</option>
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

export const IncomeRegistration: React.FC = () => {
    const { incomes, addIncome } = useFinancialData();
    const [sede, setSede] = useState('Loyola');
    const [month, setMonth] = useState('Enero');
    const [category, setCategory] = useState('Pensiones');
    const [amount, setAmount] = useState('');

    const handleAddIncome = (e: React.FormEvent) => {
        e.preventDefault();
        const newIncome = {
            id: `INC-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
            sede,
            month,
            category,
            amount: parseFloat(amount),
            date: new Date().toISOString().split('T')[0]
        };
        addIncome(newIncome);
        setAmount('');
    };

    const handleExportExcel = () => {
        const worksheet = XLSX.utils.json_to_sheet(incomes);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Ingresos");
        XLSX.writeFile(workbook, `Ingresos_Institucionales_${new Date().toLocaleDateString()}.xlsx`);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text("Reporte de Ingresos Mensuales", 14, 22);
        doc.setFontSize(10);
        doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 30);

        (doc as any).autoTable({
            head: [['ID', 'Sede', 'Mes', 'Categoría', 'Monto', 'Fecha']],
            body: incomes.map((inc: any) => [inc.id, inc.sede, inc.month, inc.category, `S/ ${inc.amount.toLocaleString()}`, inc.date]),
            startY: 40,
            styles: { font: 'helvetica', fontSize: 9 },
            headStyles: { fillColor: [5, 150, 105] }
        });

        doc.save(`Reporte_Ingresos_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-7xl mx-auto flex flex-col gap-8 font-sans">
            <PromotoriaMessage />
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                        <span className="bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">Recaudación Institucional</span>
                    </div>
                    <h2 className="text-4xl font-black tracking-tight text-[#0d121b] dark:text-white uppercase italic">Registro de <span className="text-emerald-600">Ingresos Mensuales</span></h2>
                    <p className="text-[#4c669a] dark:text-gray-400 font-medium">Control de pensiones, matrículas y otros ingresos por sede.</p>
                </div>
                <div className="flex gap-4 mb-2">
                    <button onClick={handleExportExcel} className="flex items-center gap-2 bg-white dark:bg-gray-800 text-slate-900 dark:text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg border border-slate-100 dark:border-gray-700 hover:-translate-y-1">
                        <span className="material-symbols-outlined text-sm text-emerald-600">table_view</span> EXCEL
                    </button>
                    <button onClick={handleExportPDF} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl hover:-translate-y-1 border-t border-white/10">
                        <span className="material-symbols-outlined text-sm text-rose-400">picture_as_pdf</span> PDF
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Registration Form */}
                <div className="lg:col-span-1 bg-white dark:bg-[#1a2230] p-8 rounded-[40px] border border-slate-100 dark:border-gray-800 shadow-xl self-start">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6 uppercase tracking-tight italic">Nueva Entrada</h3>
                    <form onSubmit={handleAddIncome} className="space-y-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Sede Universitaria</label>
                            <div className="grid grid-cols-2 gap-2">
                                {['Loyola', 'Recalde'].map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setSede(s)}
                                        className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${sede === s ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Mes de Recaudación</label>
                            <select
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                value={month}
                                onChange={(e) => setMonth(e.target.value)}
                            >
                                {['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'].map(m => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Categoría</label>
                            <select
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-6 text-sm font-bold text-slate-700 dark:text-white focus:ring-2 focus:ring-emerald-500/20 outline-none"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="Pensiones">Pensiones Académicas</option>
                                <option value="Matrículas">Matrículas Ciclo</option>
                                <option value="Certificados">Certificados y Constancias</option>
                                <option value="Eventos">Eventos y Seminarios</option>
                                <option value="Otros Ingresos">Otros Ingresos Diversos</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Monto Total Recaudado (S/)</label>
                            <input
                                required
                                type="number"
                                placeholder="0.00"
                                className="w-full bg-slate-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-6 text-xl font-black text-emerald-600 focus:ring-2 focus:ring-emerald-500/20 tabular-nums outline-none"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                            <span className="material-symbols-outlined">add_circle</span>
                            Registrar Ingreso
                        </button>
                    </form>
                </div>

                {/* History Table */}
                <div className="lg:col-span-2 bg-white dark:bg-[#1a2230] rounded-[40px] border border-slate-100 dark:border-gray-800 shadow-xl overflow-hidden">
                    <div className="px-10 py-8 border-b border-slate-50 dark:border-gray-800 flex justify-between items-center bg-slate-50/20">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">Bitácora de Ingresos</h3>
                            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Últimos movimientos registrados</p>
                        </div>
                        <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">
                            Fiscalizado 2024
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#f8f9fc] dark:bg-gray-800/50 text-[#4c669a] dark:text-gray-400 text-[10px] font-black uppercase tracking-widest">
                                <tr>
                                    <th className="px-10 py-6">ID / Fecha</th>
                                    <th className="px-10 py-6">Sede / Mes</th>
                                    <th className="px-10 py-6">Detalle</th>
                                    <th className="px-10 py-6 text-right">Monto</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50 dark:divide-gray-800">
                                {incomes.map((inc: any) => (
                                    <tr key={inc.id} className="hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10 transition-colors">
                                        <td className="px-10 py-6">
                                            <p className="font-black text-slate-900 dark:text-white text-xs">{inc.id}</p>
                                            <p className="text-[9px] text-slate-400 font-bold uppercase">{inc.date}</p>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className={`inline-flex items-center rounded-lg ${inc.sede === 'Loyola' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'} px-3 py-1 text-[9px] font-black uppercase tracking-widest mb-1`}>
                                                {inc.sede}
                                            </span>
                                            <p className="text-xs font-bold text-slate-500">{inc.month}</p>
                                        </td>
                                        <td className="px-10 py-6">
                                            <p className="text-xs font-black text-slate-700 dark:text-gray-300 uppercase tracking-tight italic">{inc.category}</p>
                                        </td>
                                        <td className="px-10 py-6 text-right">
                                            <p className="text-lg font-black text-emerald-600 italic tracking-tighter tabular-nums underline decoration-emerald-200 underline-offset-4">
                                                S/ {inc.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};