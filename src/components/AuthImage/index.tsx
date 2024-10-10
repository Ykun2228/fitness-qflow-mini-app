import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';

export default function AuthImage(props) {
  const [tempKey, setTempKey] = useState('');

  useEffect(() => {
    if (props.fileKey) {
      request.get('/qflow/order/file/temp/auth/key', { fileKey: props.fileKey, orderId: '123' }).then((res) => {
        setTempKey(res.data.data);
      });
    } else {
      setTempKey('');
    }
  }, [props.fileKey]);

  return tempKey ? (
    <Image style={{ width: 40, height: 40 }} src={'/qflow/file/temp/auth/download?fileKey=' + tempKey} />
  ) : null;
}
