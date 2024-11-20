'use client';
import React, { useState, useEffect, useContext } from 'react';
import { View, Picker, Radio, RadioGroup, Image } from '@tarojs/components';
import { AtFloatLayout } from 'taro-ui';
import 'taro-ui/dist/style/index.scss';
import RemoteSelect from '@/components/RemoteSelect';
import Context from './Context';

export default function FlowSelect(props) {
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
    options = dataSource.options.map((option) => {
      return {
        label: option.label,
        value: option.value
      };
    });

    const onChange = (e) => {
      const selectedOption = options.find((option) => option.value === e.target.value);
      if (selectedOption) {
        props.onChange({
          option: {
            value: selectedOption.value,
            label: selectedOption.label
          }
        });
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.option?.value || null,
      onChange: onChange,
      range: options,
      rangeKey: 'label',
      disabled: state === 'disabled',
      readOnly: state === 'readonly'
    };

    // return (
    //   <Picker mode="selector" {...componentProps}>
    //     <View className="qf-input">
    //       {!props.value && <View className="qf-placeholder">{placeholder || '请选择'}</View>}
    //       {props.value?.option?.label || inputConfig?.placeholder}
    //     </View>
    //   </Picker>
    // );
    return (
      <View style={props.inline ? { flex: 1 } : null}>
        <View
          style={
            props.inline
              ? {
                  border: 'none',
                  textAlign: 'right',
                  flex: 1,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center'
                }
              : null
          }
          className="qf-input"
          onClick={() => setIsOpened(true)}
        >
          {!props.value?.option && <View className="qf-placeholder">{inputConfig?.placeholder || '请选择'}</View>}
          {props.value?.option?.label}
          {props.inline && (
            <Image
              style={{ height: 20, width: 20, flexShrink: 0 }}
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciICBmaWxsPSIjOTc5Nzk3IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPjxwYXRoIGQ9Ik03LjI5MyA0LjcwNyAxNC41ODYgMTJsLTcuMjkzIDcuMjkzIDEuNDE0IDEuNDE0TDE3LjQxNCAxMiA4LjcwNyAzLjI5MyA3LjI5MyA0LjcwN3oiLz48L3N2Zz4="
            />
          )}
        </View>
        <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
          <RadioGroup className="qf-radio-group-vertical" onChange={onChange}>
            {options.map((option) => (
              <View key={option.value}>
                <Radio color="#2A82E4" value={option.value} checked={props.value?.option?.value === option.value}>
                  {option.label}
                </Radio>
              </View>
            ))}
          </RadioGroup>
        </AtFloatLayout>
      </View>
    );
  } else if (dataSource?.type === 'dictData' || dataSource?.type === 'gateWay') {
    const onChange = (value) => {
      if (value) {
        props.onChange(
          {
            option: {
              value: value.value,
              label: value.label
            }
          },
          value.data
        );
      } else {
        props.onChange(null);
      }
    };

    const componentProps = {
      value: props.value?.option || null,
      onChange: onChange,
      placeholder: inputConfig?.placeholder,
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

    // return <Picker mode="date" {...componentProps} >asdfa</Picker>;
    return <RemoteSelect inline={props.inline} config={sconfig} {...componentProps} />;
  }

  return null;
}
