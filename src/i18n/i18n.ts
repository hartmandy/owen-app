// Import locale files
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import zh from './locales/zh.json';

// Translations object
const translations = {
  en,
  es,
  fr,
  it,
  zh
};

// Simple I18n implementation that doesn't rely on native modules
class SimpleI18n {
  private _locale: string = 'en';
  public fallbacks = true;
  public defaultLocale = 'en';
  public translations = translations;

  get locale(): string {
    return this._locale;
  }

  set locale(newLocale: string) {
    if (['en', 'es', 'fr', 'it', 'zh'].includes(newLocale)) {
      this._locale = newLocale;
      languageChangeEmitter.emit();
    }
  }

  t(key: string, options?: any): string {
    const keys = key.split('.');
    let value: any = this.translations[this._locale as keyof typeof translations];
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        // Fallback to default locale
        if (this.fallbacks && this._locale !== this.defaultLocale) {
          value = this.translations[this.defaultLocale as keyof typeof translations];
          for (const fallbackKey of keys) {
            if (value && typeof value === 'object' && fallbackKey in value) {
              value = value[fallbackKey];
            } else {
              value = `[missing '${this._locale}.${key}' translation]`;
              break;
            }
          }
        } else {
          value = `[missing '${this._locale}.${key}' translation]`;
        }
        break;
      }
    }

    // Handle interpolation if needed
    if (typeof value === 'string' && options) {
      return value.replace(/\{\{(\w+)\}\}/g, (match, variable) => {
        // Handle all cases including 0, false, null
        if (variable in options) {
          return String(options[variable]);
        }
        return match;
      });
    }

    return typeof value === 'string' ? value : `[missing '${this._locale}.${key}' translation]`;
  }
}

// Create a simple event emitter for language change notifications
class LanguageChangeEmitter {
  private listeners: (() => void)[] = [];

  addListener(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  emit() {
    this.listeners.forEach(listener => listener());
  }

  emitChange() {
    this.emit();
  }
}

export const languageChangeEmitter = new LanguageChangeEmitter();

// Create and export the I18n instance
const I18n = new SimpleI18n();

export default I18n;