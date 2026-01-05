import { createContext, useContext, useEffect } from 'react';

type Theme = 'light';

interface ThemeContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme: Theme = 'light';

    useEffect(() => {
        const root = window.document.documentElement;
        // Ensure dark mode is removed and light mode is applied.
        root.classList.remove('dark');
        root.classList.add('light');
    }, []);

    // Provide dummy functions to avoid breaking components that might use them.
    // These will be cleaned up as we remove the UI elements that call them.
    const toggleTheme = () => {
        console.log('Theme is permanently set to light and cannot be changed.');
    };
    const setTheme = (newTheme: Theme) => {
        console.log('Theme is permanently set to light and cannot be changed.');
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
