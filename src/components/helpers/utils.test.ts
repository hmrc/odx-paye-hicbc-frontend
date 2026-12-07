import { getJourneyName, setJourneyName } from './journeyRegistry';
import setPageTitle, { registerServiceName, resetPageTitlePollForTests } from './setPageTitleHelpers';
import {
  checkErrorMsgs,
  formatDecimal,
  appendServiceNavigation,
  appendServiceNavigationToFeedbackUrl,
  GBdate,
  getSkipLinkHref,
  getCurrentLanguage,
  getOrdinalSuffix,
  removeRedundantString,
} from './utils';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

describe('utils tests', () => {
  describe('service navigation URLs', () => {
    test('appends the flag to URLs with and without query strings', () => {
      expect(appendServiceNavigation('https://example.test/feedback')).toBe('https://example.test/feedback?useServiceNavigation');
      expect(appendServiceNavigation('https://example.test/feedback?service=SCAHICBC')).toBe(
        'https://example.test/feedback?service=SCAHICBC&useServiceNavigation'
      );
    });

    test('does not duplicate the flag and preserves URL fragments', () => {
      expect(appendServiceNavigation('https://example.test/feedback?useServiceNavigation')).toBe(
        'https://example.test/feedback?useServiceNavigation'
      );
      expect(appendServiceNavigation('https://example.test/feedback#top')).toBe('https://example.test/feedback?useServiceNavigation#top');
    });

    test('only adds the flag to the HICBC feedback endpoint', () => {
      expect(appendServiceNavigationToFeedbackUrl('https://www.tax.service.gov.uk/feedback/SCAHICBC')).toBe(
        'https://www.tax.service.gov.uk/feedback/SCAHICBC?useServiceNavigation'
      );
      expect(appendServiceNavigationToFeedbackUrl('https://example.test/other')).toBe('https://example.test/other');
    });
  });

  describe('skip link href', () => {
    test('preserves the current route and query string', () => {
      window.history.pushState({}, '', '/pay-as-you-earn/high-income-child-benefit-charge/registration?returnUrl=%2Fhome');

      expect(getSkipLinkHref()).toBe(
        '/pay-as-you-earn/high-income-child-benefit-charge/registration?returnUrl=%2Fhome#main-content'
      );
    });
    test('returns pathname with fragment when no query string is present', () => {
      window.history.pushState({}, '', '/pay-as-you-earn/high-income-child-benefit-charge/registration');

      expect(getSkipLinkHref()).toBe('/pay-as-you-earn/high-income-child-benefit-charge/registration#main-content');
    });
  });

  describe('formatDecimal method test', () => {
    test('formatDecimal returns 1.05 when we pass "1.05"', () => {
      expect(formatDecimal('1.05')).toBe(1.05);
    });

    test('formatDecimal returns 1 when we pass "1.00"', () => {
      expect(formatDecimal('1.00')).toBe(1);
    });
  });

  describe('getOrdinalSuffix method test', () => {
    test('getOrdinalSuffix returns "0" when we pass 0', () => {
      expect(getOrdinalSuffix(0)).toBe('0');
    });

    test('getOrdinalSuffix returns ST when we pass 1', () => {
      expect(getOrdinalSuffix(1)).toBe('ST');
    });

    test('getOrdinalSuffix returns ND when we pass 2', () => {
      expect(getOrdinalSuffix(2)).toBe('ND');
    });

    test('getOrdinalSuffix returns RD when we pass 3', () => {
      expect(getOrdinalSuffix(3)).toBe('RD');
    });

    test('getOrdinalSuffix returns TH when we pass 4', () => {
      expect(getOrdinalSuffix(4)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 11', () => {
      expect(getOrdinalSuffix(11)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 12', () => {
      expect(getOrdinalSuffix(12)).toBe('TH');
    });

    test('getOrdinalSuffix returns TH when we pass 13', () => {
      expect(getOrdinalSuffix(13)).toBe('TH');
    });
  });
  describe('Page title tests', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      document.title = '';
      document.body.innerHTML = '';
      registerServiceName('');
    });

    afterEach(() => {
      resetPageTitlePollForTests();
      jest.clearAllTimers();
      jest.useRealTimers();
    });

    test('keeps the current title until a non-empty heading is available', () => {
      document.title = 'Loading - Service - GOV.UK';
      registerServiceName('Service');
      setPageTitle(true);

      expect(document.title).toBe('Loading - Service - GOV.UK');

      const heading = document.createElement('h1');
      document.body.appendChild(heading);
      jest.advanceTimersByTime(200);
      expect(document.title).toBe('Loading - Service - GOV.UK');

      heading.innerText = 'Page Title';
      jest.advanceTimersByTime(200);
      expect(document.title).toBe('Error: Page Title - Service - GOV.UK');
    });

    test('uses one bounded poll for repeated calls and applies the latest error state', () => {
      document.title = 'Loading - Service - GOV.UK';
      registerServiceName('Service');
      setPageTitle();
      setPageTitle(true);

      expect(jest.getTimerCount()).toBe(1);

      const heading = document.createElement('h1');
      heading.innerText = 'Page Title';
      document.body.appendChild(heading);
      jest.advanceTimersByTime(200);

      expect(document.title).toBe('Error: Page Title - Service - GOV.UK');
      expect(jest.getTimerCount()).toBe(0);
    });

    test('clears the poll after the retry limit without changing the title', () => {
      document.title = 'Loading - Service - GOV.UK';
      registerServiceName('Service');
      setPageTitle();
      setPageTitle(true);

      jest.advanceTimersByTime(2000);

      expect(document.title).toBe('Loading - Service - GOV.UK');
      expect(jest.getTimerCount()).toBe(0);
    });

    test('does not rewrite the title alert when the document title is unchanged', () => {
      registerServiceName('Service');
      document.title = 'Page Title - Service - GOV.UK';

      const heading = document.createElement('h1');
      heading.innerText = 'Page Title';
      document.body.appendChild(heading);

      const titleAlert = document.createElement('span');
      titleAlert.id = 'titleAlert';
      document.body.appendChild(titleAlert);

      setPageTitle();

      expect(titleAlert.textContent).toBe('');
    });

    test('sets page title correctly when one <h1> is present', () => {
      registerServiceName('Service');

      const h1 = document.createElement('h1');
      h1.innerText = 'Page Title';
      document.body.appendChild(h1);

      setPageTitle();

      jest.runOnlyPendingTimers();

      expect(document.title).toBe('Page Title - Service - GOV.UK');
    });

    test('sets error-prefixed title when errorProperty is true', () => {
      registerServiceName('Service');

      const h1 = document.createElement('h1');
      h1.innerText = 'Page Title';
      document.body.appendChild(h1);

      setPageTitle(true);

      jest.runOnlyPendingTimers();

      expect(document.title).toBe('Error: Page Title - Service - GOV.UK');
    });
  });

  describe('GBdate', () => {
    test('converts YYYY-MM-DD to DD/MM/YYYY', () => {
      expect(GBdate('2025-10-30')).toBe('30/10/2025');
    });
    test('handles empty input', () => {
      expect(GBdate('')).toBe('');
    });
  });

  describe('checkErrorMsgs', () => {
    const errors = [{ message: { fieldId: 'name' } }, { message: { fieldId: 'nino' } }, { message: { fieldId: 'PartnershipStartDate-Day' } }];

    test('finds error by exact fieldIdentity match', () => {
      expect(checkErrorMsgs(errors, 'name')).toEqual({ message: { fieldId: 'name' } });
    });

    test('finds error by fieldElement prefix match', () => {
      expect(checkErrorMsgs(errors, '', 'PartnershipStartDate')).toEqual({ message: { fieldId: 'PartnershipStartDate-Day' } });
    });

    test('handles empty errorMsgs array', () => {
      expect(checkErrorMsgs([], 'name')).toBeUndefined();
    });
  });

  describe('journeyRegistry', () => {
    test('Get/Set Journey Name', () => {
      setJourneyName('Test');
      expect(getJourneyName()).toBe('Test');
    });
  });

  describe('removeRedundantString', () => {
    it('should remove duplicate segments separated by default "."', () => {
      const input = '1.2.1.3.2';
      const expected = '1. 2. 3';
      expect(removeRedundantString(input)).toBe(expected);
    });

    it('should handle email strings without adding extra spaces', () => {
      const input = 'john.doe@example.com';
      const expected = 'john.doe@example.com';
      expect(removeRedundantString(input)).toBe(expected);
    });

    it('should handle custom separator', () => {
      const input = 'apple-orange-apple-banana-orange';
      const expected = 'apple. orange. banana';
      expect(removeRedundantString(input, '-')).toBe(expected);
    });

    it('should return empty string for empty input', () => {
      expect(removeRedundantString('')).toBe('');
    });

    it('should handle single word input', () => {
      expect(removeRedundantString('apple')).toBe('apple');
    });
  });

  describe('formatDecimal', () => {
    it('should convert a valid decimal string to a number', () => {
      expect(formatDecimal('123.45')).toBe(123.45);
    });

    it('should convert an integer string to a number', () => {
      expect(formatDecimal('100')).toBe(100);
    });

    it('should return NaN for non-numeric strings', () => {
      expect(formatDecimal('abc')).toBeNaN();
    });

    it('should return 0 for "0"', () => {
      expect(formatDecimal('0')).toBe(0);
    });
  });

  describe('getCurrentLanguage', () => {
    beforeEach(() => {
      sessionStorage.clear();
    });

    it('should return "en" if language is set to en', async () => {
      sessionStorage.setItem('rsdk_locale', 'en_GB');
      expect(getCurrentLanguage()).toBe('en');
    });

    it('should return "cy" if language is set to cy', async () => {
      sessionStorage.setItem('rsdk_locale', 'cy_GB');
      expect(getCurrentLanguage()).toBe('cy');
    });
  });
});
