import Taro, { useLaunch } from '@tarojs/taro';
import React, { useState, useEffect, useRef } from 'react';
import { View, Textarea } from '@tarojs/components';

function isAndroid() {
  const userAgent = Taro.getSystemInfoSync()?.system;
  return userAgent?.toLowerCase().includes('android');
}

export default function FlowTextarea(props) {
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

  const [focus, setFocus] = useState(false);
  const textarea = useRef(null);

  const onChange = (e) => {
    props.onChange({
      dataType: 'string',
      value: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.value || null,
    onInput: onChange,
    placeholder: inputConfig?.placeholder || '请填写',
    rows: 4,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: readonly,
    maxlength: -1
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxlength = validation?.maxlength?.value;
  }

  const style = {
    border: '2rpx solid rgba(0, 0, 0, 0.15)',
    borderRadius: '4rpx',
    height: '160rpx',
    width: '100%',
    boxSizing: 'border-box',
    padding: '10rpx',
    ...(props.style || {})
  };

  if (isAndroid()) {
    return (
      <View>
        {focus ? (
          <Textarea
            ref={textarea}
            onFocus={() => {
              setFocus(true);
            }}
            onBlur={() => {
              setFocus(false);
            }}
            style={style}
            {...componentProps}
          />
        ) : (
          <View
            style={style}
            onClick={() => {
              setFocus(true);
              setTimeout(() => {
                textarea.current.focus();
              }, 100);
            }}
          >
            {props.value?.value || inputConfig?.placeholder || '请填写'}
          </View>
        )}
      </View>
    );
  }

  return <Textarea style={style} {...componentProps} />;
}
