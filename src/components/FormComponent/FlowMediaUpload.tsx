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
      .catch((e) => {
        console.log(e);
        setUploadingFiles(uploadingFiles.filter((item) => item !== file));
        Taro.showToast({
          title: '上传出错：' + (e?.toString() || ''),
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

  // 统一 sourceType
  const sourceType = inputConfig?.enableTakePhoto ? ['camera'] : ['album', 'camera'];

  // 校验上传数量和大小
  function checkUploadLimit(selectedFiles, alreadyFiles, inputConfig) {
    if (inputConfig?.uploadType) {
      const allowedTypes = inputConfig.uploadType.split(' ').map((type) => type.trim());
      const fileExtension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (!allowedTypes.includes(fileExtension)) {
        Taro.showToast({
          title: '文件类型不被允许',
          icon: 'none',
          duration: 2000
        });
        return false;
      }
    }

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

  const chooseMedia = () => {
    if (readonly) {
      return;
    }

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

    // 其他环境
    Taro.chooseMedia({
      sizeType: ['compressed'],
      mediaType: mediaType,
      sourceType: sourceType,
      success: (res) => {
        const tempFiles = res.tempFiles;
        if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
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
      <View style={{ marginTop: '-66rpx', float: 'right', padding: '20rpx' }} onClick={chooseMedia}>
        <Image className="qf-upload-button" src={uploadIcon} />
      </View>
      <View style={{ display: 'flex', flexWrap: 'wrap' }}>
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
    </View>
  );
}
