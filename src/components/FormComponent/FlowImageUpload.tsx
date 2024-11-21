import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';
import AuthImage from '@/components/AuthImage';
import './index.css';
import { uploadIcon } from './Icons';

export default function FlowImageUpload(props) {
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
  const [uploadingFiles, setUploadingFiles] = useState([]);

  const upload = async (file) => {
    setUploadingFiles([...uploadingFiles, file]);
    request
      .uploadFile('/qflow/file/upload', file.filePath, 'file', {
        header: {
          'Content-Type': 'multipart/form-data'
        }
      })
      .then((response) => {
        // setUploadingFiles(uploadingFiles.filter((item) => item !== file));

        const data = JSON.parse(response.data);
        if (data.status === 0) {
          file.fileKey = data.data;

          let newData = [
            {
              name: data.data,
              path: data.data
            }
          ];
          if (props.value?.urls?.length > 0) {
            newData = newData.concat(props.value?.urls);
          }

          props.onChange({
            urls: newData
          });
        }
      })
      .catch(() => {
        setUploadingFiles(uploadingFiles.filter((item) => item !== file));
        Taro.showToast({
          title: '上传出错',
          icon: 'none',
          duration: 2000
        });
      });
  };

  const chooseImage = () => {
    Taro.chooseImage({
      count: inputConfig?.maxUploadNum ?? 1,
      sizeType: ['compressed'],
      sourceType: inputConfig?.onlyCameraUpload ? ['camera'] : ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths;
        if (props.value?.urls?.length + res.tempFilePaths.length > inputConfig?.maxUploadNum) {
          Taro.showToast({
            title: '最多上传 ' + (inputConfig?.maxUploadNum || 1) + '个',
            icon: 'none',
            duration: 2000
          });
          return;
        }

        const tempFiles = res.tempFiles;
        let shouldUpload = true;
        tempFiles.forEach((file) => {
          if (inputConfig?.maxUploadSize > 0 && file.size / 1024 / 1024 > inputConfig?.maxUploadSize) {
            shouldUpload = false;
            Taro.showToast({
              title: '文件必须小于 ' + inputConfig?.maxUploadSize + 'MB',
              icon: 'none',
              duration: 2000
            });
          }
        });
        if (!shouldUpload) {
          return;
        }

        tempFilePaths.forEach((filePath) => {
          upload({
            filePath: filePath
          });
        });
      }
    });
  };

  const onRemove = (file, key) => {
    const updatedUrls = props.value?.urls?.filter((url) => url.path !== key);
    props.onChange({
      urls: updatedUrls
    });
    setUploadingFiles(uploadingFiles.filter((item) => item !== file));
  };

  const handleImageClick = (imageUrl) => {
    if (imageUrl) {
      Taro.previewImage({
        current: imageUrl,
        urls: [imageUrl]
      });
    }
  };

  return (
    <View>
      <View style={{ marginTop: '-66rpx', float: 'right', padding: '20rpx' }} onClick={chooseImage}>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
      <View style={{ display: 'flex', flexWrap: 'wrap' }}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            <Image
              className="uploading-file-target"
              mode="aspectFit"
              src={file.filePath}
              onClick={() => {
                handleImageClick(file.filePath);
              }}
            />
            <View className="uploading-file-remove" onClick={() => onRemove(file, file.fileKey)}>
              &times;
            </View>
          </View>
        ))}
        {props.value?.urls
          ?.filter((url) => !uploadingFiles?.find((f) => f.fileKey === url.path))
          .map((url, index) => (
            <View key={url.path} className="uploaded-file">
              <AuthImage className="uploading-file-target" mode="aspectFit" fileKey={url.path} />
              <View className="uploading-file-remove" onClick={() => onRemove(url, url.path)}>
                &times;
              </View>
            </View>
          ))}
      </View>
    </View>
  );
}
