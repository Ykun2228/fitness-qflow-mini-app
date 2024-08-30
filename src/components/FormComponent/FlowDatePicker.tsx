import React, { useState, useEffect } from 'react';
import { View, Picker } from '@tarojs/components';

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

  const onChange = (e) => {
    const value = e.target.value;
    if (value) {
      props.onChange({
        text: value
      });
    } else {
      props.onChange(null);
    }
  };

  const componentProps = {
    value: props.value?.text ? props.value?.text : null,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return (
    <Picker mode="date" {...componentProps}>
      <View style={{ border: '1px solid #eee', padding: 5 }}>{props.value?.text || '请选择'}</View>
    </Picker>
  );
}
