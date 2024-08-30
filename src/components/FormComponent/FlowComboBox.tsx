import React, { useState, useEffect } from 'react';
import { Input, Button } from '@tarojs/components';
import FormComponent from './index';

export default function FlowComboBox(props) {
  const [formList, setFormList] = useState([{}]);

  // 添加新表单项
  const addFormItem = () => {
    setFormList([...formList, {}]);
  };

  // 删除表单项
  const removeFormItem = (index) => {
    setFormList(formList.filter((_, i) => i !== index));
  };

  // 更新表单项的值
  const handleInputChange = (index, value) => {
    const newFormList = [...formList];
    newFormList[index].value = value;
    setFormList(newFormList);
  };

  {
    fields.map(({ key, name, fieldKey, ...restField }) => {
      return (
        <FormItem key={key}>
          <div style={{ position: 'relative', border: '1px solid #eee', padding: 10 }}>
            {children && children.map((child, index) => <FormComponent key={index} config={child} preName={name} />)}
            <div style={{ position: 'absolute', top: 0, right: 0 }}>
              <Button type="link" onClick={() => remove(name)}>
                删除
              </Button>
            </div>
          </div>
        </FormItem>
      );
    });
  }
  <FormItem>
    <Button type="dashed" onClick={() => add(newItem())} block icon={<PlusOutlined />}>
      添加
    </Button>
  </FormItem>;
  return (
    <View className="form-list">
      {formList.map((item, index) => (
        <View key={index} className="form-item">
          <Input type="text" value={item.value} onInput={(e) => handleInputChange(index, e.target.value)} />
          <Button onClick={() => removeFormItem(index)}>删除</Button>
        </View>
      ))}
      <Button onClick={addFormItem}>添加</Button>
    </View>
  );

  const {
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
    children,
    initData
  } = props.config;

  const onChange = (e) => {
    props.onChange({
      text: e.target.value
    });
  };

  const componentProps = {
    value: props.value?.text || '',
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    allowClear: inputConfig?.clearButtonVisible,
    showCount: inputConfig?.counterVisible,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  if (validation?.maxlength?.enabled && validation?.maxlength?.value > 0) {
    componentProps.maxLength = validation?.maxlength?.value;
  }

  return <Input style={{ border: '1rpx solid rgba(0, 0, 0, 0.15)', background: '#eee' }} {...componentProps} />;
}
