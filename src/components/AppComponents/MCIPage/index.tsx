import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import MainWrapper from '../../BaseComponents/MainWrapper';
import setPageTitle from '../../helpers/setPageTitleHelpers';

const INCOME_TAX_HELPLINE_URL = 'https://www.gov.uk/find-hmrc-contacts/income-tax-enquiries';

export default function MCIPage() {
  const { t, i18n } = useTranslation();

  useEffect(() => {
    setPageTitle();
  }, [i18n.language]);

  return (
    <MainWrapper>
      <h1 className='govuk-heading-l'>{t('YOU_CANNOT_ACCESS_YOUR_ACCOUNT_RIGHT_NOW')}</h1>
      <p className='govuk-body'>{t('WE_NEED_TO_CHECK_SOME_DETAILS_MCI')}</p>
      <h2 className='govuk-heading-m'>{t('WHAT_YOU_NEED_TO_DO')}</h2>
      <p className='govuk-body'>
        <a
          href={INCOME_TAX_HELPLINE_URL}
          className='govuk-link'
          target='_blank'
          rel='noreferrer noopener'
          data-tracking-type='Outbound'
          data-tracking-target={INCOME_TAX_HELPLINE_URL}
        >
          {t('CONTACT_THE_INCOME_TAX_HELPLINE')} {t('OPENS_IN_NEW_TAB')}
        </a>{' '}
        {t('SAY_MCI')}
      </p>
    </MainWrapper>
  );
}
