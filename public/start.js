// A new visitor sees the landing page. Runs before the app's files are asked for; an inline script is blocked by the CSP.
if (
  document.documentElement.dataset.cloud === '1' &&
  (location.hash === '' || location.hash === '#/') &&
  !localStorage.getItem('wbbse8_account_v1') &&
  !matchMedia('(display-mode: standalone)').matches &&
  navigator.onLine
) {
  location.replace('/welcome/');
}
