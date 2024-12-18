import React, { useState, useEffect, useContext } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';
import PreviewVideo from '@/components/PreviewVideo';
import AuthVideo from '@/components/AuthVideo';
import PreviewImage from '@/components/PreviewImage';
import AuthImage from '@/components/AuthImage';
import Context from './Context';
import './index.css';
import { uploadIcon } from './Icons';

export default function FlowMediaUpload(props) {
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
        const data = JSON.parse(response.data);
        if (data.status === 0) {
          file.fileKey = data.data;
          file.status = 'loaded';

          let newData = [
            {
              name: data.data,
              path: data.data,
              type: file.type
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

  const mediaType = [];
  if (inputConfig?.acceptTypes?.includes('image')) {
    mediaType.push('image');
  }
  if (inputConfig?.acceptTypes?.includes('video')) {
    mediaType.push('video');
  }
  const chooseMedia = () => {
    if (readonly) {
      return;
    }
    Taro.chooseMedia({
      sizeType: ['compressed'],
      mediaType: mediaType,
      sourceType: inputConfig?.onlyCameraUpload ? ['camera'] : ['album', 'camera'],
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (props.value?.urls?.length + tempFiles.length >= inputConfig?.maxUploadNum) {
          Taro.showToast({
            title: '最多上传 ' + (inputConfig?.maxUploadNum ?? 1) + '个',
            icon: 'none',
            duration: 2000
          });
          return;
        }

        let shouldUpload = true;
        let size = 0;
        tempFiles.forEach((file) => {
          size += file.size;
        });
        if (inputConfig?.maxUploadSize > 0 && size / 1024 / 1024 > inputConfig?.maxUploadSize) {
          shouldUpload = false;
          Taro.showToast({
            title: '文件必须小于 ' + inputConfig?.maxUploadSize + 'MB',
            icon: 'none',
            duration: 2000
          });
        }
        if (!shouldUpload) {
          return;
        }

        tempFiles.forEach((tempFile) => {
          upload({
            filePath: tempFile.tempFilePath,
            type: tempFile.type || tempFile.fileType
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
    <View>
      <View style={{ marginTop: '-66rpx', float: 'right', padding: '20rpx' }} onClick={chooseMedia}>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
      <View style={{ display: 'flex', flexWrap: 'wrap' }}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            {file.type === 'image' && (
              <PreviewImage
                id={file.fileKey}
                className="uploading-file-target"
                mode="aspectFit"
                src={file.filePath}
              />
            )}
            {file.type === 'video' && (
              <PreviewVideo
                id={file.fileKey}
                className="uploading-file-target"
                mode="aspectFit"
                src={file.filePath}
              />
            )}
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
        {props.value?.urls
          ?.filter((url) => !uploadingFiles?.find((f) => f.fileKey === url.path))
          .map((url, index) => (
            <View key={url.path} className="uploaded-file">
              {url.type === 'image' && (
                <AuthImage className="uploading-file-target" mode="aspectFit" fileKey={url.path} />
              )}
              {url.type === 'video' && (
                <AuthVideo className="uploading-file-target" mode="aspectFit" fileKey={url.path} />
              )}
              <View className="uploading-file-remove" onClick={() => onRemove(url, url.path)}>
                &times;
              </View>
            </View>
          ))}
      </View>
    </View>
  );
}
