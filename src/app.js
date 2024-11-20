import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import './app.scss';

function App({ children }) {
  useLaunch(() => {
    console.log('QFlow launched.');
  });

  Taro.useDidShow((config) => {
    if (process.env.NODE_ENV === 'development') {
      config = {
        token: '3bfd245c-2fe7-4b5e-a635-0bde495a9213',
        env: 'beta'
      };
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
