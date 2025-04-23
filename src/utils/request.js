import Taro from '@tarojs/taro';

const PROD_HOST = 'https://www.kuaiflow.com';
const BETA_HOST = 'https://beta.kuaiflow.com';
const DEV_HOST = 'http://localhost:3000';

let env = 'prod';
let host = PROD_HOST;

const taroEnv = process.env.TARO_ENV;
const header = {
  'Content-Type': 'application/json',
  Cookie: 'qToken='
};

const sendRequest = (options) => {
  if (options?.showLoading) {
    Taro.showLoading({
      title: '加载中...',
      icon: 'loading',
      duration: 5000
    });
  }
  return Taro.request(options)
    .then((res) => {
      if (res?.data?.code === 401) {
        Taro.showLoading({
          title: '未登陆，请退出重试',
          icon: 'error',
          duration: 5000
        });
        setTimeout(() => {
          Taro.hideLoading();
        }, 5000);
        return;
      }
      if (options?.showLoading) {
        try {
          // Taro.hideToast();
          Taro.hideLoading();
        } catch (e) {
          console.log(e);
        }
      }
      if (res?.data?.status !== 0) {
        throw Error(res?.data?.msg);
      }
      return res;
    })
    .finally((e) => {
      if (options?.showLoading) {
        // Taro.hideToast();
        try {
          // Taro.hideToast();
          Taro.hideLoading();
        } catch (e) {
          console.log(e);
        }
      }
    });
};

const request = {
  setHost(h) {
    host = h;
  },

  setEnv(e) {
    env = e;
    host = env === 'prod' ? PROD_HOST : env === 'beta' ? BETA_HOST : PROD_HOST;
    // host = '';
  },

  setToken(token) {
    header.Cookie = 'qToken=' + token;
    // header.qToken = token;
  },

  getFullUrl(url) {
    if (url && url.indexOf('/') === 0) {
      url = host + url;
    }
    return url;
  },
  getFileUrl(fileKey) {
    return request.getFullUrl('/qflow/file/download?fileKey=' + fileKey);
  },

  requestImageWithCookie: async (imageUrl) => {
    try {
      const response = await Taro.request({
        url: imageUrl,
        method: 'GET',
        header: header,
        responseType: 'arraybuffer'
      });

      const base64 = Taro.arrayBufferToBase64(response.data);

      return `data:image/jpeg;base64,${base64}`;
    } catch (error) {}
  },

  get(url, params, options) {
    url = request.getFullUrl(url);
    return sendRequest({
      url,
      method: 'GET',
      data: params,
      header: header,
      ...options
    });
  },
  post(url, data, options) {
    url = request.getFullUrl(url);
    return sendRequest({
      url,
      method: 'POST',
      data: taroEnv === 'dd' ? JSON.stringify(data) : data,
      header: header,
      ...options
    });
  },
  put(url, data, options) {
    url = request.getFullUrl(url);
    const newHeader = { ...header, ...options.header };
    const newOptions = { ...options };
    delete newOptions.header;

    return sendRequest({
      url,
      method: 'PUT',
      data: data,
      header: newHeader,
      ...newOptions
    });
  },
  uploadFile(url, filePath, name, options) {
    url = request.getFullUrl(url);
    const newHeader = { ...header, ...options?.header, method: 'PUT' };
    const newOptions = { ...options };
    delete newOptions.header;

    return Taro.uploadFile({
      url,
      filePath,
      name,
      header: newHeader,
      ...newOptions
    });
  }
};

export default request;
