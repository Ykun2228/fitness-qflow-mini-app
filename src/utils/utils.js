import Taro from '@tarojs/taro';

let useSub = false;
let pathPrefix = '';

function setPathPrefix(prefix) {
  pathPrefix = prefix;
}

function useSubPackage(use) {
  useSub = use;
}

function wrapPath(path) {
  if (useSub) {
    path = path.replace('/pages/', '/pages/subs/');
  }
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
  useSubPackage,
  wrapPath
};
