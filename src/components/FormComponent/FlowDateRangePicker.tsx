'use client';
import React, { useState, useEffect } from 'react';
import { View, Picker } from '@tarojs/components';

export default function FlowDateRangePicker(props) {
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

  const formatPattern = 'YYYY-MM-DD';

  const onChange = (value) => {
    if (value) {
      props.onChange({
        range: value
      });
    } else {
      props.onChange(null);
    }
  };

  const componentProps = {
    mode: 'date',
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return (
    <View style={{ display: 'flex', flexDirection: 'row' }}>
      <Picker
        value={props.value?.range?.from}
        onChange={(e) => {
          const v = e.target.value;
          onChange({
            from: v,
            to: props.value?.range?.to
          });
        }}
        {...componentProps}>
        <View className="qf-input">{props.value?.range?.from || '请选择'}</View>
      </Picker>
      <View style={{ lineHeight: '32px', padding: '0 5px' }}> ~ </View>
      <Picker
        value={props.value?.range?.to}
        onChange={(e) => {
          const v = e.target.value;
          onChange({
            from: props.value?.range?.from,
            to: v
          });
        }}
        {...componentProps}>
        <View className="qf-input">{props.value?.range?.to || '请选择'}</View>
      </Picker>
    </View>
  );
}
