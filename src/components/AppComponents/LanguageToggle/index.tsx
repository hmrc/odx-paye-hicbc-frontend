import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import 'dayjs/locale/cy';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import { LanguageNavigation } from 'hmrc-gds-react-components';
import { scrollToTop } from '../../helpers/utils';

declare const PCore: any;

const LanguageToggle = props => {
  const { i18n } = useTranslation();
  const { languageToggleCallback } = props;
  let lang = sessionStorage.getItem('rsdk_locale')?.substring(0, 2) || 'en';
  const [selectedLang, setSelectedLang] = useState(lang);
  const changeLanguage = e => {
    e.preventDefault();
    lang = e.currentTarget.getAttribute('lang');
    setSelectedLang(lang);
    sessionStorage.setItem('rsdk_locale', `${lang}_GB`);
    dayjs.locale(lang);
    i18n.changeLanguage(lang).then(() => {
      setPageTitle();
    });
    if (typeof PCore !== 'undefined') {
      PCore.getEnvironmentInfo().setLocale(`${lang}_GB`);
     PCore.getPubSubUtils().publish('languageToggleTriggered', { language: lang, localeRef: [] });
    }
     if (languageToggleCallback) {
      languageToggleCallback(lang);
    }
  };

    useEffect(() => {
     scrollToTop();
    }, [lang,i18n]);

  // Initialises language value in session storage, and for dayjs
  useEffect(() => {
    if (!sessionStorage.getItem('rsdk_locale')) {
      sessionStorage.setItem('rsdk_locale', `en_GB`);
      dayjs.locale('en');
    } else {
      const currentLang = sessionStorage.getItem('rsdk_locale').slice(0, 2).toLowerCase();
      dayjs.locale(currentLang);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = selectedLang;
  }, [selectedLang]);


  return (
    <LanguageNavigation.Root aria-label={selectedLang === 'cy' ? 'Switcher iaith' : 'Language switcher'}>
      <LanguageNavigation.List>
        <LanguageNavigation.ListItem>
          <LanguageNavigation.Item
            lang='en'
            href='#'
            current={selectedLang === 'en'}
            languageDescriptionText='Change the language to English'
            announcementText='Language changed to English'
            onClick={changeLanguage}
          >
            ENG
          </LanguageNavigation.Item>
        </LanguageNavigation.ListItem>
        <LanguageNavigation.ListItem>
          <LanguageNavigation.Item
            lang='cy'
            href='#'
            current={selectedLang === 'cy'}
            languageDescriptionText="Newid yr iaith i'r Gymraeg"
            announcementText='Iaith wedi newid i Gymraeg'
            onClick={changeLanguage}
          >
            CYM
          </LanguageNavigation.Item>
        </LanguageNavigation.ListItem>
      </LanguageNavigation.List>
    </LanguageNavigation.Root>
  );
};

export default LanguageToggle;
