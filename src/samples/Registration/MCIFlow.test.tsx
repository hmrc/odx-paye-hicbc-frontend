import React, { act } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { checkAuthAndRedirectByActionType } from 'hmrc-dxapi-components-package';
import { clearTimer, initTimeout, staySignedIn } from '../../components/AppComponents/TimeoutPopup/timeOutUtils';
import { triggerLogout } from '../../components/helpers/utils';
import Registration from '.';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  sdkIsLoggedIn: jest.fn(() => true),
  getSdkConfig: jest.fn()
}));
jest.mock('@pega/react-sdk-components/lib/bridge/Context/StoreContext', () => ({
  __esModule: true,
  default: require('react').createContext(null)
}));
jest.mock('@pega/react-sdk-components/lib/bridge/react_pconnect', () => jest.fn(() => () => null));
jest.mock('@pega/react-sdk-components/lib/components/helpers/versionHelpers', () => ({ compareSdkPCoreVersions: jest.fn() }));
jest.mock('@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map', () => ({ getSdkComponentMap: jest.fn() }));
jest.mock('../../../sdk-local-component-map', () => ({}));
jest.mock('hmrc-dxapi-components-package', () => ({
  checkAuthAndRedirectByActionType: jest.fn(),
  PegaAppProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>
}));
jest.mock('hmrc-gds-react-components', () => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => <>{children}</>;
  return {
    PageTemplate: { Root: Wrapper, SkipLink: Wrapper, Header: Wrapper, WidthContainer: Wrapper, Footer: Wrapper }
  };
});
jest.mock('../../components/AppComponents/AppHeader', () => () => null);
jest.mock('../../components/AppComponents/AppFooter', () => () => null);
jest.mock('../../components/AppComponents/LoadingSpinner/LoadingWrapper', () => () => null);
jest.mock('./UserPortal', () => () => null);
jest.mock('../../components/AppComponents/Landing/CaseDetails', () => () => null);
jest.mock('../../components/AppComponents/ApiErrorServiceNotAvailable', () => () => null);
jest.mock('../../components/AppComponents/SummaryPage', () => () => null);
jest.mock('../../components/AppComponents/MCIPage', () => () => <h1>Cannot access account</h1>);
jest.mock('../../components/AppComponents/ShutterServicePage', () => () => <h1>Service shuttered</h1>);
jest.mock('../../components/helpers/setPageTitleHelpers', () => ({
  __esModule: true,
  default: jest.fn(),
  registerServiceName: jest.fn()
}));
jest.mock('../../components/helpers/journeyRegistry', () => ({ setJourneyName: jest.fn() }));
jest.mock('../../components/helpers/utils', () => ({
  triggerLogout: jest.fn(),
  getCaseId: jest.fn(),
  scrollToTop: jest.fn(),
  getSkipLinkHref: jest.fn(() => '#main-content')
}));
jest.mock('../../components/AppComponents/TimeoutPopup/timeOutUtils', () => ({
  initTimeout: jest.fn(),
  staySignedIn: jest.fn(),
  clearTimer: jest.fn()
}));
jest.mock('../../components/AppComponents/TimeoutPopup', () => ({
  show,
  staySignedinHandler,
  signoutHandler,
  autoSignoutHandler
}: {
  show: boolean;
  staySignedinHandler: () => void;
  signoutHandler: () => void;
  autoSignoutHandler: () => void;
}) => (
  <>
    <output aria-label='Timeout visible'>{String(show)}</output>
    {show && (
      <div role='dialog' aria-label='Session timeout'>
        <button type='button' onClick={staySignedinHandler}>Stay signed in</button>
        <button type='button' onClick={signoutHandler}>Sign out</button>
        <button type='button' onClick={autoSignoutHandler}>Automatic sign out</button>
      </div>
    )}
  </>
));

function CurrentPath() {
  return <output aria-label='Current path'>{useLocation().pathname}</output>;
}

describe('Registration MCI flow', () => {
  const onPCoreReady = jest.fn();
  const getPageDataAsync = jest.fn();
  const getDataAsync = jest.fn();
  const createCase = jest.fn();
  const getStore = jest.fn();
  const myLoadMashup = jest.fn();
  const originalPCore = Object.getOwnPropertyDescriptor(globalThis, 'PCore');
  const originalLoadMashup = Object.getOwnPropertyDescriptor(globalThis, 'myLoadMashup');
  let sdkReadyListener: EventListener | undefined;

  beforeEach(() => {
    jest.clearAllMocks();
    sdkReadyListener = undefined;
    (getSdkConfig as jest.Mock).mockResolvedValue({ timeoutConfig: { secondsTilLogout: 115 } });
    (checkAuthAndRedirectByActionType as jest.Mock).mockResolvedValue('MCI');
    (initTimeout as jest.Mock).mockResolvedValue(undefined);
    (staySignedIn as jest.Mock).mockImplementation(setShow => setShow(false));
    getPageDataAsync.mockResolvedValue({ Shuttered: false });
    Object.defineProperty(globalThis, 'myLoadMashup', { configurable: true, value: myLoadMashup });
    Object.defineProperty(globalThis, 'PCore', {
      configurable: true,
      value: {
        onPCoreReady,
        getDataPageUtils: jest.fn(() => ({ getPageDataAsync, getDataAsync })),
        getMashupApi: jest.fn(() => ({ createCase })),
        getStore,
        getPubSubUtils: jest.fn(() => ({ unsubscribe: jest.fn() })),
        getConstants: jest.fn(() => ({
          PUB_SUB_EVENTS: { CASE_EVENTS: { END_OF_ASSIGNMENT_PROCESSING: 'assignmentFinished' } }
        }))
      }
    });
    const addEventListener = document.addEventListener.bind(document);
    jest.spyOn(document, 'addEventListener').mockImplementation((type, listener, options) => {
      if (type === 'SdkConstellationReady') {
        sdkReadyListener = listener as EventListener;
        return;
      }
      addEventListener(type, listener, options);
    });
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
    if (originalPCore) Object.defineProperty(globalThis, 'PCore', originalPCore);
    else Reflect.deleteProperty(globalThis, 'PCore');
    if (originalLoadMashup) Object.defineProperty(globalThis, 'myLoadMashup', originalLoadMashup);
    else Reflect.deleteProperty(globalThis, 'myLoadMashup');
  });

  async function renderMciFlow() {
    const view = render(
      <MemoryRouter initialEntries={['/registration']}>
        <Registration journeyName='registration' />
        <CurrentPath />
      </MemoryRouter>
    );
    expect(sdkReadyListener).toEqual(expect.any(Function));
    act(() => sdkReadyListener!(new Event('SdkConstellationReady')));
    expect(myLoadMashup).toHaveBeenCalledTimes(1);
    expect(myLoadMashup).toHaveBeenCalledWith('pega-root', false);
    expect(onPCoreReady).toHaveBeenCalledTimes(1);
    await act(async () => {
      await onPCoreReady.mock.calls[0][0]({});
    });
    return view;
  }

  function showTimeout() {
    act(() => (initTimeout as jest.Mock).mock.calls[0][0](true));
  }

  function expectNoCaseAccess() {
    expect(createCase).not.toHaveBeenCalled();
    expect(getDataAsync).not.toHaveBeenCalled();
    expect(getStore).not.toHaveBeenCalled();
    expect(getPageDataAsync).toHaveBeenCalledTimes(1);
    expect(getPageDataAsync).toHaveBeenCalledWith('D_ShutterLookup', 'root', { FeatureID: 'HICBC', FeatureType: 'Service' });
  }

  it('renders the shutter instead of MCI without creating a case when the service is shuttered', async () => {
    getPageDataAsync.mockResolvedValue({ Shuttered: true });
    await renderMciFlow();

    expect(screen.getByRole('heading', { name: 'Service shuttered' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Cannot access account' })).not.toBeInTheDocument();
    expectNoCaseAccess();
  });

  it('initializes the timeout before the MCI early return and renders MCI when not shuttered', async () => {
    await renderMciFlow();

    expect(screen.getByRole('heading', { name: 'Cannot access account' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Service shuttered' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Current path')).toHaveTextContent('/cannot-access-account');
    expect(initTimeout).toHaveBeenCalledTimes(1);
    expect(initTimeout).toHaveBeenCalledWith(expect.any(Function), null, true, false);
    expect((initTimeout as jest.Mock).mock.invocationCallOrder[0]).toBeLessThan(
      (checkAuthAndRedirectByActionType as jest.Mock).mock.invocationCallOrder[0]
    );
    expectNoCaseAccess();
  });

  it('fails open to MCI when the shutter lookup rejects', async () => {
    const error = new Error('Shutter lookup unavailable');
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    getPageDataAsync.mockRejectedValue(error);
    await renderMciFlow();

    expect(screen.getByRole('heading', { name: 'Cannot access account' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Service shuttered' })).not.toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(error);
    expectNoCaseAccess();
  });

  it('resets the MCI timer on pointer and keyboard activity without requesting case data', async () => {
    await renderMciFlow();

    fireEvent.pointerDown(document);
    fireEvent.keyDown(document, { key: 'Tab' });

    expect(staySignedIn).toHaveBeenCalledTimes(2);
    expect(staySignedIn).toHaveBeenNthCalledWith(1, expect.any(Function), null, null, true, false);
    expect(staySignedIn).toHaveBeenNthCalledWith(2, expect.any(Function), null, null, true, false);
    expectNoCaseAccess();
  });

  it('shows the timeout popup and stays signed in without using the inaccessible case data API', async () => {
    await renderMciFlow();
    expect(screen.getByLabelText('Timeout visible')).toHaveTextContent('false');
    showTimeout();
    expect(screen.getByRole('dialog', { name: 'Session timeout' })).toBeInTheDocument();
    expect(screen.getByLabelText('Timeout visible')).toHaveTextContent('true');

    fireEvent.pointerDown(document);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(staySignedIn).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Stay signed in' }));

    expect(staySignedIn).toHaveBeenCalledTimes(1);
    expect(staySignedIn).toHaveBeenCalledWith(expect.any(Function), null, null, false, true, false, {
      CaseType: 'HMRC-HICBC-Work-Registration'
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(staySignedIn).toHaveBeenLastCalledWith(expect.any(Function), null, null, true, false);
    expectNoCaseAccess();
  });

  it.each([
    ['Sign out', false],
    ['Automatic sign out', true]
  ])('uses triggerLogout for %s', async (buttonName, automatic) => {
    await renderMciFlow();
    showTimeout();
    fireEvent.click(screen.getByRole('button', { name: buttonName as string }));

    expect(triggerLogout).toHaveBeenCalledTimes(1);
    if (automatic) expect(triggerLogout).toHaveBeenCalledWith(expect.any(Function), true);
    else expect(triggerLogout).toHaveBeenCalledWith(expect.any(Function));
    expectNoCaseAccess();
  });

  it('clears the timer and removes MCI activity listeners on unmount', async () => {
    const { unmount } = await renderMciFlow();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(staySignedIn).toHaveBeenCalledTimes(1);

    unmount();
    expect(clearTimer).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(document);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(staySignedIn).toHaveBeenCalledTimes(1);
  });
});
