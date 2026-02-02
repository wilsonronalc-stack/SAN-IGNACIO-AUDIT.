import { useState, useEffect } from 'react';

// Mock shared data for the prototype
export const initialIncomes = [
    { id: 'INC-001', sede: 'Loyola', month: 'Enero', category: 'Pensiones', amount: 762000, date: '2024-01-15' },
    { id: 'INC-002', sede: 'Recalde', month: 'Enero', category: 'Matrículas', amount: 485000, date: '2024-01-10' },
];

export const initialExpenses = [
    { id: 'EXP-001', area: 'Contabilidad', amount: 245000, sede: 'Loyola' },
    { id: 'EXP-002', area: 'RRHH', amount: 180000, sede: 'Loyola' },
    { id: 'EXP-003', area: 'Logística', amount: 210000, sede: 'Recalde' },
    { id: 'EXP-004', area: 'Dirección', amount: 120000, sede: 'Recalde' },
    { id: 'EXP-005', area: 'Secretaría', amount: 95000, sede: 'Loyola' },
];

export const initialRequests = [
    { id: 'REQ-001', type: 'accounting', category: 'SERVICIOS BASICOS', concept: 'Luz Loyola', sede: 'Loyola', amount: 1200.50, status: 'Pendiente', date: '2024-02-01', description: 'Pago luz mes enero' },
    { id: 'REQ-002', type: 'logistics', category: 'Infraestructura', concept: 'Reparación de Techo', sede: 'Loyola', amount: 1200, status: 'Aprobado', date: '2024-11-20', description: 'Reparación por filtraciones' },
];

export const initialAuditLogs = [
    { id: 'LOG-001', action: 'Login', user: 'Promotor', details: 'Inicio de sesión exitoso', timestamp: new Date().toISOString() },
    { id: 'LOG-002', action: 'Create Request', user: 'Contabilidad', details: 'Nueva solicitud REQ-001', timestamp: new Date().toISOString() },
];

export const initialStaff = [
    { id: 1, name: "Juan Pérez", role: "Docente", salary: 3200.00, status: "Activo", sede: "Loyola" },
    { id: 2, name: "María Rodriguez", role: "Auxiliar", salary: 1800.00, status: "Activo", sede: "Recalde" },
    { id: 3, name: "Carlos Mamani", role: "Seguridad", salary: 1500.00, status: "Baja", sede: "Loyola" },
];

export const initialProcedures = [
    { id: 'SEC-001', student: 'Alejandro Vargas', type: 'Certificado de Estudios', date: '2024-03-20', status: 'Listo' },
    { id: 'SEC-002', student: 'Camila Torres', type: 'Constancia de Matrícula', date: '2024-03-21', status: 'En trámite' },
];

export const initialScannedDocs = [
    { id: 'DOC-001', name: 'factura_luz_enero.png', originalName: 'factura_luz_enero.png', user: 'Admin', area: 'Contabilidad', dateTime: '2024-03-20 10:30', fileUrl: '' },
];

export const initialStrategicRequirements = [
    { id: 'DIR-001', activity: 'Aniversario del Colegio', date: '2023-11-15', amount: 15000, concept: 'Evento central y cena', status: 'Aprobado', spentAmount: 14850 },
];

export const useFinancialData = () => {
    const [incomes, setIncomes] = useState(() => {
        const saved = localStorage.getItem('si_incomes');
        return saved ? JSON.parse(saved) : initialIncomes;
    });

    const [expenses, setExpenses] = useState(() => {
        const saved = localStorage.getItem('si_expenses');
        return saved ? JSON.parse(saved) : initialExpenses;
    });

    const [requests, setRequests] = useState(() => {
        const saved = localStorage.getItem('si_requests');
        return saved ? JSON.parse(saved) : initialRequests;
    });

    const [auditLogs, setAuditLogs] = useState(() => {
        const saved = localStorage.getItem('si_audit_logs');
        return saved ? JSON.parse(saved) : initialAuditLogs;
    });

    const [staff, setStaff] = useState(() => {
        const saved = localStorage.getItem('si_staff');
        return saved ? JSON.parse(saved) : initialStaff;
    });

    const [procedures, setProcedures] = useState(() => {
        const saved = localStorage.getItem('si_procedures');
        return saved ? JSON.parse(saved) : initialProcedures;
    });

    const [scannedDocs, setScannedDocs] = useState(() => {
        const saved = localStorage.getItem('si_scanned_docs');
        return saved ? JSON.parse(saved) : initialScannedDocs;
    });

    const [strategicRequirements, setStrategicRequirements] = useState(() => {
        const saved = localStorage.getItem('si_strategic_reqs');
        return saved ? JSON.parse(saved) : initialStrategicRequirements;
    });

    const [currentUser, setCurrentUser] = useState(() => {
        const saved = localStorage.getItem('si_current_user');
        return saved ? JSON.parse(saved) : null;
    });

    useEffect(() => {
        localStorage.setItem('si_incomes', JSON.stringify(incomes));
    }, [incomes]);

    useEffect(() => {
        localStorage.setItem('si_expenses', JSON.stringify(expenses));
    }, [expenses]);

    useEffect(() => {
        localStorage.setItem('si_requests', JSON.stringify(requests));
    }, [requests]);

    useEffect(() => {
        localStorage.setItem('si_audit_logs', JSON.stringify(auditLogs));
    }, [auditLogs]);

    useEffect(() => {
        localStorage.setItem('si_staff', JSON.stringify(staff));
    }, [staff]);

    useEffect(() => {
        localStorage.setItem('si_procedures', JSON.stringify(procedures));
    }, [procedures]);

    useEffect(() => {
        localStorage.setItem('si_scanned_docs', JSON.stringify(scannedDocs));
    }, [scannedDocs]);

    useEffect(() => {
        localStorage.setItem('si_strategic_reqs', JSON.stringify(strategicRequirements));
    }, [strategicRequirements]);

    useEffect(() => {
        localStorage.setItem('si_current_user', JSON.stringify(currentUser));
    }, [currentUser]);

    const addIncome = (income: any) => {
        setIncomes([income, ...incomes]);
        addAuditLog('Registro de Ingreso', `Nuevo ingreso ${income.id} - S/ ${income.amount}`);
    };

    const addRequest = (request: any) => {
        setRequests([request, ...requests]);
        addAuditLog('Nueva Solicitud', `Solicitud ${request.id} creada en área ${request.type}`);
    };

    const updateRequestStatus = (id: string, status: string) => {
        setRequests(requests.map((req: any) => req.id === id ? { ...req, status } : req));
        addAuditLog('Actualización de Estado', `Solicitud ${id} cambió a ${status}`);
    };

    const addAuditLog = (action: string, details: string, userOverride?: string) => {
        const newLog = {
            id: `LOG-${Math.floor(Math.random() * 10000)}`,
            action,
            user: userOverride || (currentUser ? currentUser.email : 'Usuario Actual'),
            details,
            timestamp: new Date().toISOString()
        };
        setAuditLogs([newLog, ...auditLogs]);
    };

    const addStaff = (person: any) => {
        setStaff([...staff, person]);
        addAuditLog('Gestión de Personal', `Registro de personal: ${person.name}`);
    };

    const updateStaff = (id: number, updatedPerson: any) => {
        setStaff(staff.map((s: any) => s.id === id ? updatedPerson : s));
        addAuditLog('Actualización de Personal', `Se actualizó la información de ${updatedPerson.name}`);
    };

    const addProcedure = (proc: any) => {
        setProcedures([proc, ...procedures]);
        addAuditLog('Trámite Documentario', `Nuevo trámite ${proc.id} para ${proc.student}`);
    };

    const updateProcedureStatus = (id: string, status: string) => {
        setProcedures(procedures.map((p: any) => p.id === id ? { ...p, status } : p));
        addAuditLog('Actualización de Trámite', `Trámite ${id} cambiado a ${status}`);
    };

    const addScannedDoc = (doc: any) => {
        setScannedDocs([doc, ...scannedDocs]);
        addAuditLog('Escaneo IA', `Documento escaneado: ${doc.name}`);
    };

    const addStrategicRequirement = (req: any) => {
        setStrategicRequirements([req, ...strategicRequirements]);
        addAuditLog('Direccion Estratégica', `Nuevo requerimiento: ${req.activity}`);
    };

    const updateStrategicRequirement = (id: string, updated: any) => {
        setStrategicRequirements(strategicRequirements.map((r: any) => r.id === id ? updated : r));
    };

    const totalIncome = incomes.reduce((sum: number, inc: any) => sum + inc.amount, 0);
    const totalExpenses = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
    const balance = totalIncome - totalExpenses;

    const incomeBySede = (sede: string) =>
        incomes.filter((inc: any) => inc.sede === sede).reduce((sum: number, inc: any) => sum + inc.amount, 0);

    const expensesBySede = (sede: string) =>
        expenses.filter((exp: any) => exp.sede === sede).reduce((sum: number, exp: any) => sum + exp.amount, 0);

    const getAreaStats = (areaName: string) => {
        const areaMapping: { [key: string]: string } = {
            'Contabilidad': 'accounting',
            'Recursos Humanos': 'hr',
            'Logística': 'logistics',
            'Dirección': 'strategic',
            'Mantenimiento': 'maintenance'
        };

        const type = areaMapping[areaName];
        const areaRequests = requests.filter((r: any) => areaName === 'General' || r.type === type);

        const exp = areaRequests.reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
        const inc = areaName === 'General' ? totalIncome : 0;

        const loyolaExp = areaRequests.filter((r: any) => r.sede === 'Loyola').reduce((sum: number, r: any) => sum + (r.amount || 0), 0);
        const recaldeExp = areaRequests.filter((r: any) => r.sede === 'Recalde').reduce((sum: number, r: any) => sum + (r.amount || 0), 0);

        const loyolaInc = areaName === 'General' ? incomeBySede('Loyola') : 0;
        const recaldeInc = areaName === 'General' ? incomeBySede('Recalde') : 0;

        return {
            income: inc,
            expenses: exp,
            balance: inc - exp,
            loyola: { income: loyolaInc, expenses: loyolaExp },
            recalde: { income: recaldeInc, expenses: recaldeExp }
        };
    };

    return {
        incomes,
        expenses,
        requests,
        auditLogs,
        staff,
        procedures,
        scannedDocs,
        strategicRequirements,
        addIncome,
        addRequest,
        updateRequestStatus,
        addAuditLog,
        addStaff,
        updateStaff,
        addProcedure,
        updateProcedureStatus,
        addScannedDoc,
        addStrategicRequirement,
        updateStrategicRequirement,
        getAreaStats,
        currentUser,
        setCurrentUser,
        totalIncome,
        totalExpenses,
        balance,
        incomeBySede,
        expensesBySede
    };
};
