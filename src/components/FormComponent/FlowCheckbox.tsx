'use client';
import React, { useState, useEffect, useContext } from 'react';
import { Checkbox, CheckboxGroup, Label, Text } from '@tarojs/components';
import { AtCheckbox } from 'taro-ui';
import request from '@/utils/request';
import 'taro-ui/dist/style/index.scss';
import Context from './Context';

export default function FlowCheckbox(props) {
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
      setOptions(
        dataSource?.options?.map((option) => {
          return {
            label: option.label,
            value: dataSource?.consistentWithName ? option.label : option.value
          };
        })
      );
      setDefaultValue(dataSource?.options?.filter((option) => option.selected)?.map((option) => option.value));
    } else if (dataSource?.type === 'gateWay') {
      request.get(dataSource.url, {}).then((res) => {
        const data = res.data?.data;
        setOptions(data || []);
      });
    } else if (dataSource?.type === 'dictData') {
      request
        .post(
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
      props.onChange({ dataType: 'array', useType: 'option', value: [], labels: [] });
    }
  };

  const componentProps = {
    onChange: onChange,
    disabled: readonly
  };

  const values = props.value?.value
    ? props.value?.value?.map((v, i) => {
        return {
          value: v,
          label: props.value?.labels?.[i] ?? v
        };
      })
    : [];

  return (
    <CheckboxGroup
      className={inputConfig?.renderDirection === 'row' ? 'qf-checkbox-group-horizontal' : 'qf-checkbox-group-vertical'}
      {...componentProps}
    >
      {options.map((item, i) => {
        return (
          <Label>
            <Checkbox
              disabled={readonly}
              color="#2A82E4"
              key={i}
              value={item.value}
              checked={values.find((v) => v === item.value)}
            ></Checkbox>
            <Text>{item.label}</Text>
          </Label>
        );
      })}
    </CheckboxGroup>
  );
}
