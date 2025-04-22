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
    // const value = e.target.value;
    if (value) {
      props.onChange({
        dataType: 'datetime',
        value: value //.format('YYYY-MM-DD HH:mm:ss')
      });
    } else {
      props.onChange(null);
    }
  };

  const componentProps = {
    inline: props.inline,
    value: props.value?.value ? props.value?.value : null,
    onChange: onChange,
    format: inputConfig.format,
    placeholder: inputConfig?.placeholder,
    disabled: readonly
  };

  return <DateTimePicker {...componentProps} />;
}
