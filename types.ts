export interface NavLink {
    to: string;
    icon: string;
    label: string;
}

export interface StatCardProps {
    label: string;
    val: string;
    icon: string;
    status?: string;
    color?: string;
    statusIcon?: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    timestamp: Date;
}

export interface AnalysisResult {
    text: string;
    relatedTags?: string[];
}