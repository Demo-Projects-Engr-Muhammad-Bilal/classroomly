'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const SIDEBAR_KEY = 'classroomly-sidebar';
const SidebarContext = createContext(null);

export function SidebarProvider({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem(SIDEBAR_KEY) === 'collapsed');
  }, []);

  const toggleSidebar = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'expanded');
      document.documentElement.dataset.sidebar = next ? 'collapsed' : 'expanded';
      return next;
    });
  }, []);

  const value = useMemo(() => ({ collapsed, toggleSidebar }), [collapsed, toggleSidebar]);
  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used inside SidebarProvider.');
  return context;
}
