'use client';
import React, { useState, useEffect, useContext } from 'react';
import { View, Label, Picker, Radio, RadioGroup, Image, Text } from '@tarojs/components';
import { AtFloatLayout } from 'taro-ui';
import 'taro-ui/dist/style/index.scss';
import RemoteSelect from '@/components/RemoteSelect';
import Context from './Context';
import DrawerInput from '@/components/DrawerInput';

export default function FlowSelect(props) {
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
  const [isOpened, setOpened] = useState(false);

  if (dataSource?.type === 'custom') {
    let options = [];
    options = dataSource.options.map((option) => {
      return {
        label: option.label,
        value: dataSource?.consistentWithName ? option.label : option.value
      };
    });

    const onChange = (e) => {
      const selectedOption = options.find((option) => option.value === e.target.value);
      if (selectedOption) {
        props.onChange({
          dataType: 'string',
          useType: 'option',
          value: selectedOption.value,
          label: selectedOption.label
        });
      } else {
        props.onChange(null);
      }
      setOpened(false);
    };

    const componentProps = {
      value: props.value?.value || null,
      onChange: onChange,
      range: options,
      rangeKey: 'label',
      disabled: readonly
    };

    return (
      <DrawerInput
        disabled={readonly}
        inline={props.inline}
        inputContent={props.value?.label}
        open={isOpened}
        onOpen={() => setOpened(true)}
        onClose={() => setOpened(false)}
      >
        <RadioGroup className="qf-radio-group-vertical" onChange={onChange}>
          {options.map((option) => (
            <Label key={option.value}>
              <Radio color="#2A82E4" value={option.value} checked={props.value?.value === option.value}></Radio>
              <Text>{option.label}</Text>
            </Label>
          ))}
        </RadioGroup>
      </DrawerInput>
    );
  } else if (dataSource?.type === 'dictData' || dataSource?.type === 'gateWay') {
    const onChange = (value) => {
      if (value) {
        props.onChange(
          {
            dataType: 'string',
            useType: 'option',
            value: value.value,
            label: value.label
          },
          value.data
        );
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.value
        ? {
            value: props.value?.value,
            label: props.value?.label ?? props.value?.value
          }
        : null,
      onChange: onChange,
      placeholder: inputConfig?.placeholder,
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
