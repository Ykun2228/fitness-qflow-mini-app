import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';

export default function AuthVideo(props) {
  const [tempKey, setTempKey] = useState('');
  const [controlsVisible, setControlsVisible] = useState(false);

  useEffect(() => {
    if (props.fileKey) {
      request.get('/qflow/order/file/temp/auth/key', { fileKey: props.fileKey }).then((res) => {
        setTempKey(res.data.data);
      });
    } else {
      setTempKey('');
    }
  }, [props.fileKey]);

  const videoUrl = tempKey ? request.getFullUrl('/qflow/file/temp/auth/download?fileKey=' + tempKey) : '';

  const handleClick = () => {
    if (videoUrl) {
      const videoContext = Taro.createVideoContext(props.fileKey);
      videoContext.requestFullScreen({ direction: 0 });
    }
  };

  return videoUrl ? (
    <View>
      <Video
        id={props.fileKey}
        controls={controlsVisible}
        autoplay={false}
        showFullscreenBtn={true}
        autoPauseIfNavigate
        objectFit={'contain'}
        onFullScreenChange={(e) => {
          const videoContext = Taro.createVideoContext(props.fileKey);

          if (e.detail.fullScreen) {
            setControlsVisible(true);
            videoContext.play();
          } else {
            setControlsVisible(false);
            videoContext.pause();
          }
        }}
        {...props}
        src={videoUrl}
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
