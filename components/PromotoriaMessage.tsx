import React from 'react';

export const PromotoriaMessage: React.FC = () => {
    const [isVisible, setIsVisible] = React.useState(true);

    if (!isVisible) return null;

    return (
        <div className="bg-gradient-to-r from-granate/90 to-primary/90 text-white p-4 rounded-xl shadow-lg border border-white/20 mb-6 animate-in slide-in-from-top duration-500 flex justify-between items-center relative overflow-hidden group">
            <div className="absolute right-[-20px] top-[-10px] opacity-10 rotate-12 transition-transform group-hover:scale-110">
                <span className="material-symbols-outlined text-[80px]">campaign</span>
            </div>

            <div className="flex gap-4 items-center">
                <div className="bg-white/20 p-2 rounded-full h-10 w-10 flex items-center justify-center">
                    <span className="material-symbols-outlined">campaign</span>
                </div>
                <div className="flex flex-col">
                    <h4 className="text-[10px] font-black uppercase tracking-widest opacity-80 decoration-white/30 underline-offset-2 underline decoration-solid">Mensaje de Promotoría</h4>
                    <p className="text-sm font-bold tracking-tight">Recordatorio: Mañana es el cierre de caja mensual. Favor de liquidar requerimientos pendientes.</p>
                </div>
            </div>

            <button
                onClick={() => setIsVisible(false)}
                className="h-8 w-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
            >
                <span className="material-symbols-outlined text-sm">close</span>
            </button>
        </div>
    );
};
