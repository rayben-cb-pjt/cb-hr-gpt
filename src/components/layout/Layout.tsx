import React from 'react';
import { Header } from './Header';
import { Sidebar, SidebarPageKey } from './Sidebar';

export { Header, Sidebar, type SidebarPageKey };

interface LayoutProps {
    isSidebarOpen: boolean;
    onToggleSidebar: () => void;
    activePage: SidebarPageKey;
    onNavigate: (page: SidebarPageKey) => void;
    onErrorLogClick: () => void;
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
    isSidebarOpen,
    onToggleSidebar,
    activePage,
    onNavigate,
    onErrorLogClick,
    children,
}) => {
    const [showHeader, setShowHeader] = React.useState(true);
    const lastScrollY = React.useRef(0);
    const scrollThreshold = 50; // Minimum scroll needed to trigger hide

    const handleScroll = (e: React.UIEvent<HTMLElement>) => {
        const currentScrollY = e.currentTarget.scrollTop;

        // Always show if near top
        if (currentScrollY < 10) {
            setShowHeader(true);
            lastScrollY.current = currentScrollY;
            return;
        }

        const delta = currentScrollY - lastScrollY.current;

        // Ignore small scroll movements (hysteresis) to prevent jitter
        if (Math.abs(delta) < 20) {
            return;
        }

        // Determine direction and toggle
        if (delta > 0 && currentScrollY > scrollThreshold) {
            // Scrolling down -> Hide
            setShowHeader(false);
        } else if (delta < 0) {
            // Scrolling up -> Show
            setShowHeader(true);
        }

        lastScrollY.current = currentScrollY;
    };

    return (
        <div className="flex h-screen mesh-gradient overflow-hidden">
            <Sidebar isOpen={isSidebarOpen} activePage={activePage} onNavigate={onNavigate} />
            <div className="flex-1 flex flex-col overflow-hidden relative">
                <Header onMenuClick={onToggleSidebar} onErrorLogClick={onErrorLogClick} isVisible={showHeader} />
                <main
                    className="flex-1 overflow-y-auto pt-24 pb-8 px-4 lg:px-8 custom-scrollbar relative z-10"
                    onScroll={handleScroll}
                >
                    {children}
                </main>
            </div>
        </div>
    );
};
