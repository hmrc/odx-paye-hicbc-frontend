import '@testing-library/jest-dom';
import { configure } from '@testing-library/react';
import 'jest-fetch-mock';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEN from '../assets/i18n/en.json';
import translationCY from '../assets/i18n/cy.json';
import { TextEncoder, TextDecoder } from 'util';

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder as typeof global.TextDecoder;
global.ResizeObserver = class implements ResizeObserver {
  constructor(private callback: ResizeObserverCallback) {}

  observe = (target: Element) => {
    Object.defineProperties(target, {
      clientWidth: { configurable: true, value: 100 },
      scrollWidth: { configurable: true, value: 300 }
    });
    this.callback([], this);
  };

  unobserve = jest.fn();
  disconnect = jest.fn();
};

i18n.use(initReactI18next).init({
  lng: 'en',
  resources: {
    en: {
      translation: translationEN
    },
    cy: {
      translation: translationCY
    }
  },
  fallbackLng: 'en',
  debug: false
});

export default i18n;

configure({ testIdAttribute: 'data-test-id' });
