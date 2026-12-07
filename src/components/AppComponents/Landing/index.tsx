import React, { useEffect, useState } from 'react';
import setPageTitle from '../../helpers/setPageTitleHelpers';
import NotificationBanner from '../../BaseComponents/NotificationBanner/NotificationBanner';
import CaseDetails from './CaseDetails';
import { appendServiceNavigation, getServiceShutteredStatus } from '../../helpers/utils';
import { useTranslation } from 'react-i18next';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';

export default function Landing(props) {
  const {
    showPortalBanner,
    isLogout,
    pConn,
    inProgressCaseCountEndPoint,
    creatCaseendpoint,
    buttonContent,
    title,
    bannerContent,
    handleCaseStart,
    caseListApiParams,
    setShutterServicePage
  } = props;
  const [inprogressCaseDetail, setInprogressCaseDetail] = useState([]);
  const [loadingInProgressCaseDetail, setLoadingInProgressCaseDetail] = useState(true);
  const { t } = useTranslation();
  const { hmrcURL } = useHMRCExternalLinks();

  function createCase() {
    PCore.getMashupApi().createCase(creatCaseendpoint, PCore.getConstants().APP.APP);
    handleCaseStart();
  }

  // Calls data page to fetch in progress caseDetail,
  // This then sets inprogress caseDetail state value to the caseDetail details.
  // This funtion also sets 'isloading' value to true before making d_page calls
  function fetchInProgressCaseDetailData() {
    setLoadingInProgressCaseDetail(true);
    const context = pConn.getContextName();

    PCore.getDataPageUtils()
      // @ts-ignore
      .getDataAsync(inProgressCaseCountEndPoint, context, { ...caseListApiParams })
      // @ts-ignore
      .then(resp => {
        const rows = resp.data ?? [];

        if (rows.length === 0) {
          createCase();
        } else {
          setInprogressCaseDetail(rows.slice(0, 10));
        }

        setLoadingInProgressCaseDetail(false);
      });

    sessionStorage.setItem('assignmentFinishedFlag', 'false');
  }

  async function checkShutterService() {
    try {
      const status = await getServiceShutteredStatus();
      if (!status) fetchInProgressCaseDetailData();
      setShutterServicePage(status);
    } catch (error) {
      setShutterServicePage(false);
      // Handle error appropriately, e.g., log it or show a notification
      console.error('Error setting shutter status:', error); // eslint-disable-line
    }
  }

  useEffect(() => {
    setPageTitle();
    checkShutterService();
  }, [showPortalBanner]);

  return (
    !loadingInProgressCaseDetail &&
    inprogressCaseDetail.length > 0 && (
      <main className={`govuk-main-wrapper ${isLogout ? 'visibility-hidden' : ''}`} id='main-content' role='main'>
        {showPortalBanner && <NotificationBanner content={bannerContent} />}
        <div className='govuk-grid-row'>
          <div className='govuk-grid-column-full govuk-prototype-kit-common-templates-mainstream-guide-body govuk-!-padding-right-0 govuk-!-padding-left-0'>
            {/* CaseDetail */}
            <div className='govuk-grid-column-two-thirds govuk-!-padding-bottom-9'>
              {inprogressCaseDetail.length > 0 && (
                <>
                  <CaseDetails
                    thePConn={pConn}
                    data={inprogressCaseDetail}
                    rowClickAction='OpenAssignment'
                    buttonContent={buttonContent}
                    title={title}
                    handleCaseStart={handleCaseStart}
                  />

                  <p className='govuk-body'>
                    <a
                      className='govuk-link'
                      rel='noreferrer noopener'
                      target='_blank'
                      href={appendServiceNavigation(`${hmrcURL}contact/report-technical-problem?service=SCAHICBC&referrerUrl=${window.location}`)}
                    >
                      {t('PAGE_NOT_WORKING_PROPERLY')} {t('OPENS_IN_NEW_TAB')}
                    </a>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    )
  );
}
