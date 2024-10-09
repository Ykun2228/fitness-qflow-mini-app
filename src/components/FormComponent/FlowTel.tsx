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
    console.log(props.onChange);
    if (props.onChange) {
      props.onChange({
        text: e.target.value
      });
    }
  };

  const componentProps = {
    value: props.value?.text || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };
  console.log(props.value?.text);
  return <Input className="qf-input" type="number" {...componentProps} />;
}
