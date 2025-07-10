import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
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
    if (process.env.NODE_ENV === 'development') {
      config = {
        token: '208c6bd6-8d82-4771-9e03-67ca86c3e62d',
        env: 'beta',
        platform: 'dd'
      };
    }
    if (process.env.USE_SUBPACKAGE) {
      utils.useSubPackage(true);
    }
    if (config.host) {
      request.setHost(config.host);
    } else if (config.env) {
      request.setEnv(config.env);
    }
    if (config.token) {
      request.setToken(config.token);
    }
    if (config.pathPrefix) {
      utils.setPathPrefix(config.pathPrefix);
    }
  });

  return children;
}

export default App;
