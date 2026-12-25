import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import PreviewVideo from '@/components/PreviewVideo';

export default function AuthVideo(props) {
  const [playSrc, setPlaySrc] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!props.fileKey) {
      setPlaySrc('');
      return undefined;
    }

    request
      .get('/qflow/order/file/temp/auth/key', { fileKey: props.fileKey })
      .then((res) => {
        if (cancelled) {
          return;
        }
        const tempKey = res.data.data;
        const url = request.getFullUrl('/qflow/file/temp/auth/download?fileKey=' + tempKey);
        Taro.downloadFile({
          url,
          header: request.getAuthHeader(),
          success: (dl) => {
            if (cancelled) {
              return;
            }
            if (dl.statusCode >= 200 && dl.statusCode < 300 && dl.tempFilePath) {
              setPlaySrc(dl.tempFilePath);
            } else {
              setPlaySrc(url);
            }
          },
          fail: () => {
            if (!cancelled) {
              setPlaySrc(url);
            }
          }
        });
      })
      .catch(() => {
        if (!cancelled) {
          setPlaySrc('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [props.fileKey]);

  if (!playSrc) {
    return null;
  }

  const { fileKey, ...rest } = props;
  return <PreviewVideo src={playSrc} {...rest} />;
}