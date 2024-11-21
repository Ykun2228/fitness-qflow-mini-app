'use client';
import React, { useState, useEffect } from 'react';
import { View, Picker } from '@tarojs/components';
import DateTimePicker from './DateTimePicker';
import HorizonFormItem from './HorizonFormItem';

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
    inline: props.inline,
    mode: 'date',
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  const itemStyle = { margin: 0, padding: '20rpx 0 0 0' };
  return (
    <View style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <HorizonFormItem label={'开始时间'} style={itemStyle}>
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
      </HorizonFormItem>
      <HorizonFormItem label={'结束时间'} style={itemStyle}>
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
      </HorizonFormItem>
    </View>
  );
}
