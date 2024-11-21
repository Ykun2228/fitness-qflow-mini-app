import React, { useState, useEffect } from 'react';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';

const FormItem = ({ style, label, children, error, rules }) => {
  let required = false;
  rules?.forEach?.((rule) => {
    if (rule.required) {
      required = true;
    }
  });

  const itemStyle = Object.assign(
    { marginTop: 10, marginBottom: 10, background: 'white', padding: '26rpx 30rpx' },
    style
  );
  return (
    <View style={itemStyle}>
      <View style={{ fontSize: '32rpx', marginBottom: '10rpx' }}>
        {label}
        {required ? <Text style={{ color: 'red' }}>*</Text> : null}
      </View>
      {children}
      {error && <Text style={{ fontSize: '32rpx' }}>{error}</Text>}
    </View>
  );
};

export default FormItem;
