'use client';
import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import Request from '@/utils/request';

export default function FlowVideoUpload(props) {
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

      // message.success('上传成功');
    } catch (error) {
      console.error(error);
      onError(error);
      // message.error('上传失败');
    }
  };

  const uploadProps = {
    name: 'file',
    maxCount: 2,
    action: '/qflow/file/upload',
    listType: 'picture',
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
      url: '/qflow/file/download?fileKey=' + url,
      thumbUrl: '/qflow/file/download?fileKey=' + url
    }));
  }

  const chooseVideo = () => {
    Taro.chooseVideo({
      maxDuration: 60,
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

  const uploadFile = (filePath) => {
    Taro.uploadFile({
      url: 'https://example.com/upload', // 替换为你自己的上传接口地址
      filePath: filePath,
      name: 'file',
      formData: {
        user: 'test' // 你可以在这里添加其他的表单数据
      },
      success: (res) => {
        if (res.statusCode === 200) {
          // 上传成功
          console.log('上传成功', res.data);
        } else {
          // 上传失败
          console.log('上传失败', res.statusCode);
        }
      },
      fail: (err) => {
        console.error('上传失败', err);
      }
    });
  };

  return (
    <View style={{ display: 'flex', flexWrap: 'wrap' }}>
      <View className="qf-upload-button">
        <Button
          className="qf-upload-button"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={chooseVideo}>
          <Image
            style={{ width: 40, height: 40, opacity: 0.5 }}
            src="data:image/png;base64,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"
          />
        </Button>
      </View>
    </View>
  );
}
