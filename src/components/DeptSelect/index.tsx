import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button } from '@tarojs/components';
import RemoteSelect from '@/components/RemoteSelect';

const config = {
  key: 'dept',
  label: '部门',
  requestUrl: '/qflow/department/suggest',
  itemMap: (item) => {
    if (!item) {
      return null;
    }
    return {
      label: item.deptName,
      value: item.deptCode
    };
  }
};

const DeptSelect = (props) => {
  const { disabled, inline, multiple, value, onChange, allowClear, deptCode } = props || {};

  return (
    <RemoteSelect
      inline={inline}
      disabled={disabled}
      allowClear={allowClear}
      config={{ ...config, requestUrl: config.requestUrl + (deptCode ? '?deptCode=' + deptCode : '') }}
      multiple={multiple}
      value={value}
      onChange={onChange}
    />
  );
};

export default DeptSelect;
