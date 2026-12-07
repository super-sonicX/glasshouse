var assert = require('assert');
var matches = require('../server/lib/notifications').matchesEnergySaving;

// Action fields captured from the UK OLED65CX5LB, webOS 5.6.2.
function cxAlert() {
  return {
    alertAction: 'open',
    alertInfo: {
      sourceId: 'com.webos.service.pqcontroller',
      modal: true,
      onCloseAction: {
        serviceURI: 'luna://com.webos.service.pqcontroller/',
        serviceMethod: 'setNotificationResult',
        launchParams: { status: 'close', resetParam: { category: 'picture', keys: ['energySaving'] } }
      },
      onFailAction: {
        serviceURI: 'luna://com.webos.settingsservice/',
        serviceMethod: 'resetSystemSettings',
        launchParams: { category: 'picture', keys: ['energySaving'] }
      }
    }
  };
}

assert.strictEqual(matches(cxAlert()), true);
[
  function (a) { a.alertAction = 'close'; },
  function (a) { a.alertInfo.modal = false; },
  function (a) { a.alertInfo.sourceId = 'com.example.app'; },
  function (a) { delete a.alertInfo.onFailAction; },
  function (a) { delete a.alertInfo.onCloseAction.launchParams.resetParam; },
  function (a) { a.alertInfo.onCloseAction.serviceURI = 'luna://another.service/'; },
  function (a) { a.alertInfo.onCloseAction.serviceMethod = 'other'; },
  function (a) { a.alertInfo.onFailAction.serviceMethod = 'other'; },
  function (a) { a.alertInfo.onFailAction.serviceURI = 'luna://another.service/'; },
  function (a) { a.alertInfo.onCloseAction.launchParams.resetParam.keys = ['energySavingModified']; },
  function (a) { a.alertInfo.onFailAction.launchParams.category = 'sound'; },
  function (a) { a.alertInfo.onFailAction.launchParams.keys.push('contrast'); }
].forEach(function (change) {
  var alert = cxAlert();
  change(alert);
  assert.strictEqual(matches(alert), false, String(change));
});

var legacy = { alertAction: 'open', sourceId: 'com.webos.service.tvservice.noti',
  modal: 'true', params: '{"category":"picture","key":"energySaving"}' };
assert.strictEqual(matches(legacy), true);
legacy.params = '{"category":"picture","key":"contrast"}';
assert.strictEqual(matches(legacy), false);
