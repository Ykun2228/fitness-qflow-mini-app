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
  Image,
  Label
} from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import Request from '@/utils/request';
import { debounce } from 'lodash';
import 'taro-ui/dist/style/index.scss';
import DrawerInput from '@/components/DrawerInput';

const RemoteSelect = (props) => {
  const { style, config, onChange, placeholder, multiple, onValueChangeCallback, showSearch = true } = props;
  const { itemMap } = config;
  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const [isOpened, setOpened] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 处理单选/多选的value
  let initValue = undefined;
  if (props?.initValue) {
    if (!multiple && typeof props.initValue === 'object') {
      initValue = itemMap(props.initValue);
    } else if (multiple && Array.isArray(props.initValue)) {
      initValue = props.initValue?.map(itemMap);
    }
  }
  const [value, setValue] = useState(initValue);

  const fetchData = debounce((value) => {
    setFetching(true);
    const { requestUrl, itemMap, postData } = config;
    const applyOptions = (res) => {
      const data = res?.data?.data;
      setOptions(
        (data || [])
          .map((item) => {
            const mapped = itemMap(item);
            if (!mapped) {
              return null;
            }
            return {
              ...mapped,
              originItem: item
            };
          })
          .filter(Boolean)
      );
    };

    const onFetchError = (err) => {
      setOptions([]);
      Taro.showToast({
        title: err?.message || '加载选项失败',
        icon: 'none',
        duration: 2000
      });
    };

    if (postData) {
      Request.post(requestUrl, { ...postData, key: value })
        .then(applyOptions)
        .catch(onFetchError)
        .finally(() => {
          setFetching(false);
        });
    } else {
      Request.get(requestUrl, {
        key: value ?? ''
      })
        .then(applyOptions)
        .catch(onFetchError)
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
      setOpened(false);
    }
  };

  const onSearch = (e) => {
    setSearchText(e.target.value);
    fetchData(e.target.value);
  };

  useEffect(() => {
    fetchData('');
  }, []);

  useEffect(() => {
    if (isOpened) {
      fetchData(searchText || '');
    }
  }, [isOpened]);

  if (multiple) {
    const values = props.value?.map?.((option) => itemMap(option).value) || [];
    return (
      <DrawerInput
        disabled={props.disabled}
        inline={props.inline}
        inputContent={props.value?.map?.((option) => itemMap(option)?.label).join(', ')}
        open={isOpened}
        onOpen={() => setOpened(true)}
        onClose={() => setOpened(false)}
      >
        {showSearch && <Input className="qf-input" onInput={onSearch} />}
        <ScrollView style={{ height: 400, marginTop: 10 }} scrollY>
          <CheckboxGroup className="qf-checkbox-group-vertical" onChange={onSelectChange}>
            {options?.map((option) => (
              <Label key={option.value}>
                <Checkbox color="#2A82E4" value={option.value} checked={values?.includes(option.value)}></Checkbox>
                <Text>{option.label}</Text>
              </Label>
            ))}
          </CheckboxGroup>
        </ScrollView>
      </DrawerInput>
    );
  } else {
    const v = props.value ? itemMap(props.value) : '';
    return (
      <DrawerInput
        disabled={props.disabled}
        inline={props.inline}
        inputContent={itemMap(props.value)?.label}
        open={isOpened}
        onOpen={() => setOpened(true)}
        onClose={() => setOpened(false)}
      >
        {showSearch && <Input className="qf-input" onInput={onSearch} />}
        <ScrollView style={{ height: 400, marginTop: 10 }} scrollY>
          <RadioGroup className="qf-radio-group-vertical" onChange={onSelectChange}>
            {options?.map((option) => (
              <Label key={option.value}>
                <Radio color="#2A82E4" value={option.value} checked={v === option.value}></Radio>
                <Text>{option.label}</Text>
              </Label>
            ))}
          </RadioGroup>
        </ScrollView>
      </DrawerInput>
    );
  }
};

export default memo(RemoteSelect);
