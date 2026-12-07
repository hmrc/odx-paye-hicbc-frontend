import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/BaseComponents/Button/Button';
import { scrollToTop } from '../../helpers/utils';

export default function LogoutConfirmationPage(props) {
  const [, setIsAnsSaved] = useState(null);
  const [baseUrl, setBaseUrl] = useState('');
  const { t } = useTranslation();
  const lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  useEffect(() => {
   scrollToTop();
  }, [lang,t]);
  useEffect(() => {
    setIsAnsSaved(sessionStorage.getItem('isAnsSaved'));
  }, [t]);

  useEffect(() => {
    setBaseUrl(props.baseurl);
  }, []);

  const handleSignIn = () => {
    sessionStorage.removeItem('isAnsSaved');
    window.location.href = `${baseUrl}`;
  };

  return (
    <>
      <h1 className='govuk-heading-xl'>{t('FOR_SECURITY_WE_SIGNED_YOU_OUT')}</h1>
      <p className='govuk-body'>{t('WE_DID_NOT_SAVE_YOUR_ANSWERS')}</p>
      <p className='govuk-body'>{t('SIGN_IN_AND_START_AGAIN')}</p>
      <div className='govuk-form-group govuk-!-padding-bottom-9'>
        <Button
          variant='primary'
          onClick={e => {
            e.target.blur();
            handleSignIn();
          }}
          attributes={{
            type: 'button',
            className: 'govuk-button govuk-!-margin-bottom-0'
          }}
        >
          {t('SIGN_IN')}
        </Button>
      </div>

    </>
  );
}
