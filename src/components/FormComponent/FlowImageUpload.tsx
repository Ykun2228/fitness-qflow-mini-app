import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';
import AuthImage from '@/components/AuthImage';
import './index.css';

const uploadIcon =
  'data:image/png;base64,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';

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

  return (
    <View style={{ display: 'flex', flexWrap: 'wrap' }}>
      {uploadingFiles.map((file, index) => (
        <View key={file.fileKey} className="uploading-file">
          <Image className="uploading-file-target" mode="aspectFit" src={file.filePath} />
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
      <View className="uploaded-file">
        <Image className="qf-upload-button" src={uploadIcon} onClick={chooseImage} />
      </View>
    </View>
  );
}
