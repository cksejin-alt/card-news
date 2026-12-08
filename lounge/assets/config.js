/* 라운지 설정 — 구글 시트(Apps Script 웹 앱) 주소를 넣으면 실제 저장, 비워 두면 가상 데이터 시안으로 동작 */
window.TC_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbwakfWMbE3EfkH_DJ_vWKIp8173_Y2PJZX13V2_iTB5UKs7Wz5fhW2aM0KxncYPcZRV/exec'
};
// 이 컴퓨터에서 시험할 때만: http://localhost:8812/?api=<주소> 로 다른 서버에 붙여 볼 수 있음
(function () {
  try {
    if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    const api = new URLSearchParams(location.search).get('api');
    if (api) window.TC_CONFIG.API_URL = api === 'demo' ? '' : api;   // ?api=demo 는 가상 데이터 시안
  } catch (e) { /* 무시 */ }
})();
