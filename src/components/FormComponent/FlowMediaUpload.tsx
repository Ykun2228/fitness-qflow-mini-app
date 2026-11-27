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
import { uploadListStyle, uploadRootStyle, uploadTriggerStyle } from './uploadLayout';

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
            path: data.data,
            type: file.type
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

  const resolveMediaTypes = () => {
    const accept = inputConfig?.acceptTypes;
    const types = [];
    if (Array.isArray(accept)) {
      if (accept.includes('image')) {
        types.push('image');
      }
      if (accept.includes('video')) {
        types.push('video');
      }
    }
    if (types.length > 0) {
      return types;
    }
    // 未配置或与 PC 不一致时，图片/视频字段默认可选两种（避免 mediaType=[] 安卓无反应）
    return ['image', 'video'];
  };

  // 统一 sourceType
  const sourceType = inputConfig?.enableTakePhoto ? ['camera'] : ['album', 'camera'];

  const isAndroid = () => {
    try {
      return Taro.getSystemInfoSync().platform === 'android';
    } catch (e) {
      return false;
    }
  };

  // 校验上传数量和大小
  function checkUploadLimit(selectedFiles, alreadyFiles, inputConfig) {
    const alreadyCount = alreadyFiles?.length || 0;
    const selectCount = selectedFiles.length;
    if (alreadyCount + selectCount > (inputConfig?.maxUploadNum || 1)) {
      Taro.showToast({
        title: '最多上传 ' + (inputConfig?.maxUploadNum || 1) + '个',
        icon: 'none',
        duration: 2000
      });
      return false;
    }
    let totalSize = 0;
    selectedFiles.forEach((f) => {
      totalSize += f.size || 0;
    });
    if (inputConfig?.maxUploadSize > 0 && totalSize / 1024 / 1024 > inputConfig?.maxUploadSize) {
      Taro.showToast({
        title: '文件必须小于 ' + inputConfig?.maxUploadSize + 'MB',
        icon: 'none',
        duration: 2000
      });
      return false;
    }
    return true;
  }

  const pickImages = () => {
    const maxNum = inputConfig?.maxUploadNum || 1;
    const current = props.value?.value?.length || 0;
    const count = Math.max(1, maxNum - current);
    const runChoose = (chooser) =>
      chooser({
        count,
        sizeType: ['compressed'],
        sourceType,
        success: (res) => {
          const tempFiles = res.tempFiles || [];
          const paths = res.tempFilePaths || tempFiles.map((f) => f.tempFilePath || f.path);
          if (!checkUploadLimit(tempFiles.length ? tempFiles : paths.map((p) => ({ size: 0 })), props.value?.value, inputConfig)) {
            return;
          }
          paths.forEach((filePath) => upload({ filePath, type: 'image' }));
        },
        fail: onPickFail
      });
    if (typeof Taro.chooseMedia === 'function') {
      runChoose((opts) =>
        Taro.chooseMedia({
          ...opts,
          mediaType: ['image']
        })
      );
    } else {
      runChoose((opts) => Taro.chooseImage(opts));
    }
  };

  const pickVideo = () => {
    if (typeof Taro.chooseMedia === 'function') {
      Taro.chooseMedia({
        count: 1,
        mediaType: ['video'],
        sourceType,
        success: (res) => {
          const tempFiles = res.tempFiles || [];
          if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
            return;
          }
          tempFiles.forEach((tempFile) => {
            upload({
              filePath: tempFile.tempFilePath,
              type: 'video'
            });
          });
        },
        fail: onPickFail
      });
    } else {
      Taro.chooseVideo({
        compressed: true,
        sourceType,
        success: (videoRes) => {
          if (!checkUploadLimit([videoRes], props.value?.value, inputConfig)) {
            return;
          }
          upload({
            filePath: videoRes.tempFilePath || videoRes.filePath,
            type: 'video'
          });
        },
        fail: onPickFail
      });
    }
  };

  const onPickFail = (err) => {
    const msg = err?.errMsg || '';
    if (msg.includes('cancel')) {
      return;
    }
    Taro.showToast({ title: msg || '无法选择文件', icon: 'none', duration: 2500 });
  };

  const chooseMedia = (e) => {
    e?.stopPropagation?.();
    if (readonly) {
      Taro.showToast({ title: '当前为只读，无法上传', icon: 'none', duration: 2000 });
      return;
    }

    const mediaType = resolveMediaTypes();

    // 判断是否为钉钉小程序
    if (Taro.getEnv && Taro.getEnv() === 'dd') {
      // 只允许图片
      if (mediaType.length === 1 && mediaType[0] === 'image') {
        Taro.chooseImage({
          count: inputConfig?.maxUploadNum || 1,
          sourceType: sourceType,
          success: (imgRes) => {
            const tempFiles = imgRes.tempFiles || [];
            if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
              return;
            }
            (imgRes.tempFilePaths || []).forEach((filePath) => {
              upload({
                filePath: filePath,
                type: 'image'
              });
            });
          }
        });
        return;
      }
      // 只允许视频
      if (mediaType.length === 1 && mediaType[0] === 'video') {
        Taro.chooseVideo({
          compressed: true,
          sourceType: sourceType,
          success: (videoRes) => {
            const tempFiles = [videoRes];
            if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
              return;
            }
            upload({
              filePath: videoRes.tempFilePath || videoRes.filePath,
              type: 'video'
            });
          }
        });
        return;
      }
      // 图片和视频都允许
      if (mediaType.length > 1) {
        Taro.showActionSheet({
          itemList: ['图片', '视频'],
          success: (res) => {
            console.log(res);
            if (res.index === 0) {
              dd.chooseImage({
                count: inputConfig?.maxUploadNum || 1,
                sourceType: sourceType,
                success: (imgRes) => {
                  const tempFiles = imgRes.tempFiles || [];
                  if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
                    return;
                  }
                  (imgRes.tempFilePaths || []).forEach((filePath) => {
                    upload({
                      filePath: filePath,
                      type: 'image'
                    });
                  });
                }
              });
            } else if (res.index === 1) {
              dd.chooseVideo({
                compressed: true,
                sourceType: sourceType,
                success: (videoRes) => {
                  const tempFiles = [videoRes];
                  if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
                    return;
                  }
                  upload({
                    filePath: videoRes.tempFilePath || videoRes.filePath,
                    type: 'video'
                  });
                },
                fail: (err) => {
                  console.log(err);
                }
              });
            }
          }
        });
        return;
      }
    }

    // 企微/微信：安卓上 chooseMedia 同时选图+视频易失败，拆成 ActionSheet
    if (mediaType.length > 1 && isAndroid()) {
      Taro.showActionSheet({
        itemList: ['图片', '视频'],
        success: (res) => {
          if (res.index === 0) {
            pickImages();
          } else if (res.index === 1) {
            pickVideo();
          }
        },
        fail: (err) => {
          const msg = err?.errMsg || '';
          if (!msg.includes('cancel')) {
            onPickFail(err);
          }
        }
      });
      return;
    }

    if (mediaType.length === 1 && mediaType[0] === 'image') {
      pickImages();
      return;
    }
    if (mediaType.length === 1 && mediaType[0] === 'video') {
      pickVideo();
      return;
    }

    const maxNum = inputConfig?.maxUploadNum || 1;
    const current = props.value?.value?.length || 0;
    const count = Math.max(1, maxNum - current);

    Taro.chooseMedia({
      count,
      sizeType: ['compressed'],
      mediaType,
      sourceType,
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
          return;
        }
        tempFiles.forEach((tempFile) => {
          upload({
            filePath: tempFile.tempFilePath,
            type: tempFile.type || tempFile.fileType || 'image'
          });
        });
      },
      fail: onPickFail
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

  return (
    <View style={uploadRootStyle}>
      <View style={uploadListStyle}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            {file.type === 'image' && (
              <PreviewImage id={file.fileKey} className="uploading-file-target" mode="aspectFit" src={file.filePath} />
            )}
            {file.type === 'video' && (
              <PreviewVideo id={file.fileKey} className="uploading-file-target" src={file.filePath} />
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
        {props.value?.value
          ?.filter((url) => !uploadingFiles?.find((f) => f.fileKey === url.path))
          .map((url, index) => (
            <View key={url.path} className="uploaded-file">
              {url.type === 'image' && (
                <AuthImage className="uploading-file-target" mode="aspectFit" fileKey={url.path} />
              )}
              {url.type === 'video' && <AuthVideo className="uploading-file-target" fileKey={url.path} />}
              <View className="uploading-file-remove" onClick={() => onRemove(url, url.path)}>
                &times;
              </View>
            </View>
          ))}
      </View>
      <View style={uploadTriggerStyle} onClick={chooseMedia} catchMove>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
    </View>
  );
}
