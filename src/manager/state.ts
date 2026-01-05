import { WebSocketServer } from 'ws';

export interface UserUsage {
    messages: number;
    bytes: number;
    errors: number;
}

export interface SystemState {
    activeSource: 'primary' | 'backup';
    totalTicksBroadcasted: number; // Global legacy counter
    userMetrics: Map<string, UserUsage>; // Per-user tracking
    wss: WebSocketServer | null;
    primaryConnected: boolean;
    backupConnected: boolean;
}

export const state: SystemState = {
    activeSource: 'primary',
    totalTicksBroadcasted: 0,
    userMetrics: new Map(),
    wss: null,
    primaryConnected: false,
    backupConnected: false,
};

export function getSystemInfo() {
    return {
        manager: {
            active: state.activeSource,
            primaryConnected: state.primaryConnected,
            backupConnected: state.backupConnected,
        },
        clients: state.wss ? state.wss.clients.size : 0,
        totalTicks: state.totalTicksBroadcasted
    };
}

export function incrementUserMetric(userId: string, type: keyof UserUsage, amount: number = 1) {
    if (!state.userMetrics.has(userId)) {
        state.userMetrics.set(userId, { messages: 0, bytes: 0, errors: 0 });
    }
    const metrics = state.userMetrics.get(userId)!;
    metrics[type] += amount;
}
