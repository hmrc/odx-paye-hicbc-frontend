import React from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import ApiServiceNotAvailable from './ApiErrorServiceNotAvailable';
import SummaryPage from './SummaryPage';

jest.mock('../helpers/setPageTitleHelpers', () => jest.fn());
jest.mock('../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({ hmrcURL: 'https://www.tax.service.gov.uk/' })
}));

describe('page landmarks', () => {
  afterEach(cleanup);

  it('renders one main landmark on the service unavailable page', () => {
    render(<ApiServiceNotAvailable />);

    expect(screen.getByRole('main').querySelectorAll('.govuk-grid-column-two-thirds')).toHaveLength(1);
    expect(screen.getByRole('main').querySelector(':scope > .govuk-grid-row > .govuk-grid-column-two-thirds')).toContainElement(
      screen.getByRole('heading', { level: 1 })
    );
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  it('renders one main landmark on the summary page', () => {
    render(<SummaryPage summaryTitle='Summary' summaryContent='<p>Details</p>' />);

    expect(screen.getByRole('main').querySelectorAll('.govuk-grid-column-two-thirds')).toHaveLength(1);
    expect(screen.getByRole('main').querySelector(':scope > .govuk-grid-row > .govuk-grid-column-two-thirds')).toContainElement(
      screen.getByRole('heading', { level: 1 })
    );
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });
});
