import React, { useEffect, useState } from 'react';
import AppHeader from '../AppHeader';
import { useTranslation } from 'react-i18next';
import AppFooter from '../AppFooter';
import setPageTitle, { registerServiceName } from '../../helpers/setPageTitleHelpers';
import { getSkipLinkHref } from '../../helpers/utils';
import { PageTemplate } from 'hmrc-gds-react-components';
import MainWrapper from '../../BaseComponents/MainWrapper';

export default function AppWrapper({ children }) {
  const { t, i18n } = useTranslation();

  const [serviceName, setServiceName] = useState('');

  useEffect(() => {
    // getSdkConfig().then(sdkConfig => {
    //   const { serviceName: name } = sdkConfig.applicationConfig[baseurl];
    //   setServiceName(name);
    // });
    setServiceName('HICBC_HOMEPAGE_HEADING');
  }, []);

  useEffect(() => {
    registerServiceName(t(serviceName));
    setPageTitle();
  }, [serviceName, i18n.language]);

  return (
    <PageTemplate.Root>
      <PageTemplate.SkipLink href={getSkipLinkHref()}>{t('SKIP_TO_MAIN')}</PageTemplate.SkipLink>
      <PageTemplate.Header>
        <AppHeader appname={t(serviceName)} hasLanguageToggle isPegaApp={false} />
      </PageTemplate.Header>
      <PageTemplate.WidthContainer>
        <MainWrapper>{children}</MainWrapper>
      </PageTemplate.WidthContainer>
      <PageTemplate.Footer>
        <AppFooter />
      </PageTemplate.Footer>
    </PageTemplate.Root>
  );
}
