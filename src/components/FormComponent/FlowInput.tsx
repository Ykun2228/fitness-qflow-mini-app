'use client';
import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Input, Image, Text } from '@tarojs/components';

export default function FlowInput(props) {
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
    children,
    initData
  } = props.config;
  const onChange = (e) => {
    props.onChange({
      dataType: 'string',
      value: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.value || '',
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请填写',
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: readonly,
    alwaysEmbed: true,
    maxlength: -1
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxlength = validation?.maxlength?.value;
  }

  if (!readonly && scan?.enabled) {
    if (scan.type === 'barCode') {
      componentProps.scanType = ['barCode'];
    } else if (scan.type === 'qrCode') {
      componentProps.scanType = ['qrCode'];
    } else {
      componentProps.scanType = ['barCode', 'qrCode'];
    }

    const onQrClick = () => {
      Taro.scanCode({
        success: (res) => {
          Taro.showToast({
            title: '扫描成功',
            icon: 'success',
            duration: 2000
          });
          props.onChange({
            text: res.result
          });
        },
        fail: (err) => {
          Taro.showToast({
            title: '扫描失败',
            icon: 'none',
            duration: 2000
          });
        }
      });
    };

    return (
      <View
        className="qf-input"
        style={{
          ...(props.style || {}),
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          flex: 1
        }}
      >
        {scan.editable !== false ? (
          <Input style={props.style} className="qf-input" {...componentProps} />
        ) : (
          <View style={props.style} className="qf-input" onClick={onQrClick}>
            {componentProps.value}
          </View>
        )}
        <Image
          onClick={onQrClick}
          style={{ width: '32rpx', height: '32rpx' }}
          src="data:image/svg+xml;base64,PHN2ZyBmaWxsPSIjMDAwMDAwIiB3aWR0aD0iODAwcHgiIGhlaWdodD0iODAwcHgiIHZpZXdCb3g9IjAgMCAyNCAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiBpZD0ic2NhbiIgY2xhc3M9Imljb24gZ2x5cGgiPjxwYXRoIGQ9Ik0zLDhBMSwxLDAsMCwxLDIsN1Y0QTIsMiwwLDAsMSw0LDJIN0ExLDEsMCwwLDEsNyw0SDRWN0ExLDEsMCwwLDEsMyw4WiI+PC9wYXRoPjxwYXRoIGQ9Ik0yMSw4YTEsMSwwLDAsMS0xLTFWNEgxN2ExLDEsMCwwLDEsMC0yaDNhMiwyLDAsMCwxLDIsMlY3QTEsMSwwLDAsMSwyMSw4WiI+PC9wYXRoPjxwYXRoIGQ9Ik03LDIySDRhMiwyLDAsMCwxLTItMlYxN2ExLDEsMCwwLDEsMiwwdjNIN2ExLDEsMCwwLDEsMCwyWiI+PC9wYXRoPjxwYXRoIGQ9Ik0yMCwyMkgxN2ExLDEsMCwwLDEsMC0yaDNWMTdhMSwxLDAsMCwxLDIsMHYzQTIsMiwwLDAsMSwyMCwyMloiPjwvcGF0aD48cGF0aCBkPSJNMjEsMTNIM2ExLDEsMCwwLDEsMC0ySDIxYTEsMSwwLDAsMSwwLDJaIj48L3BhdGg+PC9zdmc+"
        />
      </View>
    );
  } else {
    return <Input style={props.style} className="qf-input" {...componentProps} />;
  }
}
