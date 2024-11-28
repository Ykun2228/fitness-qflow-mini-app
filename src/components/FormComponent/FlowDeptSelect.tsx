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
          options: value.map((dept) => ({
            value: dept.deptCode,
            label: dept.deptName
          }))
        });
      } else {
        props.onChange({
          option: {
            value: value.deptCode,
            label: value.deptName
          }
        });
      }
    } else {
      props.onChange(null);
    }
  };

  let value;
  if (inputConfig.multiple) {
    value = props.value?.options
      ? props.value?.options.map((option) => ({
          deptCode: option.value,
          deptName: option.label
        }))
      : [];
  } else {
    value = props.value?.option
      ? {
          deptCode: props.value?.option.value,
          deptName: props.value?.option.label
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