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
        token: 'c87811db-1588-4596-9d9b-d79aacb3dd67',
        env: 'beta'
      };
    }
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
