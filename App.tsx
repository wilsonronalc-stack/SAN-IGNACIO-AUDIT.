import React from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { ChatBot } from './components/ChatBot';
import { Landing, Login, LoginBlue } from './pages/Auth';
import { Dashboard, DashboardVariant } from './pages/Dashboard';
import { AIScanner } from './pages/AIScanner';
import { AccountingRequest, Logistics, HR, Maintenance, Secretary, IncomeRegistration } from './pages/Operations';
import { Approvals, Reports, Director, Audit, Notifications } from './pages/Management';

const Layout: React.FC<{ children: React.ReactNode, noSidebar?: boolean }> = ({ children, noSidebar }) => {
    return (
        <div className="relative flex h-screen w-full flex-row bg-background-light dark:bg-background-dark text-[#111418] dark:text-white font-display overflow-hidden">
            {!noSidebar && <Sidebar />}
            <div className="flex-1 flex flex-col h-full overflow-x-hidden overflow-y-auto relative">
                {children}
                {!noSidebar && <ChatBot />}
            </div>
        </div>
    );
};

const LayoutWrapper = () => {
    const location = useLocation();
    const noSidebarPaths = ['/', '/login', '/login-blue', '/dashboard-maroon'];
    const isNoSidebar = noSidebarPaths.includes(location.pathname);

    return (
        <Layout noSidebar={isNoSidebar}>
            <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/login-blue" element={<LoginBlue />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard-maroon" element={<DashboardVariant />} />
                <Route path="/approvals" element={<Approvals />} />
                <Route path="/accounting" element={<AccountingRequest />} />
                <Route path="/logistics" element={<Logistics />} />
                <Route path="/hr" element={<HR />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/director" element={<Director />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/secretary" element={<Secretary />} />
                <Route path="/income" element={<IncomeRegistration />} />
                <Route path="/audit" element={<Audit />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/ai-scanner" element={<AIScanner />} />
            </Routes>
        </Layout>
    );
}

const App: React.FC = () => {
    return (
        <HashRouter>
            <LayoutWrapper />
        </HashRouter>
    );
};

export default App;