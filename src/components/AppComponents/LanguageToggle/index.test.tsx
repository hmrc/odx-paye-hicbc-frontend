import React, { act } from 'react';
import { cleanup, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { I18nextProvider, useTranslation } from 'react-i18next';
import LanguageToggle from '.';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('hmrc-gds-react-components', () => ({
  LanguageNavigation: {
    Root: ({ children, ...props }) => <div {...props}>{children}</div>,
    List: ({ children }) => <ul>{children}</ul>,
    ListItem: ({ children }) => <li>{children}</li>,
    Item: ({ children, onClick, lang }) => (
      <a href='#' onClick={onClick} lang={lang}>
        {lang === 'en' ? 'English' : 'Cymraeg'}
      </a>
    )
  }
}));

const languageToggleCallback = jest.fn();

describe('should render', () => {
  let t;
  afterEach(cleanup);

  beforeEach(async () => {
    sessionStorage.clear();
    document.documentElement.lang = 'en';
    t = renderHook(() => useTranslation());
  });

  it('should render the content with appropriate text.', async () => {
    await act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <LanguageToggle />
        </I18nextProvider>
      );
    });

    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('Cymraeg')).toBeInTheDocument();
    expect(screen.getByLabelText('Language switcher')).toBeInTheDocument();
  });

  it('should update session storage and page language on click.', async () => {
    await act(async () => {
      t.result.current.i18n.changeLanguage('en');
    });

    await act(async () => {
      render(
        <I18nextProvider i18n={t.result.current.i18n}>
          <LanguageToggle />
        </I18nextProvider>
      );
    });

    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('Cymraeg')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cymraeg'));

    await waitFor(() => {
      expect(sessionStorage.getItem('rsdk_locale')).toBe('cy_GB');
      expect(document.documentElement.lang).toBe('cy');
    });
  });

  it('should change language from Welsh to English on click', async () => {
    await act(async () => {
      await t.result.current.i18n.changeLanguage('cy');
    });

    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <LanguageToggle />
      </I18nextProvider>
    );

    fireEvent.click(screen.getByText('English'));

    expect(document.documentElement.lang).toBe('en');
  });

  it('should change language from English to Welsh on click', async () => {
    await act(async () => {
      await t.result.current.i18n.changeLanguage('en');
    });

    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <LanguageToggle />
      </I18nextProvider>
    );

    fireEvent.click(screen.getByText('Cymraeg'));

    expect(document.documentElement.lang).toBe('cy');
  });
});
