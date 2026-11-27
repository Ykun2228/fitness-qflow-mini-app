/** 上传按钮：避免 float 在安卓上点击区域错位 */
export const uploadTriggerStyle = {
  minWidth: '88rpx',
  minHeight: '88rpx',
  padding: '16rpx',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0
};

export const uploadRootStyle = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  width: '100%'
};

export const uploadListStyle = {
  flex: 1,
  display: 'flex',
  flexWrap: 'wrap',
  minHeight: '80rpx'
};