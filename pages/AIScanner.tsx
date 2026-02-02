import React, { useState } from 'react';
import { analyzeImage } from '../services/geminiService';
import * as XLSX from 'xlsx';
import { useFinancialData } from '../services/dataService';

interface ScannedDoc {
    id: string;
    name: string;
    originalName: string;
    user: string;
    area: string;
    dateTime: string;
    fileUrl: string;
    apiResult?: string;
}

export const AIScanner: React.FC = () => {
    const { scannedDocs, addScannedDoc, currentUser } = useFinancialData();
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [sede, setSede] = useState('Loyola');

    const validPrefixes = ['requerimiento', 'factura', 'boleta', 'declaracion jurada', 'descargo', 'otros'];

    const validateFileName = (name: string) => {
        const lowerName = name.toLowerCase();
        return validPrefixes.some(prefix => lowerName.startsWith(prefix));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setError(null);
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            if (!validateFileName(file.name)) {
                setError(`El nombre del archivo debe iniciar con: ${validPrefixes.join(', ')}`);
                setSelectedFile(null);
                setPreviewUrl(null);
                return;
            }

            setSelectedFile(file);
            if (file.type.startsWith('image/')) {
                setPreviewUrl(URL.createObjectURL(file));
            } else {
                setPreviewUrl(null); // No preview for PDF
            }
            setAnalysis('');
        }
    };

    const handleAnalyze = async () => {
        if (!selectedFile) return;

        setIsLoading(true);
        setError(null);
        try {
            const reader = new FileReader();
            reader.readAsDataURL(selectedFile);
            reader.onload = async () => {
                const base64 = reader.result as string;
                const prompt = "Analiza este documento y extrae los conceptos principales, montos y fechas en un formato de lista.";
                const result = await analyzeImage(base64, prompt);

                const newDoc: ScannedDoc = {
                    id: `DOC-${Math.floor(Math.random() * 10000)}`,
                    name: selectedFile.name,
                    originalName: selectedFile.name,
                    user: currentUser?.email || 'Admin Institucional',
                    area: 'Contabilidad y Logística',
                    dateTime: new Date().toLocaleString('es-PE'),
                    fileUrl: base64,
                    apiResult: result
                };

                addScannedDoc(newDoc);
                setAnalysis(result);
                setIsLoading(false);
            };
        } catch (err) {
            console.error(err);
            setIsLoading(false);
            setAnalysis('Error al procesar el documento.');
        }
    };

    const downloadOriginalFile = (doc: ScannedDoc) => {
        const link = document.createElement('a');
        link.href = doc.fileUrl;
        link.download = doc.name;
        link.click();
    };

    const exportConceptsToExcel = (doc: ScannedDoc) => {
        const data = [
            { Atributo: 'Nombre', Valor: doc.name },
            { Atributo: 'Usuario', Valor: doc.user },
            { Atributo: 'Sede', Valor: sede },
            { Atributo: 'Fecha/Hora', Valor: doc.dateTime },
            { Atributo: 'Conceptos Extraídos', Valor: doc.apiResult || 'No analizado' }
        ];
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Conceptos");
        XLSX.writeFile(workbook, `Conceptos_${doc.id}.xlsx`);
    };

    return (
        <div className="p-6 lg:p-10 fade-in max-w-[1400px] mx-auto font-sans space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-black tracking-tight text-[#0d121b] dark:text-white mb-2">Escáner de Documentos IA</h1>
                    <p className="text-[#4c669a] dark:text-gray-300 font-medium">Validación automática de nombres y análisis inteligente San Ignacio.</p>
                </div>
                <div className="flex flex-col gap-2 bg-white dark:bg-gray-800 p-4 rounded-3xl border border-slate-100 dark:border-gray-700 shadow-sm min-w-[240px]">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Sede de Procesamiento</label>
                    <div className="grid grid-cols-2 gap-2">
                        {['Loyola', 'Recalde'].map(s => (
                            <button
                                key={s}
                                onClick={() => setSede(s)}
                                className={`py-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${sede === s ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Upload Section */}
                <div className="bg-white dark:bg-[#111827] rounded-3xl border border-[#e7ebf3] dark:border-gray-800 p-8 shadow-xl space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                            <span className="material-symbols-outlined text-3xl">upload_file</span>
                        </div>
                        <h3 className="text-xl font-bold dark:text-white">Carga Identificada</h3>
                    </div>

                    <div className="flex flex-col gap-6">
                        <label className={`flex flex-col items-center justify-center w-full h-80 border-4 border-dashed rounded-[40px] cursor-pointer transition-all ${error ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/10' : 'border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 hover:bg-slate-100 dark:hover:bg-gray-750'}`}>
                            {previewUrl ? (
                                <img src={previewUrl} alt="Preview" className="h-full object-contain p-6 scale-95" />
                            ) : selectedFile ? (
                                <div className="flex flex-col items-center justify-center text-slate-500">
                                    <span className="material-symbols-outlined text-6xl mb-4">picture_as_pdf</span>
                                    <p className="font-bold">{selectedFile.name}</p>
                                    <p className="text-xs opacity-60 mt-1">Documento PDF Cargado</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center text-center px-10">
                                    <span className="material-symbols-outlined text-6xl text-slate-300 mb-4 animate-bounce">cloud_upload</span>
                                    <p className="text-lg font-bold text-slate-700 dark:text-white mb-2">Arrastra tu documento aquí</p>
                                    <p className="text-sm text-slate-400 max-w-xs">Aceptamos PNG, JPG y PDF. El nombre debe iniciar con el tipo de documento.</p>
                                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                                        {validPrefixes.map(p => (
                                            <span key={p} className="px-3 py-1 bg-white dark:bg-gray-900 text-[10px] font-black uppercase text-slate-400 rounded-lg border border-slate-100 dark:border-gray-700">{p}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,application/pdf" />
                        </label>

                        {error && (
                            <div className="p-4 bg-rose-100 text-rose-700 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
                                <span className="material-symbols-outlined text-sm">error</span>
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleAnalyze}
                            disabled={!selectedFile || isLoading}
                            className="w-full bg-primary hover:scale-[1.02] disabled:opacity-50 text-white font-black py-5 px-8 rounded-[30px] shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 transition-all text-lg"
                        >
                            {isLoading ? (
                                <>
                                    <span className="material-symbols-outlined animate-spin">sync</span>
                                    PROCESANDO ARCHIVO...
                                </>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined">psychology</span>
                                    ESCANEADO INTELIGENTE
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* AI Result Section */}
                <div className="bg-white dark:bg-[#111827] rounded-3xl border border-[#e7ebf3] dark:border-gray-800 p-8 shadow-xl flex flex-col h-full">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500">
                                <span className="material-symbols-outlined text-3xl">terminal</span>
                            </div>
                            <h3 className="text-xl font-bold dark:text-white">Resultado del Procesamiento</h3>
                        </div>
                    </div>
                    <div className="flex-1 bg-slate-950 rounded-[35px] p-8 border border-white/5 overflow-y-auto min-h-[400px] shadow-inner font-mono">
                        {analysis ? (
                            <div className="text-emerald-400 text-sm leading-relaxed whitespace-pre-wrap">
                                {`> INICIANDO ANALISIS...\n> DOCUMENTO: ${selectedFile?.name}\n\n${analysis}`}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center">
                                <span className="material-symbols-outlined text-5xl mb-4 opacity-20">biotech</span>
                                <p className="text-sm font-medium tracking-widest uppercase mb-1">Esperando Datos</p>
                                <p className="text-xs opacity-60">Los conceptos extraídos aparecerán aquí tras el escaneo.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Scan History Table */}
            <div className="bg-white dark:bg-[#111827] rounded-[40px] border border-[#e7ebf3] dark:border-gray-800 shadow-2xl overflow-hidden">
                <div className="px-10 py-8 border-b border-slate-50 dark:border-gray-800 flex justify-between items-center bg-gradient-to-r from-slate-50/50 to-transparent dark:from-gray-900/20">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 dark:text-white">Historial de Documentos</h3>
                        <p className="text-sm text-slate-400 mt-1 font-medium">Registro de auditoría de documentos escaneados.</p>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-gray-800 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        Total: {scannedDocs.length} docs
                    </div>
                </div>
                <div className="overflow-x-auto p-4">
                    <table className="w-full text-left border-separate border-spacing-y-2">
                        <thead>
                            <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                <th className="px-8 py-4">Documento / Tipo</th>
                                <th className="px-6 py-4">Usuario Responsable</th>
                                <th className="px-6 py-4">Área / Sede</th>
                                <th className="px-6 py-4">Fecha y Hora</th>
                                <th className="px-8 py-4 text-center">Acciones de Descarga</th>
                            </tr>
                        </thead>
                        <tbody>
                            {scannedDocs.map((doc: any) => (
                                <tr key={doc.id} className="bg-slate-50/50 dark:bg-gray-800/30 hover:bg-white dark:hover:bg-gray-800 transition-all rounded-3xl group shadow-sm">
                                    <td className="px-8 py-5 rounded-l-[30px]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-700 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                <span className="material-symbols-outlined">draft</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 dark:text-white leading-none mb-1">{doc.name}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{doc.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-gray-700 flex items-center justify-center text-[10px] font-bold">A</div>
                                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{doc.user}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-medium text-slate-500 dark:text-slate-400">{doc.area}</td>
                                    <td className="px-6 py-5 text-sm font-mono text-slate-400">{doc.dateTime}</td>
                                    <td className="px-8 py-5 rounded-r-[30px]">
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                onClick={() => downloadOriginalFile(doc)}
                                                className="p-2.5 bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-700 rounded-xl text-slate-600 hover:text-primary hover:shadow-lg transition-all"
                                                title="Descargar Archivo Original"
                                            >
                                                <span className="material-symbols-outlined text-xl">download</span>
                                            </button>
                                            <button
                                                onClick={() => exportConceptsToExcel(doc)}
                                                className="flex items-center gap-2 pl-4 pr-5 py-2.5 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-primary/20"
                                            >
                                                <span className="material-symbols-outlined text-sm">analytics</span> CONCEPTOS
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {scannedDocs.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center text-slate-300">
                            <span className="material-symbols-outlined text-6xl mb-4 opacity-50">layers_clear</span>
                            <p className="text-sm font-bold uppercase tracking-widest">Sin registros recientes</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};