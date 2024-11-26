import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';

export default function PreviewVideo(props) {
  const { src } = props;
  const [controlsVisible, setControlsVisible] = useState(false);

  const handleClick = () => {
    if (src) {
      const videoContext = Taro.createVideoContext(src);
      console.log(videoContext);
      videoContext.requestFullScreen({ direction: 0 });
    }
  };

  const onFullScreenChange = (e) => {
    const videoContext = Taro.createVideoContext(src);
    if (e.detail.fullScreen) {
      setControlsVisible(true);
      videoContext.play();
    } else {
      setControlsVisible(false);
      videoContext.pause();
    }
  };

  return src ? (
    <View style={{ width: '100%', height: '100%' }}>
      <Video
        controls={controlsVisible}
        autoplay={false}
        showFullscreenBtn={true}
        autoPauseIfNavigate
        objectFit={'contain'}
        onFullScreenChange={onFullScreenChange}
        {...props}
        id={src}
      />
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1
        }}
        onClick={handleClick}
      />
    </View>
  ) : null;
}
