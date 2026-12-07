import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Heading, Link } from 'hmrc-gds-react-components';
import MainWrapper from '../../BaseComponents/MainWrapper';
import setPageTitle from '../../helpers/setPageTitleHelpers';

export default function DeceasedAccessDenied() {
  const { t, i18n } = useTranslation();
  const title = t('DECEASED_ACCESS_DENIED_TITLE');
  const helplineUrl = i18n.language.startsWith('cy')
    ? 'https://www.gov.uk/find-hmrc-contacts/treth-incwm-hunanasesiad-a-mwy'
    : 'https://www.gov.uk/find-hmrc-contacts/income-tax-enquiries';

  useEffect(() => {
    setPageTitle();
  }, [title]);

  return (
    <MainWrapper title={title}>
      <Heading headingLevel={1} className='govuk-heading-l'>
        {title}
      </Heading>
      <p className='govuk-body'>{t('DECEASED_ACCESS_DENIED_EXPLANATION')}</p>
      <p className='govuk-body govuk-!-margin-bottom-9'>
        <Link href={helplineUrl} opensInNewTab>
          {t('DECEASED_ACCESS_DENIED_HELPLINE')} {t('OPENS_IN_NEW_TAB')}
        </Link>{' '}
        {t('DECEASED_ACCESS_DENIED_HELP')}
      </p>
    </MainWrapper>
  );
}
