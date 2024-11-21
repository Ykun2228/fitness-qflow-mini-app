import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button } from '@tarojs/components';
import RemoteSelect from '@/components/RemoteSelect';

const config = {
  key: 'user',
  label: '用户',
  requestUrl: '/qflow/user/suggest?',
  itemMap: (item) => {
    if (!item) {
      return null;
    }
    return {
      label: item.userName,
      value: item.userCode
    };
  }
};

const UserSelect = (props) => {
  const { multiple, inline, value, onChange, userCode, supervisorType } = props || {};

  return (
    <RemoteSelect
      inline={inline}
      config={{
        ...config,
        requestUrl:
          config.requestUrl +
          (userCode ? 'userCode=' + userCode : '') +
          (supervisorType ? '&supervisorType=' + supervisorType : '')
      }}
      multiple={multiple}
      value={value}
      onChange={onChange}
    />
  );
};

export default UserSelect;
