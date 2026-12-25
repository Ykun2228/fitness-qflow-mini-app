import React, { useState, useEffect, useContext } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
import request from '@/utils/request';
import PreviewImage from '@/components/PreviewImage';
import AuthImage from '@/components/AuthImage';
import Context from './Context';
import './index.css';
import { uploadIcon } from './Icons';
import { uploadListStyle, uploadRootStyle, uploadTriggerStyle } from './uploadLayout';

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

  const applyChosenImages = (tempFiles, tempFilePaths) => {
    const paths = tempFilePaths || tempFiles?.map((f) => f.tempFilePath || f.path).filter(Boolean) || [];
    const maxNum = inputConfig?.maxUploadNum ?? 1;
    const current = props.value?.value?.length || 0;
    if (current + paths.length > maxNum) {
      Taro.showToast({
        title: '最多上传 ' + maxNum + ' 个',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    const files = tempFiles || paths.map((p) => ({ tempFilePath: p, size: 0 }));
    let shouldUpload = true;
    files.forEach((file) => {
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
    paths.forEach((filePath) => {
      upload({ filePath });
    });
  };

  const onPickFail = (err) => {
    const msg = err?.errMsg || '';
    if (msg.includes('cancel')) {
      return;
    }
    Taro.showToast({
      title: msg || '无法选择图片',
      icon: 'none',
      duration: 2500
    });
  };

  const chooseImage = (e) => {
    e?.stopPropagation?.();
    if (readonly) {
      Taro.showToast({ title: '当前为只读，无法上传', icon: 'none', duration: 2000 });
      return;
    }
    const getPlatformInfo = () => {
      try {
        const info = Taro.getSystemInfoSync();
        const platform = (info.platform || '').toLowerCase();
        const system = (info.system || '').toLowerCase();
        const isAndroid =
          platform === 'android' ||
          system.indexOf('android') >= 0 ||
          system.indexOf('harmony') >= 0 ||
          platform === 'ohos';
        return { isAndroid };
      } catch (e) {
        return { isAndroid: false };
      }
    };
    const { isAndroid } = getPlatformInfo();
    const sourceType = inputConfig?.enableTakePhoto
      ? ['camera']
      : isAndroid
        ? ['camera']
        : ['album', 'camera'];
    const maxNum = Math.max(1, inputConfig?.maxUploadNum ?? 1);
    const current = props.value?.value?.length || 0;
    const count = Math.max(1, maxNum - current);

    const avoidChooseMedia = isAndroid;

    const chooseImageOpts = {
      count,
      sizeType: ['compressed'],
      sourceType,
      success: (res) => applyChosenImages(res.tempFiles, res.tempFilePaths),
      fail: onPickFail
    };

  // 企微安卓：禁止 chooseMedia（含 mixed mode 报错）
    if (avoidChooseMedia) {
      Taro.chooseImage(chooseImageOpts);
      return;
    }

    if (typeof Taro.chooseMedia === 'function') {
      Taro.chooseMedia({
        count,
        mediaType: ['image'],
        sizeType: ['compressed'],
        sourceType,
        success: (res) => applyChosenImages(res.tempFiles, res.tempFiles?.map((f) => f.tempFilePath)),
        fail: onPickFail
      });
      return;
    }

    Taro.chooseImage(chooseImageOpts);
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

  return (
    <View style={uploadRootStyle}>
      <View style={uploadListStyle}>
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
      <View style={uploadTriggerStyle} onClick={chooseImage} catchMove>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
    </View>
  );
}
