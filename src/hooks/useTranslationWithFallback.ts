import { useEffect, useState } from 'react';
import I18n, { languageChangeEmitter } from '@/src/i18n/i18n';

// Fallback translations for critical UI elements
const fallbackTranslations: Record<string, string> = {
  'reminders.title': 'Reminders',
  'pets.title': 'Pets',
  'profile.title': 'Profile',
  'auth.signIn': 'Sign In',
  'auth.signUp': 'Sign Up',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.loading': 'Loading...',
  'birthday.today': 'Today!',
  'birthday.tomorrow': 'Tomorrow',
};

export function useTranslationWithFallback() {
  const [, forceUpdate] = useState({});

  useEffect(() => {
    const unsubscribe = languageChangeEmitter.addListener(() => {
      forceUpdate({});
    });

    return unsubscribe;
  }, []);

  const safeT = (key: string, options?: any) => {
    const translation = I18n.t(key, options);
    
    // If translation returns the key itself (not translated), use fallback
    if (translation === key && fallbackTranslations[key]) {
      console.warn(`Translation missing for key: ${key}, using fallback`);
      return fallbackTranslations[key];
    }
    
    return translation;
  };
  
  return { t: safeT, i18n: I18n };
}