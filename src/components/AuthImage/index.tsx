import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';

export default function AuthImage(props) {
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

  const imageUrl = tempKey ? request.getFullUrl('/qflow/file/temp/auth/download?fileKey=' + tempKey) : '';

  const handleImageClick = () => {
    if (imageUrl) {
      Taro.previewImage({
        current: imageUrl,
        urls: [imageUrl]
      });
    }
  };

  return imageUrl ? <Image onClick={handleImageClick} {...props} src={imageUrl} /> : null;
}
