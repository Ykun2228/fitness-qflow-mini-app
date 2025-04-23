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
    if (props.onChange) {
      props.onChange({
        dataType: 'string',
        value: e.target.value
      });
    }
  };

  const componentProps = {
    value: props.value?.value || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请输入',
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: readonly,
    alwaysEmbed: true,
    maxlength: -1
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
