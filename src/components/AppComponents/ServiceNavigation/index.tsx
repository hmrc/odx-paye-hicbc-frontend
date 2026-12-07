import { getCurrentLanguage } from '../../helpers/utils';

interface ServiceNavigationProps {
  name: string;
}

const ServiceNavigation = (props: ServiceNavigationProps) => {
  const lang = getCurrentLanguage();
  // Todo: roll out second-tab messaging user story for a consistent solution.
  // Implemented tactical approach to make service header text only, Discussions captured US-26122
  return (
    <section
      className='govuk-service-navigation'
      data-module='govuk-service-navigation'
      aria-label={lang === 'en' ? 'Service information' : 'Gwybodaeth gwasanaeth'}
    >
      <div className='govuk-width-container'>
        <div className='govuk-service-navigation__container'>
          <span className='govuk-service-navigation__service-name'>
              {props.name}
          </span>
        </div>
      </div>
    </section>
  );
};

export default ServiceNavigation;
