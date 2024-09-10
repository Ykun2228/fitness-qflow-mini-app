'use client';
import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button } from '@tarojs/components';
import Request from '@/utils/request';

export default function FlowFileUpload(props) {
  const {
    type,
    fieldId,
    name,
    title,
    desc,
    state,
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children
  } = props.config;

  const customRequest = async (options) => {
    const { onSuccess, onError, file, onProgress } = options;
    console.log(file);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await Request.put('/qflow/file/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.lengthComputable) {
            const percent = Math.floor((progressEvent.loaded / progressEvent.total) * 100);
            onProgress({ percent });
          }
        }
      });

      onSuccess(response.data);

      let newData = [
        {
          name: file.name,
          path: response.data.data
        }
      ];
      if (props.value?.urls?.length > 0) {
        newData = newData.concat(props.value?.urls);
      }
      props.onChange({
        urls: newData
      });
    } catch (error) {
      console.error(error);
      onError(error);
    }
  };

  const uploadProps = {
    name: 'file',
    maxCount: 2,
    action: '/qflow/file/upload',
    listType: 'text',
    customRequest: customRequest,
    defaultFileList: [],
    onRemove: (a) => {
      props.onChange({
        urls: props.value?.urls?.filter((url) => url !== a.reasponse?.data)
      });
    },
    onChange(info) {
      if (info.file.status === 'done') {
      } else if (info.file.status === 'error') {
      }
    }
  };

  if (props.value?.urls?.length > 0) {
    uploadProps.defaultFileList = props.value?.urls.map((url) => ({
      uid: '-1',
      name: '',
      status: 'done',
      url: '/qflow/file/download?fileKey=' + url.path,
      thumbUrl: '/qflow/file/download?fileKey=' + url.path
    }));
  }

  const chooseImage = () => {
    Taro.chooseImage({
      count: 1, // 最多可以选择的图片张数
      sizeType: ['compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: (res) => {
        const tempFilePaths = res.tempFilePaths;
        this.setState({
          imagePath: tempFilePaths[0]
        });
      }
    });
  };

  return (
    <View className="qf-upload-button">
      <Button onClick={chooseImage}>选择图片</Button>
    </View>
  );
}
