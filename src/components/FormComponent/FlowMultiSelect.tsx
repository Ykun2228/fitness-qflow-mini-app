import React, { useState, useEffect, useContext } from 'react';
import { View, Picker, Checkbox, CheckboxGroup, Text, Image } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import 'taro-ui/dist/style/index.scss';
import RemoteSelect from '@/components/RemoteSelect';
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

    const values = props.value?.options?.map((option) => option.value);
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
          {!props.value?.options?.length && <View className="qf-placeholder">请选择</View>}
          {props.value?.options?.map((option) => option.label).join(', ')}

          {props.inline && (
            <Image
              style={{ height: 20, width: 20, flexShrink: 0 }}
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciICBmaWxsPSIjOTc5Nzk3IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPjxwYXRoIGQ9Ik03LjI5MyA0LjcwNyAxNC41ODYgMTJsLTcuMjkzIDcuMjkzIDEuNDE0IDEuNDE0TDE3LjQxNCAxMiA4LjcwNyAzLjI5MyA3LjI5MyA0LjcwN3oiLz48L3N2Zz4="
            />
          )}
        </View>
        <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
          <CheckboxGroup className="qf-checkbox-group-vertical" onChange={onChange}>
            {options.map((option) => (
              <View key={option.value}>
                <Checkbox color="#2A82E4" value={option.value} checked={values?.includes(option.value)}>
                  {option.label}
                </Checkbox>
              </View>
            ))}
          </CheckboxGroup>
        </AtFloatLayout>
      </View>
    );
  } else if (dataSource?.type === 'dictData' || dataSource?.type === 'gateWay') {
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

    return <RemoteSelect inline={props.inline} config={sconfig} {...componentProps} />;
  }

  return null;
}
