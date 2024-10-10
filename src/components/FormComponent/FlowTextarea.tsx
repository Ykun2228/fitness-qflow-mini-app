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
      text: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.text || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder,
    rows: 4,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxLength = validation?.maxlength?.value;
  }

  return (
    <Textarea
      style={{
        border: '1rpx solid rgba(0, 0, 0, 0.15)',
        borderRadius: 4,
        padding: '0 5px',
        height: 80,
        width: '100%',
        boxSizing: 'border-box',
        padding: '10rpx'
      }}
      {...componentProps}
    />
  );
}
