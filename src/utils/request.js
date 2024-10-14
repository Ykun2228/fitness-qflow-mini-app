import Taro from '@tarojs/taro';

// const HOST = 'http://localhost:3000';
const HOST = 'https://beta.kuaiflow.com';

const header = {
  'Content-Type': 'application/json',
  Cookie: 'qToken=95c1fbf2-f6ef-4c4c-93b3-e2a804c61bbd'
};

const sendRequest = (options) => {
  if (options?.showLoading) {
    Taro.showToast({
      title: '加载中...',
      icon: 'loading',
      duration: 1e6
    });
  }
  return Taro.request(options)
    .then((res) => {
      if (res?.data?.code === 401) {
        Taro.showToast({
          title: '未登陆，请退出重试',
          icon: 'error',
          duration: 1e6
        });
        return;
      }
      if (options?.showLoading) {
        Taro.hideToast();
      }
      if (res?.data?.status !== 0) {
        throw Error(res?.data?.msg);
      }
      return res;
    })
    .finally((e) => {
      if (options?.showLoading) {
        Taro.hideToast();
      }
    });
};

const request = {
  setToken(token) {
    header.Cookie = 'qToken=' + token;
  },

  getFullUrl(url) {
    if (url.indexOf('/') === 0) {
      url = HOST + url;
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
      data: data,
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
