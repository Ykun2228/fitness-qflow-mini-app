import React, { useState, useEffect, useContext } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image, Video } from '@tarojs/components';
import request from '@/utils/request';
import PreviewVideo from '@/components/PreviewVideo';
import AuthVideo from '@/components/AuthVideo';
import Context from './Context';
import './index.css';
import { uploadIcon } from './Icons';
import { uploadListStyle, uploadRootStyle, uploadTriggerStyle } from './uploadLayout';

export default function FlowVideoUpload(props) {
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

  const removeUploading = (target) => {
    setUploadingFiles((prev) => prev.filter((item) => item !== target));
  };

  const upload = async (file) => {
    setUploadingFiles((prev) => [...prev, file]);
    file.status = 'loading';

    const formData = {};
    if (context?.remoteOptionContext?.flowCode) {
      formData.flowCode = context?.remoteOptionContext?.flowCode;
    }

    request
      .uploadFile('/qflow/file/upload', file.filePath, 'file', { formData })
      .then((response) => {
        const data = request.parseUploadResponseBody(response.data);

        file.fileKey = data.data;
        file.status = 'loaded';
        removeUploading(file);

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
      })
      .catch((e) => {
        removeUploading(file);
        Taro.showToast({
          title: e?.message || '上传出错',
          icon: 'none',
          duration: 2000
        });
      });
  };

  const resolveVideoSourceType = () => {
    if (inputConfig?.enableTakePhoto) {
      return ['camera'];
    }
    try {
      const info = Taro.getSystemInfoSync();
      const platform = (info.platform || '').toLowerCase();
      const system = (info.system || '').toLowerCase();
      const isAndroid =
        platform === 'android' ||
        system.indexOf('android') >= 0 ||
        system.indexOf('harmony') >= 0 ||
        platform === 'ohos';
      return isAndroid ? ['camera'] : ['album', 'camera'];
    } catch (e) {
      return ['album', 'camera'];
    }
  };

  const chooseVideo = () => {
    if (readonly) {
      return;
    }
    Taro.chooseVideo({
      sizeType: ['compressed'],
      sourceType: resolveVideoSourceType(),
      success: (res) => {
        const tempFilePath = res.tempFilePath;
        if (props.value?.value?.length + 1 >= inputConfig?.maxUploadNum) {
          Taro.showToast({
            title: '最多上传 ' + (inputConfig?.maxUploadNum ?? 1) + '个',
            icon: 'none',
            duration: 2000
          });
          return;
        }

        let shouldUpload = true;
        if (inputConfig?.maxUploadSize > 0 && res.size / 1024 / 1024 > inputConfig?.maxUploadSize) {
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

        upload({
          filePath: tempFilePath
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
    setUploadingFiles((prev) => prev.filter((item) => item !== file));
  };

  const handleClick = (key) => {
    const videoContext = Taro.createVideoContext(key);
    videoContext.requestFullScreen({ direction: 0 });
  };

  return (
    <View style={uploadRootStyle}>
      <View style={uploadListStyle}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            <PreviewVideo id={file.fileKey} className="uploading-file-target" src={file.filePath} />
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
              <AuthVideo className="uploading-file-target" fileKey={url.path} />
              <View className="uploading-file-remove" onClick={() => onRemove(url, url.path)}>
                &times;
              </View>
            </View>
          ))}
      </View>
      <View style={uploadTriggerStyle} onClick={chooseVideo} catchMove>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
    </View>
  );
}
