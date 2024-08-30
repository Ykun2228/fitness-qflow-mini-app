'use client';
import React, { useState, useEffect } from 'react';
import { Input } from '@tarojs/components';

export default function FlowInput(props) {
  const {
    type,
    fieldId,
    name,
    title,
    desc,
    state,
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children,
    initData
  } = props.config;

  const onChange = (e) => {
    props.onChange({
      text: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.text || '',
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxLength = validation?.maxlength?.value;
  }

  return <Input style={{ border: '1rpx solid rgba(0, 0, 0, 0.15)', background: '#eee' }} {...componentProps} />;
}
