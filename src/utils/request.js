import Taro from '@tarojs/taro';

const header = {
  'Content-Type': 'application/json',
  Cookie:
    'qtoken=03814c12-8d84-44fd-a63a-0f4b190540e6'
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
