import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';

export default function AuthVideo(props) {
  const [tempKey, setTempKey] = useState('');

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

  const handleImageClick = () => {
    if (videoUrl && Taro.previewMedia) {
      Taro.previewMedia({
        current: videoUrl,
        urls: [videoUrl]
      });
    }
  };

  return videoUrl ? (
    <Video
      onClick={handleImageClick}
      controls={false}
      autoplay={false}
      showFullscreenBtn={true}
      objectFit={'contain'}
      {...props}
      src={videoUrl}
    />
  ) : null;
}
