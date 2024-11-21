import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import FormComponent from './index';

const styles = {
  title: {
    padding: '0 30rpx',
    marginBottom: '10rpx',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerOperate: {}
};

export default function FlowComboBox(props) {
  const list = props.value ?? [{ ...props.defaultNewItemValue }];

  // 添加新表单项
  const addFormItem = () => {
    props.onChange && props.onChange([...list, { ...props.defaultNewItemValue }]);
  };

  // 删除表单项
  const removeFormItem = (index) => {
    props.onChange && props.onChange(list?.filter((_, i) => i !== index));
  };

  // 更新表单项的值
  const handleInputChange = (index, name, value) => {
    const newFormList = [...list];
    newFormList[index][name] = value;
    props.onChange && props.onChange(newFormList);
  };

  return (
    <View>
      {list.map((item, index) => (
        <View key={index} className="form-item" style={{}}>
          <View style={styles.title}>
            <Text style={{ fontSize: '24rpx' }}>
              {props.title}({index + 1})
            </Text>
            <View style={{ fontSize: '32rpx' }} onClick={() => removeFormItem(index)}>
              &times;
            </View>
          </View>
          <View style={{ marginBottom: '20rpx', background: 'white', padding: '2rpx 30rpx' }}>
            {props.children &&
              props.children.map((child, childIndex) => (
                <FormComponent
                  itemStyle={{ margin: '30rpx 0', padding: 0 }}
                  key={childIndex}
                  config={child}
                  value={item[child.fieldId]}
                  components={props.children}
                  onChange={(v, name) => {
                    handleInputChange(index, name, v);
                  }}
                />
              ))}
          </View>
        </View>
      ))}
      {list.length === 0 && (
        <View style={{ marginBottom: '40rpx', background: 'white', padding: '26rpx 0 0' }}>
          <View style={styles.title}>
            <Text style={{ fontSize: '32rpx' }}>{props.title}</Text>
          </View>
        </View>
      )}
      <View style={{ background: '#fff', marginTop: '-40rpx', padding: '20rpx 32rpx' }}>
        <View
          style={{ color: '#2A82E4', textAlign: 'center', height: 38, lineHeight: '36px', fontSize: '32rpx' }}
          onClick={addFormItem}
        >
          + 添加{props.title}
        </View>
      </View>
    </View>
  );
}
