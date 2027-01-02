import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

/** `onChoose` replaces the plain switch on a page whose address names the language. */
export const LanguageToggle: React.FC<{ onChoose?: (language: 'de' | 'en') => void }> = ({ onChoose }) => {
    const { language, setLanguage } = useLanguage();
    const choose = onChoose ?? setLanguage;

    return (
        <div className="flex bg-gray-200 dark:bg-slate-800 rounded-lg p-1">
            <button
                data-language="de"
                onClick={() => choose('de')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${language === 'de'
                        ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
            >
                DE
            </button>
            <button
                data-language="en"
                onClick={() => choose('en')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${language === 'en'
                        ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
            >
                EN
            </button>
        </div>
    );
};
