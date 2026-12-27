/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';

import type { Language } from '../uiTypes';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    /** A page whose address names its language shows it without keeping it as the visitor's choice. */
    showLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/** What a visitor sees before choosing a language: German in a German browser, English in every other one. */
export const languageOfBrowser = (browser = globalThis.navigator?.language ?? 'de'): Language => (
    /^de(-|$)/iu.test(browser) ? 'de' : 'en'
);

export const LanguageProvider: React.FC<{ children: React.ReactNode; defaultLanguage?: Language }> = ({ children, defaultLanguage }) => {
    const [language, updateLanguage] = useState<Language>(() => {
        const saved = localStorage.getItem('skillpilot_lang');
        return (saved === 'en' || saved === 'de') ? saved : defaultLanguage ?? languageOfBrowser();
    });

    // Only a choice is stored (setLanguage). Until then the page keeps following the browser.
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const setLanguage = (choice: Language) => {
        localStorage.setItem('skillpilot_lang', choice);
        updateLanguage(choice);
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, showLanguage: updateLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};


