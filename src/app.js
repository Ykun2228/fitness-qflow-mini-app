import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import './app.scss';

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
        token: '12de7d76-e2e3-4b16-ac81-f6a719adf1f8',
        env: 'beta',
        platform: 'dd'
      };
    }
    config = {
        token: '12de7d76-e2e3-4b16-ac81-f6a719adf1f8',
        env: 'beta',
        platform: 'dd'
      };
    console.log(config);
    if (process.env.USE_SUBPACKAGE) {
      utils.useSubPackage(true);
    }
    if (config.env) {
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
