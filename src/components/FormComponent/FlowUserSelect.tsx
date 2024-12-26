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
          options: value.map((user) => ({
            value: user.userCode,
            label: user.userName
          }))
        });
      } else {
        props.onChange({
          option: {
            value: value.userCode,
            label: value.userName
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
          userCode: option.value,
          userName: option.label
        }))
      : [];
  } else {
    value = props.value?.option
      ? {
          userCode: props.value?.option.value,
          userName: props.value?.option.label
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
