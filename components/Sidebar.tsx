import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface SidebarLinkProps {
    to: string;
    icon: string;
    label: string;
    active: boolean;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({ to, icon, label, active }) => (
    <Link to={to} className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-[#4c669a] dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-slate-900 dark:hover:text-white'}`}>
        <span className={`material-symbols-outlined ${active ? 'text-primary' : ''}`}>{icon}</span>
        <p className={`text-sm font-medium leading-normal ${active ? 'text-primary' : ''}`}>{label}</p>
    </Link>
);

export const Sidebar: React.FC = () => {
    const location = useLocation();
    const p = location.pathname;

    return (
        <div className="w-80 border-r border-[#e7ebf3] dark:border-gray-800 bg-white dark:bg-[#101622] flex-col justify-between hidden lg:flex sticky top-0 h-screen overflow-y-auto shrink-0 z-20">
            <div className="flex flex-col gap-4 p-4">
                <div className="flex gap-3 items-center px-2 py-4">
                    <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-12 shadow-sm" style={{ backgroundImage: 'url("https://picsum.photos/200/200")' }}></div>
                    <div className="flex flex-col">
                        <h1 className="text-[#0d121b] dark:text-white text-lg font-bold leading-normal">San Ignacio</h1>
                        <p className="text-[#4c669a] dark:text-gray-400 text-xs font-normal leading-normal">Plataforma Financiera</p>
                    </div>
                </div>
                <div className="flex flex-col gap-1">
                    <SidebarLink to="/dashboard" icon="grid_view" label="Panel de Control" active={p === '/dashboard'} />
                    <SidebarLink to="/accounting" icon="calculate" label="Contabilidad" active={p === '/accounting'} />
                    <SidebarLink to="/income" icon="account_balance_wallet" label="Ingresos" active={p === '/income'} />
                    <SidebarLink to="/hr" icon="groups" label="Recursos Humanos" active={p === '/hr'} />
                    <SidebarLink to="/logistics" icon="inventory_2" label="Logística y Compras" active={p === '/logistics'} />
                    <SidebarLink to="/maintenance" icon="domain" label="Infraestructura" active={p === '/maintenance'} />
                    <SidebarLink to="/secretary" icon="edit_note" label="Secretaría" active={p === '/secretary'} />
                    <SidebarLink to="/director" icon="corporate_fare" label="Dirección" active={p === '/director'} />
                    <SidebarLink to="/reports" icon="description" label="Reportes" active={p === '/reports'} />
                    <SidebarLink to="/audit" icon="fact_check" label="Auditoría" active={p === '/audit'} />
                    <SidebarLink to="/notifications" icon="notifications" label="Notificaciones" active={p === '/notifications'} />
                    <SidebarLink to="/approvals" icon="check_circle" label="Aprobaciones" active={p === '/approvals'} />
                    <div className="pt-2 mt-2 border-t border-gray-100 dark:border-gray-800">
                        <SidebarLink to="/ai-scanner" icon="document_scanner" label="Escáner IA" active={p === '/ai-scanner'} />
                    </div>
                </div>
            </div>
            <div className="p-4 border-t border-[#e7ebf3] dark:border-gray-800">
                <Link to="/" className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors">
                    <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10" style={{ backgroundImage: 'url("https://picsum.photos/201/201")' }}></div>
                    <div className="flex flex-col">
                        <h1 className="text-[#0d121b] dark:text-white text-sm font-medium leading-normal">Promotor</h1>
                        <p className="text-[#4c669a] dark:text-gray-400 text-xs font-normal leading-normal">Salir al Menú</p>
                    </div>
                </Link>
            </div>
        </div>
    );
};