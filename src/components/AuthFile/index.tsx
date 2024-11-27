import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';

export default function AuthFile(props) {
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

  const fileUrl = tempKey ? request.getFullUrl('/qflow/file/temp/auth/download?fileKey=' + tempKey) : '';
  const handleClick = () => {
    if (fileUrl) {
      Taro.openDocument({
        filePath: fileUrl,
        fileType: props.name.split('.').pop()
      });
    }
  };

  return fileUrl ? <View onClick={handleClick}>{props.name}</View> : null;
}
