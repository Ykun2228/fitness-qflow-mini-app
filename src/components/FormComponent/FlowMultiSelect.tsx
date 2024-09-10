import React, { useState, useEffect, useContext } from 'react';
import { View, Picker, Checkbox, CheckboxGroup, Text } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import RemoteSelect from './RemoteSelect';
import Context from './Context';

export default function FlowMultiSelect(props) {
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
    children
  } = props.config;
  const context = useContext(Context);
  const [isOpened, setIsOpened] = useState(false);

  if (dataSource?.type === 'custom') {
    let options = [];
    options = dataSource?.options?.map((option) => {
      return {
        label: option.label,
        value: option.value
      };
    });
    const onChange = (e) => {
      const values = e.target.value;
      const selectedOptions = options.filter((option) => values.includes(option.value));
      if (selectedOptions?.length) {
        props.onChange({
          options: selectedOptions
        });
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.options ? props.value?.options?.map((option) => option.value) : null,
      onChange: onChange,
      range: options.map((a) => a.label),
      rangeKey: 'label',
      mode: 'multiSelector',
      disabled: state === 'disabled',
      readOnly: state === 'readonly'
    };
    console.log(
      options,
      options.map((a) => a.label)
    );
    // return (
    //   <Picker {...componentProps}>
    //     <View style={{ border: '1px solid #eee', padding: 5 }}>
    //       {props.value?.option?.label || inputConfig?.placeholder || '请选择'}
    //     </View>
    //   </Picker>
    // );
    return (
      <View>
        <View onClick={() => setIsOpened(true)}>
          <View className="qf-input">
            {!props.value?.options?.length && <View className="qf-placeholder">请选择</View>}
            {props.value?.options?.map((option) => option.label).join(', ')}
          </View>
        </View>
        <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
          <CheckboxGroup className="qf-checkbox-group-vertical" onChange={onChange}>
            {options.map((option) => (
              <View key={option.value}>
                <Checkbox color="#2A82E4" value={option.value}>
                  {option.label}
                </Checkbox>
              </View>
            ))}
          </CheckboxGroup>
        </AtFloatLayout>
      </View>
    );
  } else if (dataSource?.type === 'gateWay') {
    const onChange = (value) => {
      if (value && value.length > 0) {
        props.onChange({
          options: value.map((item) => ({
            value: item.value,
            label: item.label
          }))
        });
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.options || null,
      onChange: onChange,
      placeholder: inputConfig?.placeholder,
      multiple: true,
      disabled: state === 'disabled',
      readOnly: state === 'readonly'
    };

    const sconfig = {
      key: 'custom',
      label: '自定义',
      requestUrl: '/qflow/order/get_option_datas',
      postData: context?.remoteOptionContext ? { ...context?.remoteOptionContext, fieldId } : {},
      itemMap: (item) => {
        if (!item) {
          return null;
        }
        return {
          label: item.label,
          value: item.value
        };
      }
    };

    return <RemoteSelect config={sconfig} {...componentProps} />;
  }

  return null;
}
