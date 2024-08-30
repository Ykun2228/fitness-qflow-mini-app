import { memo, useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, ScrollView, Input, Picker, Checkbox, CheckboxGroup, Text } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import Request from '@/utils/request';
import { debounce } from 'lodash';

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
      Request.post(requestUrl, { ...postData, suggestKey: value })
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
      Request.get(requestUrl + value, {})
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
      console.log(selectedItem?.originItem);
      onChange && onChange(selectedItem?.originItem);
    }
  };

  const show = () => {
    console.log(2);
    Taro.navigateTo({
      url: '/components/RemoteSelectPage/index'
    });
  };

  const onSearch = (e) => {
    fetchData(e.target.value);
  };
  // <Select
  //           mode={multiple ? 'multiple' : undefined}
  //           filterOption={false}
  //           showSearch={true}
  //           value={
  //             typeof props.value !== 'undefined' && props.value !== null
  //               ? multiple
  //                 ? props.value.map(itemMap)
  //                 : itemMap(props.value)
  //               : value
  //           }
  //           placeholder={placeholder || '请输入关键字搜索'}
  //           onSearch={fetchData}
  //           onChange={onSelectChange}
  //           options={options}
  //           onFocus={() => {
  //             fetchData('');
  //           }}
  //           notFoundContent={fetching ? <Spin size="small" /> : null}
  //         />
  return (
    <View>
      <AtFloatLayout isOpened={isOpened} title="请选择" onClose={() => setIsOpened(false)}>
        <Input onInput={onSearch} />
        <ScrollView style={{ height: 400 }} scrollY>
          <CheckboxGroup onChange={onSelectChange}>
            {options.map((option) => (
              <View key={option.value}>
                <Checkbox value={option.value} checked={value && value.includes(option.value)}>
                  {option.label}
                </Checkbox>
              </View>
            ))}
          </CheckboxGroup>
        </ScrollView>
      </AtFloatLayout>
      <View onClick={() => setIsOpened(true)}>
        <Text>已选择: {props.value?.options?.map((option) => option.label).join(', ')}</Text>
      </View>
    </View>
  );
  return <View onClick={show}>aaaa</View>;
};

export default memo(RemoteSelect);
