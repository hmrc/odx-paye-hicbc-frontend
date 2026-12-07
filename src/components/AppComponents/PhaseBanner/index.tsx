import { useTranslation } from 'react-i18next';
import { Link, PhaseBanner as GDSPhaseBanner } from 'hmrc-gds-react-components';

interface PhaseBannerProps {
  phase: string;
  hyperlink: string;
}

const PhaseBanner = (props: PhaseBannerProps) => {
  const { t } = useTranslation();
  return (
    <GDSPhaseBanner.Root>
      <GDSPhaseBanner.Tag>{props.phase}</GDSPhaseBanner.Tag>
      <GDSPhaseBanner.Text>
        {`${t('NEW_SERVICE')} `}
        <Link href={props.hyperlink} opensInNewTab>
          {t('BANNER_FEEDBACK_LINK')}
        </Link>
      </GDSPhaseBanner.Text>
    </GDSPhaseBanner.Root>
  );
};

export default PhaseBanner;
