import React, { useState, useEffect } from 'react';
import { Textarea } from '@tarojs/components';

export default function FlowTextarea(props) {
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

  const onChange = (e) => {
    props.onChange({
      dataType: 'string',
      value: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.value || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请填写',
    rows: 4,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: readonly,
    maxlength: -1
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxlength = validation?.maxlength?.value;
  }

  const style = {
    border: '2rpx solid rgba(0, 0, 0, 0.15)',
    borderRadius: '4rpx',
    height: '160rpx',
    width: '100%',
    boxSizing: 'border-box',
    padding: '10rpx',
    ...(props.style || {})
  };

  return <Textarea style={style} {...componentProps} />;
}
