import React, { act } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../../../tests/setupTests';
import MCIPage from './index';


jest.mock('../../helpers/setPageTitleHelpers', () => jest.fn());

describe('MCIPage', () => {
  afterEach(async () => {
    cleanup();
    await act(async () => {
      await i18n.changeLanguage('en');
    });
  });

  it('renders the English MCI guidance and helpline link', async () => {
    await act(async () => {
      await i18n.changeLanguage('en');
    });
    render(
      <I18nextProvider i18n={i18n}>
        <MCIPage />
      </I18nextProvider>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'We cannot show this information right now' })).toBeInTheDocument();
    expect(screen.getByText('We need to check some details with you before you can use HMRC services again.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'What you need to do' })).toBeInTheDocument();
    expect(screen.getByText('and say "MCI" when asked why you are calling. The helpline will explain what to do next.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact the Income Tax Helpline (opens in new tab)' })).toHaveAttribute(
      'href',
      'https://www.gov.uk/find-hmrc-contacts/income-tax-enquiries'
    );
  });

  it('renders Welsh MCI guidance when the customer has selected Welsh', async () => {
    await act(async () => {
      await i18n.changeLanguage('cy');
    });
    render(
      <I18nextProvider i18n={i18n}>
        <MCIPage />
      </I18nextProvider>
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Ni allwn ddangos yr wybodaeth hon ar hyn o bryd' })).toBeInTheDocument();
    expect(screen.getByText('Mae angen i ni wirio rhai manylion â chi, cyn y gallwch ddefnyddio gwasanaethau CThEF eto.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Yr hyn y mae angen i chi ei wneud' })).toBeInTheDocument();
    expect(
      screen.getByText('a dywedwch ‘MCI’ pan ofynnir i chi pam yr ydych yn ffonio. Bydd y llinell gymorth yn esbonio beth i’w wneud nesaf.')
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cysylltwch â Gwasanaeth Cwsmeriaid Cymraeg CThEF (yn agor tab newydd)' })).toHaveAttribute(
      'href',
      'https://www.gov.uk/find-hmrc-contacts/income-tax-enquiries'
    );
  });
});
