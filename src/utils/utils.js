import Taro from '@tarojs/taro';

function isFullScreenFn() {
  const systemInfo = Taro.getSystemInfoSync();
  const { screenHeight, screenWidth, model } = systemInfo;
  const aspectRatio = screenHeight / screenWidth;
  const isFullScreenDevice = aspectRatio > 1.8;

  return isFullScreenDevice;
}
const isFullScreen = isFullScreenFn();

export default {
  isFullScreen
};
