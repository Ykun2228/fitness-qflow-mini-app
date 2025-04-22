import React, { useState, useEffect, useContext } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';
import PreviewImage from '@/components/PreviewImage';
import AuthImage from '@/components/AuthImage';
import Context from './Context';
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
    readonly,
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
  const context = useContext(Context);

  const upload = async (file) => {
    setUploadingFiles([...uploadingFiles, file]);

    file.status = 'loading';

    const formData = {};
    if (context?.remoteOptionContext?.flowCode) {
      formData.flowCode = context?.remoteOptionContext?.flowCode;
    }

    request
      .uploadFile('/qflow/file/upload', file.filePath, 'file', {
        formData: formData,
        header: {
          'Content-Type': 'multipart/form-data'
        }
      })
      .then((response) => {
        // setUploadingFiles(uploadingFiles.filter((item) => item !== file));

        const data = JSON.parse(response.data);
        if (data.status === 0) {
          file.fileKey = data.data;
          file.status = 'loaded';

          let newData = [
            {
              name: data.data,
              path: data.data
            }
          ];
          if (props.value?.value?.length > 0) {
            newData = newData.concat(props.value?.value);
          }

          props.onChange({
            dataType: 'array',
            useType: 'link',
            value: newData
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
    if (readonly) {
      return;
    }
    Taro.chooseImage({
      count: inputConfig?.maxUploadNum ?? 1,
      sizeType: ['compressed'],
      sourceType: inputConfig?.onlyCameraUpload ? ['camera'] : ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths;
        if (props.value?.value?.length + res.tempFilePaths.length > inputConfig?.maxUploadNum) {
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
    const updatedUrls = props.value?.value?.filter((url) => url.path !== key);
    props.onChange({
      dataType: 'array',
      useType: 'link',
      value: updatedUrls
    });
    setUploadingFiles(uploadingFiles.filter((item) => item !== file));
  };

  return (
    <View>
      <View style={{ marginTop: '-66rpx', float: 'right', padding: '20rpx' }} onClick={chooseImage}>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
      <View style={{ display: 'flex', flexWrap: 'wrap' }}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            <PreviewImage className="uploading-file-target" mode="aspectFit" src={file.filePath} />
            {file.status === 'loading' && (
              <View
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 1,
                  background: 'rgba(0, 0, 0, 0.5)',
                  fontSize: '24rpx',
                  color: 'white',
                  lineHeight: '80rpx',
                  textAlign: 'center'
                }}
              >
                上传中...
              </View>
            )}
            <View className="uploading-file-remove" onClick={() => onRemove(file, file.fileKey)}>
              &times;
            </View>
          </View>
        ))}
        {props.value?.value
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
