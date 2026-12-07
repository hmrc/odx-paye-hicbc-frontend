import { useTranslation } from 'react-i18next';
import LanguageToggle from '../LanguageToggle';
import PhaseBanner from '../PhaseBanner';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';
import { appendServiceNavigation } from '../../helpers/utils';
import { HMRCHeader, ServiceNavigation } from 'hmrc-gds-react-components';

export default function AppHeader(props) {
  const { handleSignout, appname, hasLanguageToggle } = props;
  const { hmrcURL } = useHMRCExternalLinks();
  const { t } = useTranslation();
  return (
    <>
      <HMRCHeader.Root>
        <HMRCHeader.WidthContainer>
          <HMRCHeader.LogoContainer>
            <HMRCHeader.LogoLink href='https://www.gov.uk/'>
              <HMRCHeader.LogoImage />
            </HMRCHeader.LogoLink>
          </HMRCHeader.LogoContainer>
          {handleSignout && (
            <HMRCHeader.SignoutNav>
              <HMRCHeader.SignoutLink href='#' onClick={handleSignout}>
                {t('SIGN-OUT')}
              </HMRCHeader.SignoutLink>
            </HMRCHeader.SignoutNav>
          )}
        </HMRCHeader.WidthContainer>
      </HMRCHeader.Root>
      <ServiceNavigation.Root aria-label={t('SERVICE_INFORMATION')}>
        <ServiceNavigation.WidthContainer inline={hasLanguageToggle}>
          <ServiceNavigation.Container>
            <ServiceNavigation.Name>
              <ServiceNavigation.Text>{appname}</ServiceNavigation.Text>
            </ServiceNavigation.Name>
          </ServiceNavigation.Container>
          {hasLanguageToggle && <LanguageToggle />}
        </ServiceNavigation.WidthContainer>
      </ServiceNavigation.Root>
      <PhaseBanner
        phase={t('BETA')}
        hyperlink={appendServiceNavigation(`${hmrcURL}contact/beta-feedback?service=SCAHICBC&referrerUrl=${window.location}`)}
      />
    </>
  );
}
