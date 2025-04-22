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

  const formatPattern = 'YYYY-MM-DD';

  const onChange = (value) => {
    if (value) {
      props.onChange({
        dataType: 'datetimerange',
        value: {
          start: value[0], //.format('YYYY-MM-DD HH:mm:ss'),
          end: value[1] //.format('YYYY-MM-DD HH:mm:ss')
        }
      });
    } else {
      props.onChange(null);
    }
  };

  const componentProps = {
    inline: props.inline,
    mode: 'date',
    disabled: readonly
  };

  const itemStyle = { margin: 0, padding: '20rpx 0 0 0' };
  return (
    <>
      <HorizonFormItem label={'开始时间'} style={itemStyle}>
        <DateTimePicker
          format={inputConfig.format}
          value={props.value?.value?.start}
          onChange={(v) => {
            props.onChange({
              dataType: 'datetimerange',
              value: {
                start: v,
                end: props.value?.value?.end
              }
            });
          }}
          {...componentProps}
        />
      </HorizonFormItem>
      <HorizonFormItem label={'结束时间'} style={itemStyle}>
        <DateTimePicker
          format={inputConfig.format}
          value={props.value?.value?.end}
          onChange={(v) => {
            props.onChange({
              dataType: 'datetimerange',
              value: {
                start: props.value?.value?.start,
                end: v
              }
            });
          }}
          {...componentProps}
        />
      </HorizonFormItem>
    </>
  );
}
