import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import english from '../../../../assets/i18n/en.json';
import welsh from '../../../../assets/i18n/cy.json';
import DeceasedAccessDenied from '.';

jest.mock('hmrc-gds-react-components', () => ({
  Heading: ({ children, ...props }) => <h1 {...props}>{children}</h1>,
  Link: ({ children, opensInNewTab, ...props }) => (
    <a {...props} target={opensInNewTab ? '_blank' : undefined} rel={opensInNewTab ? 'noreferrer noopener' : undefined}>
      {children}
    </a>
  ),
  PageTemplate: { Main: ({ children, ...props }) => <main {...props}>{children}</main> }
}));

jest.mock('../../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({ hmrcURL: 'https://www.tax.service.gov.uk/', referrerURL: 'https://example.test/registration' })
}));

jest.mock('../../helpers/setPageTitleHelpers', () => jest.fn());

it('shows the denial and contact options in English and Welsh without a Back link', async () => {
  const i18n = createInstance();
  await i18n.init({ lng: 'en', resources: { en: { translation: english }, cy: { translation: welsh } } });

  render(
    <I18nextProvider i18n={i18n}>
      <DeceasedAccessDenied />
    </I18nextProvider>
  );

  expect(screen.getByRole('heading', { level: 1, name: english.DECEASED_ACCESS_DENIED_TITLE })).toHaveClass('govuk-heading-l');
  expect(screen.getByText(english.DECEASED_ACCESS_DENIED_EXPLANATION)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: english.BACK })).not.toBeInTheDocument();
  const englishHelpline = screen.getByRole('link', { name: /Contact the Income Tax helpline/ });
  expect(englishHelpline).toHaveAttribute(
    'href',
    'https://www.gov.uk/find-hmrc-contacts/income-tax-enquiries'
  );
  expect(englishHelpline).toHaveAttribute('target', '_blank');
  expect(englishHelpline).toHaveAttribute('rel', 'noreferrer noopener');

  await act(async () => {
    await i18n.changeLanguage('cy');
  });

  expect(screen.getByRole('heading', { level: 1, name: welsh.DECEASED_ACCESS_DENIED_TITLE })).toHaveClass('govuk-heading-l');
  expect(screen.getByText(welsh.DECEASED_ACCESS_DENIED_EXPLANATION)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: welsh.BACK })).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Gwasanaeth Cwsmeriaid Cymraeg CThEF/ })).toHaveAttribute(
    'href',
    'https://www.gov.uk/find-hmrc-contacts/treth-incwm-hunanasesiad-a-mwy'
  );
  expect(screen.getByRole('link', { name: `${welsh.PAGE_NOT_WORKING_PROPERLY} ${welsh.OPENS_IN_NEW_TAB}` })).toHaveAttribute('target', '_blank');
});
