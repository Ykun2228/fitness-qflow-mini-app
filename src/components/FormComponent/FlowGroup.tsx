import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import FormComponent from './index';
import FormItem from './FormItem';

const styles = {
  title: {
    lineHeight: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  }
};

export default function FlowGroup(props) {
  const valueRef = useRef({});

  useEffect(() => {
    valueRef.current = props.value;
  }, [props]);

  const handleInputChange = (name, value) => {
    const newValue = { ...(valueRef.current ?? {}) };
    newValue[name] = value;
    valueRef.current = newValue;
    props.onChange && props.onChange(newValue);
  };

  return (
    <FormItem label={props.config?.title}>
      {props.children &&
        props.children.map((child, childIndex) => (
          <FormComponent
            itemStyle={{ margin: 0, padding: '20rpx 0 20rpx 0', width: '100%' }}
            key={childIndex}
            config={child}
            value={props.value?.[child.fieldId]}
            components={props.children}
            onChange={(v, name) => {
              handleInputChange(name, v);
            }}
          />
        ))}
    </FormItem>
  );
}
