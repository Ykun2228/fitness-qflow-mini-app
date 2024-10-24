import React, { useState, useEffect } from 'react';
import { View, Text, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';

const FlowList = (props, ref) => {
  const [flowList, setFlowList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMenu, setSelectedMenu] = useState('1');

  const loadData = () => {
    request
      .get(
        '/qflow/order/user/category/get/list',
        { keyWords: searchTerm },
        {
          showLoading: true
        }
      )
      .then((res) => {
        setFlowList(res?.data?.data);
      });
  };

  useEffect(() => {
    loadData();
  }, [searchTerm]);

  const renderCategory = (item, parentName = []) => {
    const flowList = item.children.filter((flow) => flow.type === 'flow');
    const categoryList = item.children.filter((flow) => flow.type === 'category');

    return (
      <View className="menu">
        <View className="subtitle">{[...parentName, item.name].join(' - ')}</View>
        <View className="flow-list">
          {flowList.map((item) => (
            <View key={item.code} className="flow-item" onClick={() => onClick(item)}>
              {item.name}
            </View>
          ))}
        </View>
        
        {categoryList.length > 0
          ? categoryList.map((category) => renderCategory(category, [...parentName, item.name]))
          : null}
      </View>
    );
  };

  const onClick = (item) => {
    Taro.redirectTo({ url: utils.wrapPath(`/pages/new/index?flowCode=${item.code}`) });
  };

  const handleMenuClick = (key) => {
    setSelectedMenu(key);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  let selectedKey = selectedMenu;
  const items = [{ key: '2', label: '全部流程' }];

  if (flowList?.commons?.length > 0) {
    items.unshift({ key: '1', label: '我常用的' });
  } else {
    selectedKey = '2';
  }

  return (
    <View className="flow-container">
      <View className="header">
        <Input
          className="search-input"
          placeholder="请输入搜索关键字"
          onConfirm={(e) => handleSearch(e.detail.value)}
        />
      </View>
      <View className="menu">
        {flowList?.commons?.length ? <View className="title">常用流程</View> : null}
        <View className="flow-list">
          {flowList?.commons?.map((item) => (
            <View key={item.code} className="flow-item" onClick={() => onClick(item)}>
              {item.name}
            </View>
          ))}
        </View>
      </View>
      <View className="menu">
        {flowList?.all?.length ? <View className="title">工作流分类</View> : null}
        {flowList?.all?.map((item) => renderCategory(item))}
      </View>
    </View>
  );
};

export default FlowList;
