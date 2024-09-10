'use client';
import React, { useState, useEffect } from 'react';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';
import FlowInput from './FlowInput';
import FlowTextarea from './FlowTextarea';
import FlowNumber from './FlowNumber';
import FlowRadio from './FlowRadio';
import FlowCheckbox from './FlowCheckbox';
import FlowSelect from './FlowSelect';
import FlowMultiSelect from './FlowMultiSelect';
import FlowDatePicker from './FlowDatePicker';
import FlowDateRangePicker from './FlowDateRangePicker';
import FlowFileUpload from './FlowFileUpload';
import FlowImageUpload from './FlowImageUpload';
import FlowVideoUpload from './FlowVideoUpload';
import FlowUserSelect from './FlowUserSelect';
import FlowDeptSelect from './FlowDeptSelect';
import FlowTel from './FlowTel';
import FlowComboBox from './FlowComboBox';

const FormItem = ({ label, children, error }) => {
  return (
    <View style={{ marginBottom: 10 }}>
      <View style={{ fontSize: 14 }}>{label}</View>
      {children}
      {error && <Text style={{ fontSize: 14 }}>{error}</Text>}
    </View>
  );
};

export default function FormComponent(props) {
  const {
    config,
    type,
    fieldId,
    name,
    title,
    desc,
    state,
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children
  } = props.config;
  const initData = props.initData;
  const preName = props.preName;
  const itemName = typeof props.preName !== 'undefined' ? [props.preName, fieldId] : fieldId;
  props.config.initData = initData;
  const value = props.value;
  // console.log(itemName, value);
  const onChange = (value) => {
    props.onChange(value, itemName);
  };

  if (advanced?.terminals && advanced?.terminals.indexOf('mobile') === -1) {
    return null;
  }

  let required = false;
  let requiredErrTips = '';
  if (validation?.required?.enabled) {
    required = true;
    requiredErrTips = validation?.required?.errorTips || '请填写/选择';
  }
  // console.log(type);

  // return (
  //   <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
  //     aaa
  //   </FormItem>
  // );

  if (type === 'text') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowInput config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'textArea') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowTextarea config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'textNumber') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowNumber config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'select') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowSelect config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'selectMultiple') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowMultiSelect config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'radio') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowRadio config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'checkBox') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowCheckbox config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'dateSelect') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowDatePicker config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'dateRangeSelect') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowDateRangePicker config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'file') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowFileUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'img') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowImageUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'video') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowVideoUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'comboBox') {
    const newItem = () => {
      const childrenValues = initData?.childrenValues?.[0];
      const values = {};
      Object.keys(childrenValues || {}).forEach((key) => {
        const v = childrenValues[key];
        values[key] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
      });
      return values;
    };
    return (
      <FlowComboBox
        title={title}
        config={props.config}
        children={children}
        value={value}
        onChange={onChange}
        defaultNewItemValue={newItem()}
      />
    );
    return (
      <FormItem label={title}>
        {(fields, { add, remove }) => (
          <div>
            {fields.map(({ key, name, fieldKey, ...restField }) => {
              return (
                <FormItem key={key}>
                  <div style={{ position: 'relative', border: '1px solid #eee', padding: 10 }}>
                    {children &&
                      children.map((child, index) => <FormComponent key={index} config={child} preName={name} />)}
                    <div style={{ position: 'absolute', top: 0, right: 0 }}>
                      <Button type="link" onClick={() => remove(name)}>
                        删除
                      </Button>
                    </div>
                  </div>
                </FormItem>
              );
            })}
            <FormItem>
              <Button type="dashed" onClick={() => add(newItem())} block icon={<PlusOutlined />}>
                添加
              </Button>
            </FormItem>
          </div>
        )}
      </FormItem>
    );
  } else if (type === 'tipsInput') {
    return null;
  } else if (type === 'staffSelect') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowUserSelect config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'deptSelect') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowDeptSelect config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'group') {
    return (
      <div style={{ position: 'relative', border: '1px solid #eee', padding: 10, margin: '10px 0' }}>
        <div style={{ fontSize: 14, fontWeight: 'bold' }}>{title}</div>
        {children && children.map((child, index) => <FormComponent key={index} config={child} preName={itemName} />)}
      </div>
    );
  } else if (type === 'tel') {
    return (
      <FormItem name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowTel config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'option') {
    return null;
  }

  return null;
}
