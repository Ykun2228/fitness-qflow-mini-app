'use client';
import React, { useState, useEffect } from 'react';
import { Input } from '@tarojs/components';

export default function FlowInput(props) {
  const {
    type,
    fieldId,
    name,
    title,
    desc,
    state,
    scale,
    readonly,
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children,
    initData
  } = props.config;
  const [numberText, setNumberText] = useState('');

  const parseNumber = (t) => {
    const parsed = parseFloat(t);
    if (!isNaN(parsed)) {
      return parseFloat(parsed.toFixed(scale));
    }
    return parsed;
  };

  const onChange = (e) => {
    setNumberText(e.target.value);
    const parsed = parseNumber(e.target.value);
    if (parsed !== props.value?.value) {
      props.onChange(
        isNaN(parsed)
          ? null
          : {
              dataType: 'number',
              value: parsed
            }
      );
    }
  };

  const componentProps = {
    value: parseNumber(numberText) !== props.value?.value ? props.value?.value : numberText,
    onInput: onChange,
    onBlur: () => {
      setNumberText(props.value?.value ?? '');
    },
    placeholder: inputConfig?.placeholder || '请填写',
    disabled: readonly,
    alwaysEmbed: true,
    maxlength: -1
  };

  return <Input style={props.style} type="digit" className="qf-input" {...componentProps} />;
}
