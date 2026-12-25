import React, { useState, useEffect, useContext } from 'react';
import Taro from '@tarojs/taro';
import { View, Button, Image } from '@tarojs/components';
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
  const [androidSourcePicker, setAndroidSourcePicker] = useState(null);
  /** 打开来源面板时记录平台，避免渲染阶段误判导致安卓出现相册入口 */
  const [pickerPlatform, setPickerPlatform] = useState(null);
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

  const getWeappPlatform = () => {
    try {
      const info = Taro.getSystemInfoSync();
      const platform = (info.platform || '').toLowerCase();
      const system = (info.system || '').toLowerCase();
      if (
        platform === 'android' ||
        system.indexOf('android') >= 0 ||
        system.indexOf('harmony') >= 0 ||
        platform === 'ohos'
      ) {
        return 'android';
      }
      if (platform === 'ios' || platform === 'iphone' || system.indexOf('ios') >= 0) {
        return 'ios';
      }
      return 'other';
    } catch (e) {
      return 'other';
    }
  };

  const isAndroid = () => getWeappPlatform() === 'android';

  const isIOS = () => getWeappPlatform() === 'ios';

  /** 安卓仅允许相机拍摄，不提供相册 */
  const pickSourceTypeForApi = () => (isAndroid() ? ['camera'] : sourceType);

  /** 企微安卓 chooseMedia 不稳定，一律走 chooseImage / chooseVideo */
  const avoidChooseMedia = () => isAndroid();

  const isWeChatWork = () => {
    try {
      return Taro.getEnv && Taro.getEnv() === Taro.ENV_TYPE.WEAPP;
    } catch (e) {
      return false;
    }
  };

  const afterSheetDismiss = (fn) => {
    setTimeout(fn, 450);
  };

  const wxApi = () => {
    if (typeof wx !== 'undefined') {
      return wx;
    }
    return Taro;
  };

  const getPickCount = () => {
    const maxNum = inputConfig?.maxUploadNum || 1;
    const current = props.value?.value?.length || 0;
    return Math.max(1, maxNum - current);
  };

  const closeAndroidPicker = () => {
    setAndroidSourcePicker(null);
    setPickerPlatform(null);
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
    const onImageSuccess = (res) => {
      const tempFiles = res.tempFiles || [];
      const paths =
        res.tempFilePaths || tempFiles.map((f) => f.tempFilePath || f.path);
      if (
        !checkUploadLimit(
          tempFiles.length ? tempFiles : paths.map(() => ({ size: 0 })),
          props.value?.value,
          inputConfig
        )
      ) {
        return;
      }
      paths.forEach((filePath) => upload({ filePath, type: 'image' }));
    };

    const chooseImageOpts = {
      count,
      sizeType: ['compressed'],
      sourceType: pickSourceTypeForApi(),
      success: onImageSuccess,
      fail: onPickFail
    };

    if (avoidChooseMedia() || typeof Taro.chooseMedia !== 'function') {
      Taro.chooseImage(chooseImageOpts);
      return;
    }
    Taro.chooseMedia({
      count,
      sizeType: ['compressed'],
      mediaType: ['image'],
      sourceType: pickSourceTypeForApi(),
      success: onImageSuccess,
      fail: (err) => {
        Taro.chooseImage({
          ...chooseImageOpts,
          fail: () => onPickFail(err)
        });
      }
    });
  };

  const pickVideo = () => {
    const onVideoFromMedia = (res) => {
      const tempFiles = res.tempFiles || [];
      if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
        return;
      }
      tempFiles.forEach((tempFile) => {
        uploadVideoFile(tempFile.tempFilePath, tempFile.thumbTempFilePath);
      });
    };

    const onVideoFromChoose = (videoRes) => {
      if (!checkUploadLimit([videoRes], props.value?.value, inputConfig)) {
        return;
      }
      uploadVideoFile(videoRes.tempFilePath || videoRes.filePath, videoRes.thumbTempFilePath);
    };

    const runChooseVideo = () => {
      Taro.chooseVideo({
        compressed: true,
        sourceType: pickSourceTypeForApi(),
        maxDuration: 60,
        success: onVideoFromChoose,
        fail: onPickFail
      });
    };

    if (avoidChooseMedia() || isWeChatWork() || typeof Taro.chooseVideo === 'function') {
      runChooseVideo();
      return;
    }
    Taro.chooseMedia({
      count: 1,
      mediaType: ['video'],
      sourceType: pickSourceTypeForApi(),
      success: onVideoFromMedia,
      fail: (err) => runChooseVideo()
    });
  };

  const onPickFail = (err) => {
    const msg = err?.errMsg || '';
    if (msg.includes('cancel')) {
      return;
    }
    Taro.showToast({ title: msg || '无法选择文件', icon: 'none', duration: 2500 });
  };

  const androidTakePhoto = (e) => {
    e?.stopPropagation?.();
    const api = wxApi();
    const count = getPickCount();
    api.chooseImage({
      count,
      sizeType: ['compressed'],
      sourceType: ['camera'],
      success: (imgRes) => {
        closeAndroidPicker();
        const paths = imgRes.tempFilePaths || [];
        if (!checkUploadLimit(paths.map(() => ({ size: 0 })), props.value?.value, inputConfig)) {
          return;
        }
        paths.forEach((filePath) => upload({ filePath, type: 'image' }));
      },
      fail: (err) => {
        closeAndroidPicker();
        onPickFail(err);
      }
    });
  };

  const androidTakeVideo = (e) => {
    e?.stopPropagation?.();
    const api = wxApi();
    api.chooseVideo({
      compressed: true,
      sourceType: ['camera'],
      success: (videoRes) => {
        closeAndroidPicker();
        if (!checkUploadLimit([videoRes], props.value?.value, inputConfig)) {
          return;
        }
        uploadVideoFile(videoRes.tempFilePath || videoRes.filePath, videoRes.thumbTempFilePath);
      },
      fail: (err) => {
        closeAndroidPicker();
        onPickFail(err);
      }
    });
  };

  const iosPickFromAlbum = (e) => {
    e?.stopPropagation?.();
    const api = wxApi();
    const mode = androidSourcePicker;
    closeAndroidPicker();

    const onAlbumImageSuccess = (res) => {
      const tempFiles = res.tempFiles || [];
      const paths = res.tempFilePaths || tempFiles.map((f) => f.tempFilePath || f.path);
      if (
        !checkUploadLimit(
          tempFiles.length ? tempFiles : paths.map(() => ({ size: 0 })),
          props.value?.value,
          inputConfig
        )
      ) {
        return;
      }
      paths.forEach((filePath) => upload({ filePath, type: 'image' }));
    };

    if (mode === 'image-ios') {
      api.chooseImage({
        count: getPickCount(),
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: onAlbumImageSuccess,
        fail: onPickFail
      });
      return;
    }
    if (mode === 'video-ios') {
      api.chooseVideo({
        compressed: true,
        sourceType: ['album'],
        maxDuration: 60,
        success: (videoRes) => {
          if (!checkUploadLimit([videoRes], props.value?.value, inputConfig)) {
            return;
          }
          uploadVideoFile(videoRes.tempFilePath || videoRes.filePath, videoRes.thumbTempFilePath);
        },
        fail: onPickFail
      });
      return;
    }
    if (mode === 'mixed-ios') {
      if (typeof Taro.chooseMedia === 'function') {
        Taro.chooseMedia({
          count: getPickCount(),
          mediaType: ['image', 'video'],
          sourceType: ['album'],
          success: (res) => {
            const tempFiles = res.tempFiles || [];
            if (!checkUploadLimit(tempFiles, props.value?.value, inputConfig)) {
              return;
            }
            tempFiles.forEach((tempFile) => {
              const path = tempFile.tempFilePath || tempFile.filePath;
              const fileType = tempFile.fileType || tempFile.type || 'image';
              if (fileType === 'video') {
                uploadVideoFile(path, tempFile.thumbTempFilePath);
              } else {
                upload({ filePath: path, type: 'image' });
              }
            });
          },
          fail: onPickFail
        });
        return;
      }
      Taro.showActionSheet({
        itemList: ['图片', '视频'],
        success: (res) => {
          afterSheetDismiss(() => {
            if (res.index === 0) {
              api.chooseImage({
                count: getPickCount(),
                sizeType: ['compressed'],
                sourceType: ['album'],
                success: onAlbumImageSuccess,
                fail: onPickFail
              });
            } else if (res.index === 1) {
              api.chooseVideo({
                compressed: true,
                sourceType: ['album'],
                maxDuration: 60,
                success: (videoRes) => {
                  if (!checkUploadLimit([videoRes], props.value?.value, inputConfig)) {
                    return;
                  }
                  uploadVideoFile(
                    videoRes.tempFilePath || videoRes.filePath,
                    videoRes.thumbTempFilePath
                  );
                },
                fail: onPickFail
              });
            }
          });
        }
      });
    }
  };

  const uploadVideoFile = (filePath, poster) => {
    upload({
      filePath,
      type: 'video',
      poster: poster || ''
    });
  };

  const stopMaskClose = (e) => {
    if (e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
  };

  const openAndroidSourcePicker = (mediaType) => {
    const onlyCamera = inputConfig?.enableTakePhoto;
    const hasImage = mediaType.includes('image');
    const hasVideo = mediaType.includes('video');
    const platform = getWeappPlatform();
    setPickerPlatform(platform);

    if (onlyCamera && hasImage && !hasVideo) {
      setAndroidSourcePicker(platform === 'ios' ? 'image-ios' : 'image-android');
      return;
    }
    if (onlyCamera && hasVideo && !hasImage) {
      setAndroidSourcePicker(platform === 'ios' ? 'video-ios' : 'video-android');
      return;
    }
    if (onlyCamera && hasImage && hasVideo) {
      setAndroidSourcePicker(platform === 'ios' ? 'mixed-ios' : 'mixed-android');
      return;
    }

    if (platform === 'android') {
      if (hasImage && !hasVideo) {
        setAndroidSourcePicker('image-android');
        return;
      }
      if (hasVideo && !hasImage) {
        setAndroidSourcePicker('video-android');
        return;
      }
      setAndroidSourcePicker('mixed-android');
      return;
    }

    if (platform === 'ios') {
      if (hasImage && !hasVideo) {
        setAndroidSourcePicker('image-ios');
        return;
      }
      if (hasVideo && !hasImage) {
        setAndroidSourcePicker('video-ios');
        return;
      }
      setAndroidSourcePicker('mixed-ios');
      return;
    }

    if (hasImage && !hasVideo) {
      pickImages();
      return;
    }
    if (hasVideo && !hasImage) {
      pickVideo();
      return;
    }
    setAndroidSourcePicker('mixed-android');
  };

  const showAlbumInPicker =
    !inputConfig?.enableTakePhoto &&
    pickerPlatform === 'ios' &&
    (androidSourcePicker === 'image-ios' ||
      androidSourcePicker === 'video-ios' ||
      androidSourcePicker === 'mixed-ios');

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
            afterSheetDismiss(() => {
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
            });
          }
        });
        return;
      }
    }

    const useCustomSourcePicker = !(Taro.getEnv && Taro.getEnv() === 'dd');

    if (useCustomSourcePicker && (isAndroid() || isIOS())) {
      openAndroidSourcePicker(mediaType);
      return;
    }

    Taro.showActionSheet({
      itemList: ['图片', '视频'],
      success: (res) => {
        if (res.index === 0) {
          pickImages();
        } else if (res.index === 1) {
          pickVideo();
        }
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

  return (
    <View style={uploadRootStyle}>
      <View style={uploadListStyle}>
        {uploadingFiles.map((file, index) => (
          <View key={file.fileKey} className="uploading-file">
            {file.type === 'image' && (
              <PreviewImage id={file.fileKey} className="uploading-file-target" mode="aspectFit" src={file.filePath} />
            )}
            {file.type === 'video' && (
              <PreviewVideo
                id={file.fileKey}
                className="uploading-file-target"
                src={file.filePath}
                poster={file.poster}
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
      {androidSourcePicker && (
        <View className="qf-media-source-mask" onClick={closeAndroidPicker} catchMove>
          <View
            className="qf-media-source-panel"
            catchMove
            catchClick={stopMaskClose}
            onClick={stopMaskClose}
          >
            <View className="qf-media-source-group qf-media-source-group-flush" catchClick={stopMaskClose}>
              {(androidSourcePicker === 'mixed' ||
                androidSourcePicker === 'mixed-camera-only' ||
                androidSourcePicker === 'mixed-android' ||
                androidSourcePicker === 'mixed-ios' ||
                androidSourcePicker === 'image-ios' ||
                androidSourcePicker === 'image-android') && (
                <Button
                  className="qf-media-source-item"
                  hoverClass="none"
                  catchClick={androidTakePhoto}
                  onClick={androidTakePhoto}
                >
                  拍照
                </Button>
              )}
              {(androidSourcePicker === 'mixed' ||
                androidSourcePicker === 'mixed-camera-only' ||
                androidSourcePicker === 'mixed-android' ||
                androidSourcePicker === 'mixed-ios' ||
                androidSourcePicker === 'video-ios' ||
                androidSourcePicker === 'video-android') && (
                <Button
                  className="qf-media-source-item"
                  hoverClass="none"
                  catchClick={androidTakeVideo}
                  onClick={androidTakeVideo}
                >
                  摄像
                </Button>
              )}
              {showAlbumInPicker && (
                <Button
                  className="qf-media-source-item qf-media-source-item-last"
                  hoverClass="none"
                  catchClick={iosPickFromAlbum}
                  onClick={iosPickFromAlbum}
                >
                  从手机相册选择
                </Button>
              )}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
