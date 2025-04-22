'use client';
import React, { useState, useEffect, useContext } from 'react';
import { Radio, RadioGroup, Label, Text } from '@tarojs/components';
import Request from '@/utils/request';
import Context from './Context';

export default function FlowRadio(props) {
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
  const [options, setOptions] = useState([]);
  const [defaultValue, setDefaultValue] = useState(null);

  useEffect(() => {
    if (dataSource?.type === 'custom') {
      const customOptions =
        dataSource?.options?.map((option) => ({
          label: option.label,
          value: dataSource?.consistentWithName ? option.label : option.value
        })) || [];

      const selectedOption = dataSource?.options?.find((option) => option.selected)?.value || null;
      setOptions(customOptions);
      setDefaultValue(selectedOption);
    } else if (dataSource?.type === 'gateWay') {
      Request.get(dataSource.url, {})
        .then((res) => {
          const data = res.data?.data || [];
          setOptions(data);
        })
        .catch(() => {
          setOptions([]);
        });
    } else if (dataSource?.type === 'dictData') {
      Request.post(
        '/qflow/order/get_option_datas',
        context?.remoteOptionContext ? { ...context?.remoteOptionContext, fieldId } : {}
      )
        .then((res) => {
          const data = res.data?.data || [];
          setOptions(data);
        })
        .catch(() => {
          setOptions([]);
        });
    }
  }, [dataSource]);

  const onChange = (e) => {
    const value = e.target.value;
    const selectedOption = options?.find((option) => option.value === value);

    if (selectedOption) {
      props.onChange?.({
        dataType: 'string',
        useType: 'option',
        value: selectedOption.value,
        label: selectedOption.label
      });
    } else {
      props.onChange?.(null);
    }
  };

  const componentProps = {
    value: props.value?.value ?? defaultValue,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    options: options,
    disabled: readonly
  };

  const value = props.value === undefined ? defaultValue : props.value?.value;

  return (
    <RadioGroup
      value={value}
      className={inputConfig?.renderDirection === 'row' ? 'qf-radio-group-horizontal' : 'qf-radio-group-vertical'}
      onChange={onChange}
    >
      {options.map((item, i) => {
        return (
          <Label>
            <Radio disabled={readonly} value={item.value} color="#2A82E4" checked={item.value === value}></Radio>
            <Text>{item.label}</Text>
          </Label>
        );
      })}
    </RadioGroup>
  );
}
