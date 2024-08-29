import Taro from '@tarojs/taro';

const header = {
  'Content-Type': 'application/json',
  Cookie:
    'SQLiteManager_currentLangue=2; sbjs_migrations=1418474375998%3D1; sbjs_current_add=fd%3D2024-07-29%2007%3A06%3A35%7C%7C%7Cep%3Dhttp%3A%2F%2Flocalhost%3A8000%2FWordPress%2F60-2%2F%7C%7C%7Crf%3Dhttp%3A%2F%2Flocalhost%3A8000%2FWordPress%2Fwp-admin%2Fedit.php%3Fpost_type%3Dpage; sbjs_first_add=fd%3D2024-07-29%2007%3A06%3A35%7C%7C%7Cep%3Dhttp%3A%2F%2Flocalhost%3A8000%2FWordPress%2F60-2%2F%7C%7C%7Crf%3Dhttp%3A%2F%2Flocalhost%3A8000%2FWordPress%2Fwp-admin%2Fedit.php%3Fpost_type%3Dpage; sbjs_current=typ%3Dtypein%7C%7C%7Csrc%3D%28direct%29%7C%7C%7Cmdm%3D%28none%29%7C%7C%7Ccmp%3D%28none%29%7C%7C%7Ccnt%3D%28none%29%7C%7C%7Ctrm%3D%28none%29%7C%7C%7Cid%3D%28none%29%7C%7C%7Cplt%3D%28none%29%7C%7C%7Cfmt%3D%28none%29%7C%7C%7Ctct%3D%28none%29; sbjs_first=typ%3Dtypein%7C%7C%7Csrc%3D%28direct%29%7C%7C%7Cmdm%3D%28none%29%7C%7C%7Ccmp%3D%28none%29%7C%7C%7Ccnt%3D%28none%29%7C%7C%7Ctrm%3D%28none%29%7C%7C%7Cid%3D%28none%29%7C%7C%7Cplt%3D%28none%29%7C%7C%7Cfmt%3D%28none%29%7C%7C%7Ctct%3D%28none%29; sbjs_udata=vst%3D1%7C%7C%7Cuip%3D%28none%29%7C%7C%7Cuag%3DMozilla%2F5.0%20%28Macintosh%3B%20Intel%20Mac%20OS%20X%2010_15_7%29%20AppleWebKit%2F537.36%20%28KHTML%2C%20like%20Gecko%29%20Chrome%2F126.0.0.0%20Safari%2F537.36; qtoken=cec4b584-6e9f-4339-a0a4-3f7e9028e9aa'
};

const request = {
  get(url, params, options) {
    if (url.indexOf('/') === 0) {
      url = 'http://localhost:3000' + url;
    }
    return Taro.request({
      url,
      method: 'GET',
      data: params,
      header: header,
      ...options
    });
  },
  post(url, data, options) {
    if (url.indexOf('/') === 0) {
      url = 'http://localhost:3000' + url;
    }
    return Taro.request({
      url,
      method: 'POST',
      data: data,
      header: header,
      ...options
    });
  }
};

export default request;
