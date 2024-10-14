import Taro from '@tarojs/taro';

let pathPrefix = '';

function setPathPrefix(prefix) {
  pathPrefix = prefix;
}

function wrapPath(path) {
  return `${pathPrefix}${path}`;
}

function isFullScreenFn() {
  const systemInfo = Taro.getSystemInfoSync();
  const { screenHeight, screenWidth, model } = systemInfo;
  const aspectRatio = screenHeight / screenWidth;
  const isFullScreenDevice = aspectRatio > 1.8;

  return isFullScreenDevice;
}
const isFullScreen = isFullScreenFn();

export default {
  isFullScreen,
  setPathPrefix,
  wrapPath
};
