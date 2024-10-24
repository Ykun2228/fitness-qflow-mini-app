import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import './app.scss';

function App({ children }) {
  useLaunch(() => {
    console.log('QFlow launched.');
  });

  Taro.useDidShow((config) => {
    // config = {
    //   token: '0b6fff38-2d8a-4a17-a3d8-b5903c1c1c97',
    //   env: 'beta'
    // }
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
