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
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请填写',
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return <Input style={props.style} type="digit" className="qf-input" {...componentProps} />;
}
