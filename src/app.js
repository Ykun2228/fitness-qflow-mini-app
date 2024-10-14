import Taro, { useLaunch } from '@tarojs/taro';
import request from './utils/request';
import utils from './utils/utils';
import './app.scss';

function App({ children }) {
  useLaunch(() => {
    console.log('App launched.');
  });

  Taro.useDidShow((config) => {
    console.log('App is shown.', a);
    request.setToken(config.token);
    utils.setPathPrefix(config, pathPrefix);
  });

  return children;
}

export default App;
