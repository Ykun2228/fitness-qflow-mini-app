import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton } from '@tarojs/components';
import request from '../../utils/request';
import './index.scss';

const RemoteSelectPage = (props) => {
  const { style, config, onChange, placeholder, multiple, onValueChangeCallback } = props;
  const { itemMap } = config;
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);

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

  const onSelectChange = (value) => {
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

  return (
    <View>
      <Input onChange={fetchData} />
      <View></View>
    </View>
  );
};

export default RemoteSelectPage;
