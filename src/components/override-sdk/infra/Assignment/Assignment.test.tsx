import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('hmrc-gds-react-components', () => ({
  PageTemplate: {
    Main: ({ children }: { children: React.ReactNode }) => <main>{children}</main>
  },
  ErrorSummary: ({ errorDetails }: { errorDetails: Array<{ targetFieldId: string }> }) => (
    <div data-test-id='error-summary'>
      {errorDetails.map(error => (
        <a key={error.targetFieldId} href={`#${error.targetFieldId}`} data-target-field-id={error.targetFieldId}>
          {error.targetFieldId}
        </a>
      ))}
    </div>
  )
}));

jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({
  SdkComponentMap: {
    getLocalComponentMap: () => ({}),
    getPegaProvidedComponentMap: () => ({
      AssignmentCard: ({ children, onButtonPress }: any) => (
        <>
          <button type='button' onClick={() => onButtonPress('finishAssignment', 'primary')}>
            Continue
          </button>
          {children}
        </>
      )
    })
  }
}));

jest.mock('@pega/react-sdk-components/lib/bridge/Context/StoreContext', () =>
  require('react').createContext({ setAssignmentPConnect: jest.fn() })
);

jest.mock('../../../helpers/hooks/QuestionDisplayHooks', () => ({
  __esModule: true,
  default: () => ({ isOnlyField: false })
}));

jest.mock('../../../helpers/hooks/useServiceShuttered', () => ({
  __esModule: true,
  default: () => false
}));

jest.mock('../../../helpers/utils', () => ({
  appendServiceNavigation: jest.fn(url => `${url}${url.includes('?') ? '&' : '?'}useServiceNavigation`),
  getServiceShutteredStatus: jest.fn(),
  scrollToTop: jest.fn(),
  removeRedundantString: jest.fn(message => message),
  getCurrentLanguage: jest.fn(() => 'en'),
  fieldIdFormatter: jest.fn(fieldName => fieldName.replace(/^\./, '').replace(/\./g, '-'))
}));

jest.mock('../../../helpers/setPageTitleHelpers', () => jest.fn());
jest.mock('../../../helpers/hooks/HMRCExternalLinks', () => ({
  __esModule: true,
  default: () => ({
    hmrcURL: 'https://www.tax.service.gov.uk/',
    referrerURL: 'https://account.hmrc.gov.uk/pay-as-you-earn/high-income-child-benefit-charge/registration'
  })
}));
jest.mock('../../../BaseComponents/Button/Button', () => () => null);
jest.mock('../../../../components/AppComponents/ShutterServicePage', () => () => null);

jest.mock('../../../helpers/formatters/DateErrorFormatter', () => ({
  DateErrorFormatter: jest.fn(message => message),
  DateErrorTargetFields: jest.fn(() => '')
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key
  })
}));

describe('Assignment ErrorSummary field IDs', () => {
  afterEach(() => {
    document.body.classList.remove('govuk-template__body');
    document.body.removeAttribute('tabindex');
  });

  it('preserves the full nested RadioButtons property path', async () => {
    const finishAssignment = jest.fn().mockRejectedValue(new Error('validation failed'));

    (globalThis as any).PCore = {
      getLocaleUtils: () => ({
        getLocaleValue: (value: string) => value
      }),
      getContextTreeManager: () => ({
        getFieldsList: () =>
          new Map([
            [
              'partnership',
              {
                props: {
                  propertyName: '.Partner.IsPartnershipBeforeERY',
                  pageReference: 'caseInfo.content.RegistrationTemp',
                  componentName: 'RadioButtons',
                  label: 'Partnership',
                  index: '1'
                }
              }
            ]
          ])
      }),
      getMessageManager: () => ({
        getMessages: () => [{ message: 'Select an answer' }],
        clearMessages: jest.fn()
      }),
      getContainerUtils: () => ({
        getContainerAccessOrder: () => ['container']
      }),
      getPubSubUtils: () => ({
        subscribe: jest.fn(),
        unsubscribe: jest.fn(),
        publish: jest.fn()
      }),
      getStoreValue: jest.fn(() => 'Assignment'),
      getConstants: () => ({
        PUB_SUB_EVENTS: {
          CASE_EVENTS: {
            CREATE_STAGE_SAVED: 'CREATE_STAGE_SAVED'
          }
        }
      })
    };

    const Assignment = require('./Assignment').default;

    const getPConnect = () => ({
      getActionsApi: () => ({
        finishAssignment,
        navigateToStep: jest.fn(),
        cancelAssignment: jest.fn(),
        cancelCreateStageAssignment: jest.fn(),
        saveAssignment: jest.fn()
      }),
      getContainerName: () => 'Assignment',
      getContextName: () => 'case',
      getDataObject: () => ({
        caseInfo: {
          assignments: [],
          actionButtons: {}
        }
      }),
      getCaseInfo: () => ({
        getKey: () => 'case-id',
        getAssignmentID: () => 'assignment-id'
      }),
      getPageReference: () => 'caseInfo.content.RegistrationTemp'
    });

    document.body.classList.add('govuk-template__body');
    document.body.tabIndex = -1;

    render(
      <Assignment getPConnect={getPConnect} itemKey='item-key'>
        <div />
      </Assignment>
    );

    const feedbackLink = screen.getByRole('link', { name: 'PAGE_NOT_WORKING_PROPERLY OPENS_IN_NEW_TAB' });
    expect(feedbackLink).toHaveAttribute(
      'href',
      'https://www.tax.service.gov.uk/contact/report-technical-problem?newTab=true&service=SCAHICBC&referrerUrl=https://account.hmrc.gov.uk/pay-as-you-earn/high-income-child-benefit-charge/registration&useServiceNavigation'
    );
    expect(feedbackLink).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('button', { name: 'Continue' }).compareDocumentPosition(feedbackLink)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    await waitFor(() => {
      expect(screen.getByTestId('error-summary')).toBeInTheDocument();
    });

    const targetFieldId = 'caseInfo-content-RegistrationTemp-Partner-IsPartnershipBeforeERY';
    const errorSummaryLink = screen.getByRole('link', { name: targetFieldId });

    expect(errorSummaryLink).toHaveAttribute('data-target-field-id', targetFieldId);
    expect(screen.queryByRole('link', { name: 'caseInfo-content-RegistrationTemp-IsPartnershipBeforeERY' })).not.toBeInTheDocument();
  });
});
