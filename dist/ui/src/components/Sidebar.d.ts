import React from 'react';
import { LucideIcon } from 'lucide-react';
import { ConnectionStatus } from '../types';
type ActiveView = 'dashboard' | 'chat' | 'threats' | 'status';
interface NavItem {
    id: ActiveView;
    label: string;
    icon: LucideIcon;
}
interface SidebarProps {
    activeView: ActiveView;
    setActiveView: (view: ActiveView) => void;
    navItems: NavItem[];
    connectionStatus: ConnectionStatus;
}
declare const Sidebar: React.FC<SidebarProps>;
export default Sidebar;
//# sourceMappingURL=Sidebar.d.ts.map