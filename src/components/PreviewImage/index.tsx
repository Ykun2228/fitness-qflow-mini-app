import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';

export default function PreviewImage(props) {
  const { src } = props;

  const handleImageClick = () => {
    if (src) {
      Taro.previewImage({
        current: src,
        urls: [src]
      });
    }
  };

  return src ? <Image onClick={handleImageClick} {...props} src={src} /> : null;
}
