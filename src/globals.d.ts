// Constellation injects PCore as a browser global at runtime.
declare const PCore: any;

declare module 'hmrc-gds-react-components/styles.css';
declare module '*.scss';

interface Window {
  PCore: any;
}
