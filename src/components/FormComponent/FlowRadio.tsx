'use client';
import React, { useState, useEffect, useContext } from 'react';
import { Radio, RadioGroup, Label } from '@tarojs/components';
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
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children
  } = props.config;

  const [options, setOptions] = useState([]);
  const [defaultValue, setDefaultValue] = useState(null);

  useEffect(() => {
    if (dataSource?.type === 'custom') {
      const customOptions =
        dataSource?.options?.map((option) => ({
          label: option.label,
          value: option.value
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
          setOptions([]); // 设置默认值以防请求失败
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
        option: {
          value: selectedOption.value,
          label: selectedOption.label
        }
      });
    } else {
      props.onChange?.(null);
    }
  };

  const componentProps = {
    value: props.value?.option?.value ? defaultValue : null,
    onChange: onChange,
    placeholder: inputConfig?.placeholder,
    options: options,
    disabled: state === 'disabled',
    readOnly: state === 'readonly'
  };

  return (
    <RadioGroup className="qf-radio-group-vertical" onChange={onChange}>
      {options.map((item, i) => {
        return (
          <Radio
            value={item.value}
            color="#2A82E4"
            checked={item.value === props.value?.option?.value}>
            {item.label}
          </Radio>
        );
      })}
    </RadioGroup>
  );
}
