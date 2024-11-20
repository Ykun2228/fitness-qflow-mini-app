import { memo, useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import {
  View,
  ScrollView,
  Input,
  Picker,
  Checkbox,
  CheckboxGroup,
  Radio,
  RadioGroup,
  Text,
  Image
} from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import Request from '@/utils/request';
import { debounce } from 'lodash';
import 'taro-ui/dist/style/index.scss';

const RemoteSelect = (props) => {
  const { style, config, onChange, placeholder, multiple, onValueChangeCallback } = props;
  const { itemMap } = config;
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const [isOpened, setIsOpened] = useState(false);

  // 处理单选/多选的value
  let initValue = undefined;
  if (props?.initValue) {
    if (!multiple && typeof props.initValue === 'object') {
      initValue = itemMap(props.initValue);
    } else if (multiple && Array.isArray(props.initValue)) {
      initValue = props.initValue.map(itemMap);
    }
  }
  const [value, setValue] = useState(initValue);

  const fetchData = debounce((value) => {
    setFetching(true);
    const { requestUrl, itemMap, postData } = config;
    if (postData) {
      Request.post(requestUrl, { ...postData, key: value })
        .then((res) => {
          const data = res.data?.data;
          const options = data?.map((item) => {
            return {
              ...itemMap(item),
              originItem: item
            };
          });
          setOptions(options);
        })
        .finally(() => {
          setFetching(false);
        });
    } else {
      Request.get(requestUrl, {
        key: value
      })
        .then((res) => {
          const data = res.data?.data;
          const options = data?.map((item) => {
            return {
              ...itemMap(item),
              originItem: item
            };
          });
          setOptions(options);
        })
        .finally(() => {
          setFetching(false);
        });
    }
  }, 800);

  const onSelectChange = (e) => {
    const value = e.target.value;
    setValue(value);

    if (Array.isArray(value)) {
      const selectedItems = [];
      options.forEach((item) => {
        if (value.includes(item.value)) {
          selectedItems.push(item.originItem);
        }
      });
      onChange && onChange(selectedItems);
    } else {
      const selectedItem = options.find((item) => item.value === value);

      onChange && onChange(selectedItem?.originItem);
    }
  };

  const onSearch = (e) => {
    fetchData(e.target.value);
  };

  useEffect(() => {
    fetchData('');
  }, []);

  if (multiple) {
    const values = props.value?.map((option) => option.value);
    return (
      <View style={props.inline ? { flex: 1 } : null}>
        <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
          <Input className="qf-input" onInput={onSearch} />
          <ScrollView style={{ height: 400, marginTop: 10 }} scrollY>
            <CheckboxGroup className="qf-checkbox-group-vertical" onChange={onSelectChange}>
              {options?.map((option) => (
                <View key={option.value}>
                  <Checkbox color="#2A82E4" value={option.value} checked={values?.includes(option.value)}>
                    {option.label}
                  </Checkbox>
                </View>
              ))}
            </CheckboxGroup>
          </ScrollView>
        </AtFloatLayout>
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
          {!props.value?.length && <View className="qf-placeholder">{placeholder || '请选择'}</View>}
          {props.value?.map((option) => itemMap(option)?.label).join(', ')}
          {props.inline && (
            <Image
              style={{ height: 20, width: 20, flexShrink: 0 }}
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciICBmaWxsPSIjOTc5Nzk3IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPjxwYXRoIGQ9Ik03LjI5MyA0LjcwNyAxNC41ODYgMTJsLTcuMjkzIDcuMjkzIDEuNDE0IDEuNDE0TDE3LjQxNCAxMiA4LjcwNyAzLjI5MyA3LjI5MyA0LjcwN3oiLz48L3N2Zz4="
            />
          )}
        </View>
      </View>
    );
  } else {
    return (
      <View style={props.inline ? { flex: 1 } : null}>
        <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
          <Input className="qf-input" onInput={onSearch} />
          <ScrollView style={{ height: 400, marginTop: 10 }} scrollY>
            <RadioGroup className="qf-radio-group-vertical" onChange={onSelectChange}>
              {options?.map((option) => (
                <View key={option.value}>
                  <Radio color="#2A82E4" value={option.value} checked={props.value?.value === option.value}>
                    {option.label}
                  </Radio>
                </View>
              ))}
            </RadioGroup>
          </ScrollView>
        </AtFloatLayout>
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
          {!props.value && <View className="qf-placeholder">{placeholder || '请选择'}</View>}
          {itemMap(props.value)?.label}
          {props.inline && (
            <Image
              style={{ height: 20, width: 20, flexShrink: 0 }}
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciICBmaWxsPSIjOTc5Nzk3IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPjxwYXRoIGQ9Ik03LjI5MyA0LjcwNyAxNC41ODYgMTJsLTcuMjkzIDcuMjkzIDEuNDE0IDEuNDE0TDE3LjQxNCAxMiA4LjcwNyAzLjI5MyA3LjI5MyA0LjcwN3oiLz48L3N2Zz4="
            />
          )}
        </View>
      </View>
    );
  }
};

export default memo(RemoteSelect);
