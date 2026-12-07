import i18n, { t } from 'i18next';

/*
  setPageTitle()
  sets h1 on the page as the title in following pattern
  `<<pageHeading>> - <<serviceName>> - GOV.UK`
  accepts optional param errorProperty and appends 'Error :' if there is error on page
*/

let serviceName = '';
let pendingTitlePoll: ReturnType<typeof setInterval> | undefined;
let pendingTitlePollAttempts = 0;
let pendingErrorProperty = false;

const MAX_TITLE_POLL_ATTEMPTS = 10;
const TITLE_POLL_INTERVAL_MS = 200;

function clearPendingTitlePoll() {
  if (pendingTitlePoll !== undefined) {
    clearInterval(pendingTitlePoll);
    pendingTitlePoll = undefined;
  }
  pendingTitlePollAttempts = 0;
}

export function resetPageTitlePollForTests() {
  clearPendingTitlePoll();
}

function updatePageTitle(headingText: string, errorProperty: boolean) {
  const titleAlert = document.getElementById('titleAlert');
  const pageHeading = i18n.t(headingText);
  const errorPrefix = errorProperty ? `${t('ERROR')}: ` : '';
  const title = `${errorPrefix}${pageHeading} - ${serviceName} - GOV.UK`;

  if (document.title === title) return;

  document.title = title;
  if (titleAlert) titleAlert.innerHTML = title;
}

export default function setPageTitle(errorProperty = false) {
  pendingErrorProperty = errorProperty;
  const headings = document.getElementsByTagName('h1');
  const headingText = headings[0]?.innerText?.trim() || '';

  // Wait for the Pega view to expose one populated heading before changing the title.
  if (headings.length !== 1 || !headingText) {
    if (pendingTitlePoll === undefined) {
      pendingTitlePollAttempts = 0;
      pendingTitlePoll = setInterval(() => {
        pendingTitlePollAttempts += 1;
        const currentHeadings = document.getElementsByTagName('h1');
        const currentHeadingText = currentHeadings[0]?.innerText?.trim() || '';

        if (currentHeadings.length === 1 && currentHeadingText) {
          clearPendingTitlePoll();
          updatePageTitle(currentHeadingText, pendingErrorProperty);
        } else if (pendingTitlePollAttempts >= MAX_TITLE_POLL_ATTEMPTS) {
          clearPendingTitlePoll();
        }
      }, TITLE_POLL_INTERVAL_MS);
    }

    return;
  }

  clearPendingTitlePoll();
  updatePageTitle(headingText, errorProperty);
}

function registerServiceName(name) {
  serviceName = name;
}
export { registerServiceName };
