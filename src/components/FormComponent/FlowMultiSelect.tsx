import React, { useState, useEffect, useContext } from 'react';
import { View, Label, Picker, Checkbox, CheckboxGroup, Text, Image } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import 'taro-ui/dist/style/index.scss';
import RemoteSelect from '@/components/RemoteSelect';
import Context from './Context';
import DrawerInput from '@/components/DrawerInput';

export default function FlowMultiSelect(props) {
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
  const context = useContext(Context);
  const [isOpened, setIsOpened] = useState(false);

  if (dataSource?.type === 'custom') {
    let options = [];
    options = dataSource?.options?.map((option) => {
      return {
        label: option.label,
        value: dataSource?.consistentWithName ? option.label : option.value
      };
    });
    const onChange = (e) => {
      const values = e.target.value;
      const selectedOptions = options.filter((option) => values.includes(option.value));
      if (selectedOptions?.length) {
        props.onChange({
          dataType: 'array',
          useType: 'option',
          value: selectedOptions.map((item) => item.value),
          labels: selectedOptions.map((item) => item.label)
        });
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.value,
      onChange: onChange,
      range: options.map((a) => a.label),
      rangeKey: 'label',
      mode: 'multiSelector',
      disabled: readonly
    };

    const values = props.value?.value;
    return (
      <DrawerInput disabled={readonly} inline={props.inline} inputContent={props.value?.labels?.join(', ')}>
        <CheckboxGroup className="qf-checkbox-group-vertical" onChange={onChange}>
          {options.map((option) => (
            <Label key={option.value}>
              <Checkbox color="#2A82E4" value={option.value} checked={values?.includes(option.value)}></Checkbox>
              <Text>{option.label}</Text>
            </Label>
          ))}
        </CheckboxGroup>
      </DrawerInput>
    );
  } else if (dataSource?.type === 'dictData' || dataSource?.type === 'gateWay') {
    const onChange = (value) => {
      if (value && value.length > 0) {
        props.onChange({
          dataType: 'array',
          useType: 'option',
          value: value.map((item) => item.value),
          labels: value.map((item) => item.label)
        });
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.value
        ? props.value?.value?.map((v, i) => {
            return {
              value: v,
              label: props.value?.labels?.[i] ?? v
            };
          })
        : [],
      onChange: onChange,
      placeholder: inputConfig?.placeholder,
      multiple: true,
      disabled: readonly,
      showSearch: dataSource?.search?.enable !== false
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

    return <RemoteSelect inline={props.inline} config={sconfig} {...componentProps} />;
  }

  return null;
}
