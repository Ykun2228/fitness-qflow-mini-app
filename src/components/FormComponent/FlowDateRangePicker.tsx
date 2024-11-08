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

  return (
    <View style={{ display: 'flex', flexDirection: 'row', width: '100%',  }}>
      <DateTimePicker
        format={inputConfig.format}
        value={props.value?.range?.from}
        onChange={(v) => {
          onChange({
            from: v,
            to: props.value?.range?.to
          });
        }}
        {...componentProps}
      />
      <View style={{ padding: '0 5px', flexShrink: 0 }}> ~ </View>
      <DateTimePicker
        format={inputConfig.format}
        value={props.value?.range?.to}
        onChange={(v) => {
          onChange({
            from: props.value?.range?.from,
            to: v
          });
        }}
        {...componentProps}
      />
    </View>
  );
}
