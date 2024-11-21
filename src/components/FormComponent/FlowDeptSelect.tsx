'use client';
import React, { useState, useEffect } from 'react';
import DeptSelect from '@/components/DeptSelect';

export default function FlowDeptSelect(props) {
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

  const onChange = (value) => {
    if (value) {
      props.onChange({
        option: {
          value: value.deptCode,
          label: value.deptName
        }
      });
    } else {
      props.onChange(null);
    }
  };

  const value = props.value?.option
    ? {
        deptCode: props.value?.option.value,
        deptName: props.value?.option.label
      }
    : null;

  const componentProps = {
    inline: props.inline,
    value: value,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return <DeptSelect {...componentProps} />;
}
