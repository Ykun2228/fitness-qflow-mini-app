import React, { useState, useEffect } from 'react';
import { View, Text, Input, Button } from '@tarojs/components';
import FormComponent from './index';

const styles = {
  title: {
    borderBottom: '1px solid #E5E5E5',
    marginBottom: 5,
    paddingBottom: 3,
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
    <View style={{ marginBottom: 15 }}>
      {list.map((item, index) => (
        <View key={index} className="form-item" style={{}}>
          <View style={styles.title}>
            <Text style={{ fontSize: '32rpx' }}>{props.title}</Text>
            <View style={{ color: '#2A82E4', marginRight: 15, fontSize: 16 }} onClick={() => removeFormItem(index)}>
              删除组
            </View>
          </View>
          {props.children &&
            props.children.map((child, childIndex) => (
              <FormComponent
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
      ))}
      {list.length === 0 && (
        <View style={styles.title}>
          <Text style={{ fontSize: '32rpx' }}>{props.title}</Text>
        </View>
      )}
      <Button style={{ border: '1px solid #eee', height: 38, lineHeight: '36px', fontSize: 16 }} onClick={addFormItem}>
        添加组
      </Button>
    </View>
  );
}
