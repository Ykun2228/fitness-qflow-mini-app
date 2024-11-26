import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import PreviewVideo from '@/components/PreviewVideo';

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

  return videoUrl ? <PreviewVideo src={videoUrl} {...props} /> : null;
}
