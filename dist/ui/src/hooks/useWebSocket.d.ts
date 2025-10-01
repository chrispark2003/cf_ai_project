import { ConnectionStatus } from '../types';
export interface UseWebSocketReturn {
    isConnected: boolean;
    sendMessage: (message: string | object) => void;
    lastMessage: string | null;
    connectionStatus: ConnectionStatus;
    reconnect: () => void;
}
export declare const useWebSocket: (url: string) => UseWebSocketReturn;
//# sourceMappingURL=useWebSocket.d.ts.map