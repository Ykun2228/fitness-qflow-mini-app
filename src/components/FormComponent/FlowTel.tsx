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
    props.onChange({
      text: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.text || null,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };
  
  return <View></View>
  return <Input type="text" {...componentProps} />;
}
