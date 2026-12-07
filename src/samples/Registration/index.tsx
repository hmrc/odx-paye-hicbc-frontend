// @ts-nocheck - TypeScript type checking to be added soon
import React, { FunctionComponent, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';

import StoreContext from '@pega/react-sdk-components/lib/bridge/Context/StoreContext';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';

import { sdkIsLoggedIn, getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';

import { compareSdkPCoreVersions } from '@pega/react-sdk-components/lib/components/helpers/versionHelpers';
import AppHeader from '../../components/AppComponents/AppHeader';
import AppFooter from '../../components/AppComponents/AppFooter';
// import LogoutPopup from '../../components/AppComponents/LogoutPopup';
import { initTimeout, staySignedIn } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import LoadingWrapper from '../../components/AppComponents/LoadingSpinner/LoadingWrapper';

import UserPortal from './UserPortal';
import CaseDetails from '../../components/AppComponents/Landing/CaseDetails';
import { registerServiceName } from '../../components/helpers/setPageTitleHelpers';
import TimeoutPopup from '../../components/AppComponents/TimeoutPopup';

import { getSdkComponentMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import localSdkComponentMap from '../../../sdk-local-component-map';
import ShutterServicePage from '../../components/AppComponents/ShutterServicePage';
// import ShutteredServiceWrapper from '../../components/AppComponents/ShutterServicePage/ShutteredServiceWrapper';
// import useServiceShuttered from '../../components/helpers/hooks/useServiceShuttered';
// import toggleNotificationProcess from '../../components/helpers/toggleNotificationLanguage';
import { triggerLogout, getCaseId, scrollToTop, getSkipLinkHref } from '../../components/helpers/utils';
import ApiServiceNotAvailable from '../../components/AppComponents/ApiErrorServiceNotAvailable';
import DeceasedAccessDenied from '../../components/AppComponents/DeceasedAccessDenied';
import JuvenileAccessDenied from '../../components/AppComponents/JuvenileAccessDenied';
import { setJourneyName } from '../../components/helpers/journeyRegistry';
import { TIMEOUT_115_SECONDS } from '../../components/helpers/constants';
import SummaryPage from '../../components/AppComponents/SummaryPage';
import { checkAuthAndRedirectByActionType, PegaAppProvider } from 'hmrc-dxapi-components-package';
import { PageTemplate } from 'hmrc-gds-react-components';

// import StartPage from './StartPage';

declare const myLoadMashup: any;
let millisecondsTillSignout = TIMEOUT_115_SECONDS;
let reactRoot: any = null;
let reactRootTarget: Element | null = null;

const Registration: FunctionComponent<any> = ({ journeyName }) => {
  const [pConn, setPConn] = useState<any>(null);
  const [bShowPega, setShowPega] = useState(false);
  const [showUserPortal, setShowUserPortal] = useState(false);
  const [bShowAppName, setShowAppName] = useState(false);
  const [bShowResolutionScreen, setShowResolutionScreen] = useState(false);
  // const [loadingInProgressRegistration, setLoadingInProgressRegistration] = useState(true);
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  const [serviceNotAvailable, setServiceNotAvailable] = useState(false);
  const [deceasedAccessDenied, setDeceasedAccessDenied] = useState(false);
  const [juvenileAccessDenied, setJuvenileAccessDenied] = useState(false);
  const [shutterServicePage, setShutterServicePage] = useState(false);
  const [showPortalBanner, setShowPortalBanner] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [assignmentPConn, setAssignmentPConn] = useState(null);
  const [inprogressRegistration, setInprogressRegistration] = useState([]);
  const [isLogout, setIsLogout] = useState(false);
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });
  const [rootProps, setRootProps] = useState({});
  const [pageContentReady, setPageContentReady] = useState(false);
  const { t } = useTranslation();
  // This needs to be changed in future when we handle the shutter for multiple service, for now this one's for single service
  const featureID = 'HICBC';
  const featureType = 'Service';

  function resetAppDisplay() {
    setShowUserPortal(false);
    setShowResolutionScreen(false);
    setShowPega(false);
  }

  function displayPega() {
    resetAppDisplay();
    setShowPega(true);
  }

  function displayUserPortal() {
    resetAppDisplay();
    setShowUserPortal(true);
  }

  function displayServiceNotAvailable() {
    setServiceNotAvailable(true);
  }

  function getResolutionContent() {
    const caseId = getCaseId();

    getSdkConfig().then(config => {
      PCore.getRestClient()
        .invokeCustomRestApi(
          `${config.serverConfig.infinityRestServerUrl}/api/application/v2/cases/${caseId}?pageName=SubmissionSummary`,
          {
            method: 'GET',
            body: '',
            headers: '',
            withoutDefaultHeaders: false
          },
          ''
        )
        .then(response => {
          PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'summarypageLanguageChange');
          const summaryData: any[] = response.data.data.caseInfo.content.ScreenContent.LocalisedContent;
          const currentLang = sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toUpperCase() || 'EN';

          setSummaryPageContent(summaryData.find(data => data.Language === currentLang));

          PCore.getPubSubUtils().subscribe(
            'languageToggleTriggered',
            ({ language }) => {
              setSummaryPageContent(summaryData.find(data => data.Language === language.toUpperCase()));
            },
            'summarypageLanguageChange'
          );
          resetAppDisplay();
          setShowResolutionScreen(true);
        })
        .catch(() => {
          return false;
        });
    });
  }

  function assignmentFinished() {
    setSummaryPageContent({
      content: null,
      title: null,
      banner: null
    });

    setShowPega(false);

    getResolutionContent();
  }

  const serviceName = t('HICBC_HOMEPAGE_HEADING');
  registerServiceName(serviceName);
  setJourneyName(journeyName);

  function createCase() {
    displayPega();

    let startingFields = {};
    startingFields = {
      NotificationLanguage: sessionStorage.getItem('rsdk_locale')?.slice(0, 2) || 'en'
    };
    PCore.getMashupApi().createCase('HMRC-HICBC-Work-Registration', PCore.getConstants().APP.APP, {
      startingFields
    });
  }

  function closeContainer() {
    displayUserPortal();
  }

  // Calls data page to fetch in progress registration,
  // This then sets inprogress registration state value to the registration details.
  // This funtion also sets 'isloading' value to true before making d_page calls
  function fetchInProgressRegistrationData() {
    // setLoadingInProgressRegistration(true);
    let inProgressRegData: any = [];
    // @ts-ignore
    PCore.getDataPageUtils()
      .getDataAsync('D_RegistrantWorkAssignmentHICBCCases', 'root', {
        CaseType: 'HMRC-HICBC-Work-Registration'
      })
      .then(resp => {
        if (!resp.resultCount) {
          createCase();
        } else {
          resp = resp.data.slice(0, 10);
          inProgressRegData = resp;
          setInprogressRegistration(inProgressRegData);
        }
        // setLoadingInProgressRegistration(false);
      });
    sessionStorage.setItem('assignmentFinishedFlag', 'false');
  }

  function cancelAssignment() {
    fetchInProgressRegistrationData();
    displayUserPortal();
    PCore.getContainerUtils().closeContainerItem(PCore.getContainerUtils().getActiveContainerItemContext('app/primary'), { skipDirtyCheck: true });
  }

  function establishPCoreSubscriptions() {
    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING,
      () => {
        assignmentFinished();
      },
      'assignmentFinished'
    );
    PCore.getPubSubUtils().subscribe(
      'assignmentFinished',
      () => {
        const assignmentFinishedFlag = sessionStorage.getItem('assignmentFinishedFlag');
        if (assignmentFinishedFlag !== 'true') {
          setShowUserPortal(false);
          setShowPega(false);
          const containername = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
          const context = PCore.getContainerUtils().getActiveContainerItemName(`${containername}/workarea`);
          const status = PCore.getStoreValue('.pyStatusWork', 'caseInfo.content', context);

          if (status === 'Resolved-Discarded') {
            displayServiceNotAvailable();

            PCore.getContainerUtils().closeContainerItem(context);

            sessionStorage.setItem('assignmentFinishedFlag', 'true');
            PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING, 'assignmentFinished');
          } else {
            setShowPega(false);
            getResolutionContent();
          }
        }
      },
      'assignmentFinished'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL,
      () => {
        cancelAssignment();
        setShowPortalBanner(true);
      },
      'cancelAssignment'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
      () => {
        closeContainer();
      },
      'closeContainer'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_OPENED,
      () => {
        displayPega();
      },
      'continueAssignment'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_CREATED,
      () => {
        displayPega();
      },
      'continueCase'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED,
      () => {
        cancelAssignment();
        setShowPortalBanner(true);
      },
      'savedCase'
    );

    PCore.getPubSubUtils().subscribe(
      PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_OPENED,
      () => {
        displayPega();
      },
      'continueCase'
    );
  }

  useEffect(() => {
    if (!sdkIsLoggedIn()) {
      // login();     // Login now handled at TopLevelApp
    } else {
      setShowUserPortal(true);
    }
  }, [bShowAppName]);

  // from react_root.js with some modifications
  function RootComponent(props) {
    const PegaConnectObj = createPConnectComponent();
    const thePConnObj = <PegaConnectObj {...props} />;

    const theComp = (
      <StoreContext.Provider
        value={{
          store: PCore.getStore(),
          displayOnlyFA: true,
          isMashup: true,
          setAssignmentPConnect: setAssignmentPConn
        }}
      >
        {thePConnObj}
      </StoreContext.Provider>
    );

    return theComp;
  }

  // Function to force re-render the pega Root component
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const forceRefreshRootComponent = () => {
    initialRender(rootProps);
  };

  /**
   * Callback from onPCoreReady that's called once the top-level render object
   * is ready to be rendered
   * @param inRenderObj the initial, top-level PConnect object to render
   */
  function initialRender(inRenderObj) {
    // loadMashup does its own thing so we don't need to do much/anything here
    // // modified from react_root.js render
    const { props, domContainerID = null, componentName, portalTarget, styleSheetTarget } = inRenderObj;

    const thePConn = props.getPConnect();

    setPConn(thePConn);

    let target: any = null;

    if (domContainerID !== null) {
      target = document.getElementById(domContainerID);
    } else if (portalTarget !== null) {
      target = portalTarget;
    }

    // Note: RootComponent is just a function (declared below)
    const Component: any = RootComponent;

    if (componentName) {
      Component.displayName = componentName;
    }

    const theComponent = <Component {...props} portalTarget={portalTarget} styleSheetTarget={styleSheetTarget} />;

    // Initial render of component passed in (which should be a RootContainer)
    if (!target) {
      return;
    }

    if (!reactRoot || reactRootTarget !== target) {
      reactRoot = createRoot(target);
      reactRootTarget = target;
    }

    reactRoot.render(
      <PegaAppProvider localSdkComponentMap={localSdkComponentMap}>
        <React.Fragment>{theComponent}</React.Fragment>
      </PegaAppProvider>
    );
  }
  // const isShutteredService = useServiceShuttered();
  const handleStartReg = () => {
    if (bShowPega === true) {
      return;
    }

    const pyAssignmentID = sessionStorage.getItem('assignmentID');
    if (pyAssignmentID && pyAssignmentID !== 'undefined') {
      PCore.getMashupApi()
        .openAssignment(pyAssignmentID)
        .then(() => {
          scrollToTop();
        })
        .catch((err: Error) => console.log('Error : ', err));
      sessionStorage.removeItem('assignmentID');
    } else {
      PCore.getMashupApi().createCase('HMRC-HICBC-Work-Registration', PCore.getConstants().APP.APP);
    }
    setShowPega(true);
  };

  /**
   * kick off the application's portal that we're trying to serve up
   */
  function startMashup() {
    // NOTE: When loadMashup is complete, this will be called.
    PCore.onPCoreReady(async renderObj => {
      const action = await checkAuthAndRedirectByActionType();
      if (action) {
        if (typeof action === 'string' && action.toUpperCase() === 'DECEASED') {
          setDeceasedAccessDenied(true);
        }
        if (typeof action === 'string' && action?.toUpperCase() === 'JUVENILE') {
          setJuvenileAccessDenied(true);
        }
        return;
      }
      // Check that we're seeing the PCore version we expect
      compareSdkPCoreVersions();
      establishPCoreSubscriptions();
      setShowAppName(true);

      // Fetches timeout length config
      getSdkConfig()
        .then(sdkConfig => {
          if (sdkConfig.timeoutConfig.secondsTilLogout) millisecondsTillSignout = sdkConfig.timeoutConfig.secondsTilLogout * 1000;
        })
        .finally(() => {
          // Subscribe to any store change to reset timeout counter
          PCore.getStore().subscribe(() => {
            staySignedIn(setShowTimeoutModal, 'D_RegistrantWorkAssignmentHICBCCases', null, false, false, bShowResolutionScreen, {
              CaseType: 'HMRC-HICBC-Work-Registration'
            });
          });
          initTimeout(setShowTimeoutModal, setIsLogout);
        });

      // TODO : Consider refactoring 'en_GB' reference as this may need to be set elsewhere
      PCore.getEnvironmentInfo().setLocale(sessionStorage.getItem('rsdk_locale') || 'en_GB');
      PCore.getLocaleUtils().resetLocaleStore();
      await PCore.getLocaleUtils().loadLocaleResources(['en-GB', 'cy-GB']);

      setRootProps(renderObj);
      initialRender(renderObj);

      // operatorId = PCore.getEnvironmentInfo().getOperatorIdentifier();

      // fetchInProgressRegistrationData(); //original
      // Initialize the SdkComponentMap (local and pega-provided)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      getSdkComponentMap(localSdkComponentMap).then((theComponentMap: any) => {
        console.log(`SdkComponentMap initialized`);
      });
      PCore.getDataPageUtils()
        .getPageDataAsync('D_ShutterLookup', 'root', {
          FeatureID: featureID,
          FeatureType: featureType
        })
        .then(resp => {
          const isShuttered = resp.Shuttered;
          if (isShuttered) {
            setShutterServicePage(true);
            resetAppDisplay();
          } else {
            setShutterServicePage(false);
            displayUserPortal();
            // BUG-12417 - to call create cases when shuttering is disabled
            handleStartReg();
            setShowPega(true);
          }
        })
        .catch(err => {
          console.error(err);
        });
    });

    // load the Mashup and handle the onPCoreEntry response that establishes the
    //  top level Pega root element (likely a RootContainer)

    myLoadMashup('pega-root', false); // this is defined in bootstrap shell that's been loaded already

    // Set the initial page content ready state to true
    setPageContentReady(true);
  }

  // One time (initialization) subscriptions and related unsubscribe
  useEffect(() => {
    document.addEventListener(
      'SdkConstellationReady',
      () => {
        // start the portal
        startMashup();
        // BUG-12417 - to skip create cases when shuttering is enabled
        // handleStartReg();
        // setShowPega(true);
      },
      []
    );

    // Subscriptions can't be done until onPCoreReady.
    //  So we subscribe there. But unsubscribe when this
    //  component is unmounted (in function returned from this effect)

    return function cleanupSubscriptions() {
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL, 'cancelAssignment');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.ASSIGNMENT_OPENED, 'continueAssignment');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_OPENED, 'continueCase');

      PCore?.getPubSubUtils().unsubscribe('closeContainer');
      PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.END_OF_ASSIGNMENT_PROCESSING, 'assignmentFinished');
      reactRoot?.unmount();
      reactRoot = null;
      reactRootTarget = null;
    };
  }, []);

  function handleSignout(e?) {
    e?.preventDefault();
    triggerLogout(setIsLogout);
  }

  // const handleStaySignIn = (e?) => {
  //   e?.preventDefault();
  //   setShowSignoutModal(false);
  //   // Extends manual signout popup 'stay signed in' to reset the automatic timeout timer also
  //   staySignedIn(setShowTimeoutModal, 'D_RegistrantWorkAssignmentHICBCCases', null, false, true, bShowResolutionScreen, {
  //     CaseType: 'HMRC-HICBC-Work-Registration'
  //   });
  // };

  const handleCaseContinue = () => {
    setShowUserPortal(false);
  };

  const renderContent = () => {
    if (serviceNotAvailable) {
      return <ApiServiceNotAvailable />;
    } else if (shutterServicePage) {
      return <ShutterServicePage />;
    } else if (juvenileAccessDenied) {
      return <JuvenileAccessDenied />;
    } else if (deceasedAccessDenied) {
      return <DeceasedAccessDenied />;
    } else if (bShowResolutionScreen) {
      return (
        <SummaryPage
          summaryContent={summaryPageContent?.Content}
          summaryTitle={summaryPageContent?.Title}
          summaryBanner={summaryPageContent?.Banner}
        />
      );
    } else {
      return (
        <>
          <div id='pega-part-of-page' className={isLogout ? 'visibility-hidden' : ''}>
            <div id='pega-root'></div>
          </div>
          <LoadingWrapper pageIsLoading={!pageContentReady} spinnerProps={{ bottomText: t('LOADING'), size: '30px', label: t('LOADING') }}>
            {showUserPortal && inprogressRegistration.length > 0 && (
              <UserPortal showPortalBanner={showPortalBanner} isLogout={isLogout}>
                <CaseDetails
                  thePConn={pConn}
                  data={inprogressRegistration}
                  rowClickAction='OpenAssignment'
                  buttonContent={t('CONTINUE_YOUR_REGISTRATION')}
                  title={t('YOUR_REGISTRATION')}
                  handleCaseContinue={handleCaseContinue}
                  className='govuk-!-padding-bottom-9'
                />
              </UserPortal>
            )}
          </LoadingWrapper>
        </>
      );
    }
  };

  return (
    <>
      <TimeoutPopup
        show={showTimeoutModal}
        millisecondsTillSignout={millisecondsTillSignout}
        staySignedinHandler={() =>
          staySignedIn(setShowTimeoutModal, 'D_RegistrantWorkAssignmentHICBCCases', null, false, true, bShowResolutionScreen, {
            CaseType: 'HMRC-HICBC-Work-Registration'
          })
        }
        signoutHandler={(e?) => {
          e?.preventDefault();
          triggerLogout(setIsLogout);
        }}
        autoSignoutHandler={(e?) => {
          e?.preventDefault();
          triggerLogout(setIsLogout, true);
        }}
      />

      <PageTemplate.Root>
        <PageTemplate.SkipLink href={getSkipLinkHref()}>{t('SKIP_TO_MAIN')}</PageTemplate.SkipLink>
        <PageTemplate.Header>
          <AppHeader handleSignout={handleSignout} appname={t('HICBC_HOMEPAGE_HEADING')} hasLanguageToggle isPegaApp={bShowPega} />
        </PageTemplate.Header>
        <PageTemplate.WidthContainer>{renderContent()}</PageTemplate.WidthContainer>
        <PageTemplate.Footer>
          <AppFooter />
        </PageTemplate.Footer>
      </PageTemplate.Root>
    </>
  );
};

export default Registration;
