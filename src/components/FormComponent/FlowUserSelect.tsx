import React, { useState, useEffect } from 'react';
import UserSelect from '@/components/UserSelect';
import UserBigSelect from './UserBigSelect';

export default function FlowUserSelect(props) {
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
          useType: 'employee',
          value: value.map((user) => ({
            code: user.userCode,
            name: user.userName
          }))
        });
      } else {
        props.onChange({
          dataType: 'employee',
          value: {
            code: value.userCode,
            name: value.userName
          }
        });
      }
    } else {
      props.onChange(null);
    }
  };

  let value;
  if (inputConfig.multiple) {
    value = props.value?.value
      ? props.value?.value.map((option) => ({
          userCode: option.code,
          userName: option.name
        }))
      : [];
  } else {
    value = props.value?.value
      ? {
          userCode: props.value?.value.code,
          userName: props.value?.value.name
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

  if (inputConfig.multiple) {
    return <UserBigSelect {...componentProps} />;
  }

  return <UserSelect {...componentProps} />;
}
