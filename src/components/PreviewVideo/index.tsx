import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';

export default function PreviewVideo(props) {
  const { src, poster } = props;
  const [controlsVisible, setControlsVisible] = useState(false);
  const [id, setId] = useState(Math.random().toString());
  const [isOpen, setIsOpen] = useState(false);
  const isDingTalk = Taro.getEnv && Taro.getEnv() === 'dd';
  const isWeapp = Taro.getEnv && Taro.getEnv() === Taro.ENV_TYPE.WEAPP;

  const handleClick = () => {
    if (src) {
      if (isDingTalk) {
        setIsOpen(true);
      } else {
        const videoContext = Taro.createVideoContext(id);
        videoContext.requestFullScreen();
      }
    }
  };

  const onFullScreenChange = (e) => {
    if (!isDingTalk) {
      const videoContext = Taro.createVideoContext(id);
      if (e.detail.fullScreen) {
        setControlsVisible(true);
        videoContext.play();
      } else {
        setControlsVisible(false);
        videoContext.pause();
      }
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  return src ? (
    <>
      <View style={{ width: '100%', height: '100%' }}>
        <Video
          controls={controlsVisible}
          autoplay={false}
          showFullscreenBtn={false}
          showCenterPlayBtn
          autoPauseIfNavigate
          objectFit={'contain'}
          enableNative={!!isWeapp}
          poster={poster || ''}
          onFullScreenChange={onFullScreenChange}
          {...props}
          id={id}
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

      {isDingTalk && isOpen && (
        <View
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            zIndex: 999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <View
            style={{
              width: '100%',
              height: '90%',
              position: 'relative'
            }}
          >
            <Video
              controls={true}
              autoplay={true}
              showFullscreenBtn={false}
              autoPauseIfNavigate
              objectFit={'contain'}
              enableNative={!!isWeapp}
              poster={poster || ''}
              style={{ width: '100%', height: '100%' }}
              {...props}
              id={`${id}-fullscreen`}
            />
          </View>
          <View
            onClick={handleClose}
            style={{
              position: 'absolute',
              top: '5px',
              right: '20px',
              width: '30px',
              height: '30px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              borderRadius: '50%',
              color: '#fff',
              fontSize: '20px',
              textAlign: 'center',
              lineHeight: '27px',
              cursor: 'pointer',
              zIndex: 100
            }}
          >
            ×
          </View>
        </View>
      )}
    </>
  ) : null;
}
