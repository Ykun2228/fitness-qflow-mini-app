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

  const onChange = (value) => {
    if (value) {
      if (inputConfig.multiple) {
        props.onChange({
          dataType: 'array',
          useType: 'option',
          value: value.map((dept) => dept.deptCode),
          labels: value.map((dept) => dept.deptName)
        });
      } else {
        props.onChange({
          dataType: 'string',
          useType: 'option',
          value: value.deptCode,
          label: value.deptName
        });
      }
    } else {
      props.onChange(null);
    }
  };

  let value;
  if (inputConfig.multiple) {
    value = props.value?.value
      ? props.value?.value.map((v, i) => ({
          deptCode: v,
          deptName: props.value?.labels?.[i]
        }))
      : [];
  } else {
    value = props.value?.value
      ? {
          deptCode: props.value?.value,
          deptName: props.value?.label
        }
      : null;
  }

  const componentProps = {
    inline: props.inline,
    value: value,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    multiple: !!inputConfig.multiple,
    disabled: readonly
  };

  return <DeptSelect {...componentProps} />;
}
