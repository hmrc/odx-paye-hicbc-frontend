import React from 'react';
import { PageTemplate } from 'hmrc-gds-react-components';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { useTranslation } from 'react-i18next';
import { appendServiceNavigation } from '../../helpers/utils';

export default function MainWrapper({ children, showPageNotWorkingLink = true, title = '' }) {
  const { t } = useTranslation();
  const { hmrcURL, referrerURL } = useHMRCExternalLinks();
  const requestURI = `contact/report-technical-problem?newTab=true&service=SCAHICBC&referrerUrl=${referrerURL}`;

  return (
    <PageTemplate.Main id='main-content' role='main'>
      <div className='govuk-grid-row'>
        <div className='govuk-grid-column-two-thirds'>
          {children}
          {showPageNotWorkingLink && (
            <p className='govuk-body'>
              <a
                className='govuk-link'
                rel='noreferrer noopener'
                target='_blank'
                href={`${hmrcURL}${appendServiceNavigation(requestURI)}`}
                data-tracking-type='Outbound'
                data-tracking-target={`Page not working properly <${title ?? ''}> </${requestURI}>`}
              >
                {t('PAGE_NOT_WORKING_PROPERLY')} {t('OPENS_IN_NEW_TAB')}
              </a>
            </p>
          )}
        </div>
      </div>
    </PageTemplate.Main>
  );
}
