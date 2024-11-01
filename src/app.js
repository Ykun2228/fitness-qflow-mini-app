import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import './app.scss';

function App({ children }) {
  useLaunch(() => {
    console.log('QFlow launched.');
  });

  Taro.useDidShow((config) => {
    config = {
      token: '590493d9-c658-4c5c-9066-53d18c4188b2',
      env: 'beta'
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
