'use client';
import React, { useState, useEffect } from 'react';
import { View, Picker } from '@tarojs/components';
import DateTimePicker from './DateTimePicker';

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
console.log(props.value?.range);
  return (
    <View style={{ display: 'flex', flexDirection: 'row' }}>
      <DateTimePicker
        format={inputConfig.format}
        value={props.value?.range?.from}
        onChange={(v) => {
          onChange({
            from: v,
            to: props.value?.range?.to
          });
        }}
        {...componentProps}>
        <View className="qf-input">{props.value?.range?.from || '请选择'}</View>
      </DateTimePicker>
      <View style={{ lineHeight: '32px', padding: '0 5px' }}> ~ </View>
      <DateTimePicker
        format={inputConfig.format}
        value={props.value?.range?.to}
        onChange={(v) => {
          onChange({
            from: props.value?.range?.from,
            to: v
          });
        }}
        {...componentProps}>
        <View className="qf-input">{props.value?.range?.to || '请选择'}</View>
      </DateTimePicker>
    </View>
  );
}
