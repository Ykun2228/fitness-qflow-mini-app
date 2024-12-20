import React, { useState, useEffect } from 'react';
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
  const handleInputChange = (name, value) => {
    const newValue = { ...(props.value ?? {}) };
    newValue[name] = value;
    props.onChange && props.onChange(newValue);
  };

  return (
    <FormItem label={props.config?.title}>
      {props.children &&
        props.children.map((child, childIndex) => (
          <FormComponent
            itemStyle={{ margin: 0, padding: '20rpx 0 20rpx 0' }}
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
  return (
    <View style={{ marginBottom: 10, background: 'white', padding: '2rpx 30rpx' }}>
      <View style={styles.title}>
        <Text style={{ fontSize: '32rpx' }}>{props.config?.title}</Text>
      </View>
      <View style={{ background: 'white', padding: '2rpx 0' }}>
        {props.children &&
          props.children.map((child, childIndex) => (
            <FormComponent
              itemStyle={{ margin: 0, padding: '20rpx 0 20rpx 0' }}
              key={childIndex}
              config={child}
              value={props.value?.[child.fieldId]}
              components={props.children}
              onChange={(v, name) => {
                handleInputChange(name, v);
              }}
            />
          ))}
      </View>
    </View>
  );
}
