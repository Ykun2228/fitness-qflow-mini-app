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
import FlowMediaUpload from './FlowMediaUpload';
import FlowUserSelect from './FlowUserSelect';
import FlowDeptSelect from './FlowDeptSelect';
import FlowTel from './FlowTel';
import FlowEmail from './FlowEmail';
import FlowComboBox from './FlowComboBox';
import FlowGroup from './FlowGroup';
import FlowRichText from './FlowRichText';
import FormItem from './FormItem';
import HorizonFormItem from './HorizonFormItem';
import request from '@/utils/request';

export default function FormComponent(props) {
  const {
    config,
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
  const initData = props.initData;
  const visible = props.visible;
  const preName = props.preName;
  const itemName = typeof props.preName !== 'undefined' ? [props.preName, fieldId] : fieldId;
  props.config.initData = initData;
  const value = props.value;

  if (visible === false) {
    return null;
  }

  const onChange = (value) => {
    props.onChange && props.onChange(value, itemName);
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

  if (type === 'text') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowInput
          style={{ border: 'none', textAlign: 'right', flex: 1 }}
          config={props.config}
          value={value}
          onChange={onChange}
        />
      </HorizonFormItem>
    );
  } else if (type === 'textArea') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowTextarea style={{ border: 'none', padding: 0 }} config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'textNumber') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowNumber
          style={{ border: 'none', textAlign: 'right', flex: 1 }}
          config={props.config}
          value={value}
          onChange={onChange}
        />
      </HorizonFormItem>
    );
  } else if (type === 'select') {
    if (dataSource?.writeBack?.length > 0) {
      const onSelectChange = (v, data) => {
        onChange(v);
        const fieldData = dataSource?.writeBack
          .map((writeBackItem) => {
            const fieldValue = data[writeBackItem.dictField.fieldCode];
            const component = props.components?.find((c) => c.fieldId === writeBackItem.formFieldId);
            if (fieldValue ?? component) {
              return {
                fieldId: writeBackItem.formFieldId,
                component: component,
                value: fieldValue
              };
            }
            return null;
          })
          .filter((f) => !!f);
        request.post('/qflow/baseinfo/flow/form/render_component_data', { fieldData }).then((res) => {
          res.data?.data?.fieldData?.forEach(({ fieldId, value }) => {
            if (fieldId && value !== undefined) {
              props.onChange && props.onChange(value, fieldId);
            }
          });
        });
      };
      return (
        <HorizonFormItem
          style={props.itemStyle}
          name={itemName}
          label={title}
          rules={[{ required, message: requiredErrTips }]}
        >
          <FlowSelect
            inline
            style={{ border: 'none', textAlign: 'right', flex: 1 }}
            value={value}
            config={props.config}
            onChange={onSelectChange}
          />
        </HorizonFormItem>
      );
    }
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowSelect inline config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'selectMultiple') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowMultiSelect inline config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'radio') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowRadio config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'checkBox') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowCheckbox config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'dateSelect') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowDatePicker inline config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'dateRangeSelect') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowDateRangePicker inline config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'file') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowFileUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'img') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowImageUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'video') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowVideoUpload config={props.config} value={value} onChange={onChange} />
      </FormItem>
    );
  } else if (type === 'media') {
    return (
      <FormItem style={props.itemStyle} name={itemName} label={title} rules={[{ required, message: requiredErrTips }]}>
        <FlowMediaUpload config={props.config} value={value} onChange={onChange} />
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
  } else if (type === 'tipsInput') {
    return null;
  } else if (type === 'staffSelect') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowUserSelect inline config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'deptSelect') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowDeptSelect inline config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'group') {
    return <FlowGroup config={props.config} children={children} value={value} onChange={onChange} />;
  } else if (type === 'tel') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowTel config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'email') {
    return (
      <HorizonFormItem
        style={props.itemStyle}
        name={itemName}
        label={title}
        rules={[{ required, message: requiredErrTips }]}
      >
        <FlowEmail config={props.config} value={value} onChange={onChange} />
      </HorizonFormItem>
    );
  } else if (type === 'option') {
    return null;
  } else if (type === 'richText') {
    return (
      <FormItem style={props.itemStyle} label={title}>
        <FlowRichText config={props.config} />
      </FormItem>
    );
  }

  return null;
}
