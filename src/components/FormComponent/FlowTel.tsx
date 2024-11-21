'use client';
import React, { useState, useEffect } from 'react';
import { View, Input } from '@tarojs/components';

export default function FlowTel(props) {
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
    if (props.onChange) {
      props.onChange({
        text: e.target.value
      });
    }
  };

  const componentProps = {
    value: props.value?.text || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请输入',
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return (
    <Input
      style={{ border: 'none', textAlign: 'right', flex: 1 }}
      className="qf-input"
      type="number"
      {...componentProps}
    />
  );
}
