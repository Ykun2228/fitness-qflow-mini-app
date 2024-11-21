import React, { useState, useEffect } from 'react';
import { View, Picker, PickerViewColumn, PickerView } from '@tarojs/components';
import DateTimePicker from './DateTimePicker';

export default function FlowDatePicker(props) {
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
    // const value = e.target.value;
    if (value) {
      props.onChange({
        text: value
      });
    } else {
      props.onChange(null);
    }
  };

  const componentProps = {
    inline: props.inline,
    value: props.value?.text ? props.value?.text : null,
    onChange: onChange,
    format: inputConfig.format,
    placeholder: inputConfig?.placeholder,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return <DateTimePicker {...componentProps} />;
  return (
    <Picker mode="time" {...componentProps}>
      <View className="qf-input">{props.value?.text || '请选择'}</View>
    </Picker>
  );
}
