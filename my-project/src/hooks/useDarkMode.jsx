import { useEffect, useState, useCallback } from 'react';

const useDarkMode = () => {
  // Initialize state with system preference fallback
  const [isDark, setIsDark] = useState(() => {
    // Check if we're in a browser environment
    if (typeof window === 'undefined') return false;
    
    try {
      // First check localStorage
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      
      // Fall back to system preference
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch (error) {
      console.warn('Error accessing localStorage:', error);
      // Fallback to system preference if localStorage fails
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    }
  });

  // System theme preference
  const [systemTheme, setSystemTheme] = useState(() => {
    if (typeof window === 'undefined') return 'light';
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Toggle function
  const toggleTheme = useCallback(() => {
    setIsDark(prev => !prev);
  }, []);

  // Set specific theme
  const setTheme = useCallback((theme) => {
    setIsDark(theme === 'dark');
  }, []);

  // Reset to system theme
  const resetToSystem = useCallback(() => {
    setIsDark(systemTheme === 'dark');
    try {
      localStorage.removeItem('theme');
    } catch (error) {
      console.warn('Error removing theme from localStorage:', error);
    }
  }, [systemTheme]);

  // Listen for system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
    // Legacy browsers
    else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  // Apply theme changes
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    
    if (isDark) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      body.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      body.style.colorScheme = 'light';
    }

    // Save to localStorage with error handling
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (error) {
      console.warn('Error saving theme to localStorage:', error);
    }

    // Dispatch custom event for other components to listen
    const themeChangeEvent = new CustomEvent('themeChange', {
      detail: { theme: isDark ? 'dark' : 'light' }
    });
    window.dispatchEvent(themeChangeEvent);
  }, [isDark]);

  // Prevent flash of incorrect theme
  useEffect(() => {
    // Add transition class after initial render
    const timer = setTimeout(() => {
      document.documentElement.classList.add('theme-transition');
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return {
    isDark,
    theme: isDark ? 'dark' : 'light',
    systemTheme,
    toggleTheme,
    setTheme,
    resetToSystem,
    isSystemTheme: !localStorage.getItem('theme')
  };
};

export default useDarkMode;

