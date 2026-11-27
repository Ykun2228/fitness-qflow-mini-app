import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import { API_HOST } from './config/qflow';
import { loginWithWeCom } from './utils/wecomLogin';
import './app.scss';

const taroEnv = process.env.TARO_ENV;
if (taroEnv === 'dd') {
  Object.assign(global, {
    Array: Array,
    Date: Date,
    Error: Error,
    Function: Function,
    Math: Math,
    Object: Object,
    RegExp: RegExp,
    String: String,
    TypeError: TypeError,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    setInterval: setInterval,
    clearInterval: clearInterval
  });
}

function App({ children }) {
  useLaunch(() => {
    console.log('QFlow launched.');
  });

  Taro.useDidShow((config) => {
    // tt.login({
    //   success(res) {
    //     if (res.code) {
    //       console.log('获取临时登录凭证 code 成功:', res.code);
    //       request.post('/qflow/auth/getApiToken', {
    //         customCode: res.code,
    //         enterpriseCode: 'qflow',
    //         customType: 'feishu'
    //       }).then((a) => {
    //         console.log(a);
    //         request.setToken(a.data.data);
    //
    //       });
    //     } else {
    //       console.log('登录失败！' + res.errMsg);
    //     }
    //   },
    //   fail(err) {
    //     console.error(222, err);
    //   }
    // });
    if (process.env.USE_SUBPACKAGE) {
      utils.useSubPackage(true);
    }
    if (config?.host) {
      request.setHost(config.host);
    } else if (config?.env) {
      request.setEnv(config.env);
    } else {
      request.setHost(API_HOST);
    }
    if (config?.token) {
      request.setToken(config.token);
    } else if (process.env.NODE_ENV !== 'development') {
      loginWithWeCom().catch((err) => {
        Taro.showToast({ title: err?.message || '登录失败', icon: 'none', duration: 3000 });
      });
    }
    if (config.pathPrefix) {
      utils.setPathPrefix(config.pathPrefix);
    }
  });

  return children;
}

export default App;
