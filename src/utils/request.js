import Taro from '@tarojs/taro';
import { API_HOST as CONFIG_PROD_HOST } from '../config/qflow';

const PROD_HOST = CONFIG_PROD_HOST;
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
    header.qToken = token;
  },

  getAuthHeader() {
    const h = { ...header };
    delete h['Content-Type'];
    delete h['content-type'];
    return h;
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
    if (params && Object.keys(params).length > 0) {
      const qs = Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&');
      if (qs) {
        url += url.includes('?') ? (url.endsWith('?') || url.endsWith('&') ? '' : '&') : '?';
        url += qs;
      }
    }
    return sendRequest({
      url,
      method: 'GET',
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
  parseUploadResponseBody(raw) {
    let body;
    try {
      body = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch (e) {
      throw new Error('上传响应异常');
    }
    const bizStatus = body?.status;
    const bizCode = body?.code;
    if (bizCode === 401 || bizStatus === 401) {
      throw new Error(body?.msg || '未登录，请退出重试');
    }
    if (bizStatus !== 0) {
      throw new Error(body?.msg || '上传失败');
    }
    return body;
  },

  uploadFile(url, filePath, name, options) {
    url = request.getFullUrl(url);
    const newOptions = { ...options };
    const extraHeader = newOptions.header || {};
    delete newOptions.header;
    const newHeader = { ...header, ...extraHeader };
    // 微信小程序 uploadFile 需由运行时设置 multipart boundary，勿手写 Content-Type
    delete newHeader['Content-Type'];
    delete newHeader['content-type'];

    return new Promise((resolve, reject) => {
      Taro.uploadFile({
        url,
        filePath,
        name,
        header: newHeader,
        ...newOptions,
        success: (res) => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`上传失败(HTTP ${res.statusCode})`));
            return;
          }
          try {
            request.parseUploadResponseBody(res.data);
            resolve(res);
          } catch (e) {
            reject(e);
          }
        },
        fail: (err) => {
          reject(new Error(err?.errMsg || '上传失败'));
        }
      });
    });
  }
};

export default request;
