import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, Picker, ScrollView, Image, RadioGroup, Radio } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';
import Chart from './Chart';

function Table(props) {
  return (
    <View className={props.className}>
      <View className="thead">
        <View className="tr">
          {props.columns.map((column) => (
            <View className="th" key={column.key} style={column.width ? { width: column.width } : { flex: 1 }}>
              {column.title}
            </View>
          ))}
        </View>
      </View>
      <View className="tbody">
        {props.dataSource.map((data) => (
          <View className="tr" key={data[props.rowKey]}>
            {props.columns.map((column) => (
              <View className="td" key={column.key} style={column.width ? { width: column.width } : { flex: 1 }}>
                {column.render ? column.render(null, data) : data[column.dataIndex]}
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

export default function SubOverdueDrawer(props) {
  const { flowCode, userCodePath, subTitle = '' } = props;
  const [data, setData] = useState({});
  const [curSubTitle, setCurSubTitle] = useState('');
  const [curFlowCode, setCurFlowCode] = useState(null);
  const [curUserCodePath, setCurUserCodePath] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState('');
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    if (searchType) {
      loadData();
    }
  }, [searchType]);

  useEffect(() => {
    setSearchType(!flowCode ? 'flowType' : !userCodePath ? 'organization' : 'flowList');
  }, [flowCode, userCodePath]);

  const handleSelectChange = (e) => {
    setData({});
    setSearchType(e.detail.value);
  };

  const loadData = () => {
    setLoading(true);
    let url = '';

    const postData = {};
    switch (searchType) {
      case 'flowType':
        url = '/qflow/order/query/team/flow/overtime';
        postData.userCodePath = userCodePath;
        break;
      case 'organization':
        url = '/qflow/order/query/team/overtime';
        postData.flowCode = flowCode;
        break;
      case 'flowList':
        url = '/qflow/order/query/team/todoList';
        postData.flowCode = flowCode;
        postData.userCodePath = userCodePath;
        break;
      default:
        setLoading(false);
        return;
    }

    request
      .post(url, postData, { showLoading: true })
      .then((res) => {
        let items = res?.data?.data?.items;
        if (searchType === 'flowType' && items) {
          const aggregatedItems = items.reduce((acc, item) => {
            const existing = acc.find((i) => i.flowCode === item.flowCode);
            if (existing) {
              existing.overtimeCount += item.overtimeCount;
              existing.totalCount += item.totalCount;
            } else {
              acc.push({ ...item });
            }
            return acc;
          }, []);
          setData({ items: aggregatedItems });
        } else {
          setData(res.data.data || {});
        }
        setLoading(false);
      })
      .catch((e) => {
        setLoading(false);
        Taro.showToast({
          title: '数据加载失败',
          icon: 'none'
        });
      });
  };
  
  const gotoDetail = (orderId) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/detail/index?orderId=${orderId}`)
    });
  };
  
  const gotoSubOverdueList = (params) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/subOverdue/index?`)
    });
  };

  const renderTableAndChart = (columns, dataKey, chartKey) => {
    const totalCount = data.items.reduce((sum, item) => sum + item.overtimeCount, 0);
    const chartData = data.items.map((item) => ({
      type: item[dataKey],
      percent: totalCount > 0 ? ((item.overtimeCount / totalCount) * 100).toFixed(2) : 0,
      count: item.overtimeCount
    }));

    const renderTreeNodes = (data) =>
      data.map((item) => ({
        ...item,
        children: item.children && item.children.length > 0 ? renderTreeNodes(item.children) : null
      }));

    return (
      <View>
        <Chart data={chartData} />
        <Table
          className="suboverdue-table"
          columns={columns}
          dataSource={renderTreeNodes(data.items)}
          rowKey={chartKey}
        />
      </View>
    );
  };

  const render = () => {
    if (data.items) {
      if (searchType === 'organization') {
        const columns = [
          { title: '名称', dataIndex: 'itemName', key: 'itemName' },
          { title: '待办数量', dataIndex: 'totalCount', key: 'totalCount', width: 70 },
          { title: '超时数量', dataIndex: 'overtimeCount', key: 'overtimeCount', width: 70 },
          {
            title: '操作',
            width: 50,
            key: 'action',
            render: (_, record) => (
              <Text
                className="link"
                onClick={() => {
                  setCurSubTitle(subTitle + ' - ' + record.itemName);
                  setCurUserCodePath(record.itemCode);
                  setCurFlowCode('');
                  gotoSubOverdueList();
                }}>
                查看
              </Text>
            )
          }
        ];

        return renderTableAndChart(columns, 'itemName', 'itemCode');
      }

      if (searchType === 'flowType') {
        const columns = [
          { title: '任务类型', dataIndex: 'flowName', key: 'flowName' },
          { title: '待办数量', dataIndex: 'totalCount', key: 'totalCount', width: 70 },
          { title: '超时数量', dataIndex: 'overtimeCount', key: 'overtimeCount', width: 70 },
          {
            title: '操作',
            width: 50,
            key: 'action',
            render: (_, record) => (
              <Text
                className="link"
                onClick={() => {
                  setCurSubTitle(subTitle + ' - ' + record.flowName);
                  setCurUserCodePath('');
                  setCurFlowCode(record.flowCode);
                  gotoSubOverdueList();
                }}>
                查看
              </Text>
            )
          }
        ];

        return renderTableAndChart(columns, 'flowName', 'flowCode');
      }
    }

    if (data.data && searchType === 'flowList') {
      const columns = [
        { title: '任务类型', dataIndex: 'flowName', key: 'flowName' },
        { title: '当前节点', dataIndex: 'currentNodeName', key: 'currentNodeName' },
        { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime' },
        { title: '超时时间', dataIndex: 'overTime', key: 'overTime' },
        {
          title: '操作',
          key: 'action',
          render: (_, record) => (
            <Text
              className="link"
              onClick={() => {
                setOrderId(record.orderId);
                gotoDetail(record.orderId);
              }}>
              查看详情
            </Text>
          )
        }
      ];

      return <Table className="suboverdue-table" columns={columns} dataSource={data.data} rowKey="orderId" />;
    }

    return <View style={{ color: 'gray', padding: 10 }}>暂无数据</View>;
  };

  return (
    <View title={'下属超时' + subTitle} onClose={props.onClose} width={600} style={{ padding: '10px' }}>
      {!(flowCode && userCodePath) && (
        <View style={{ marginBottom: 10 }}>
          <RadioGroup onChange={handleSelectChange}>
            <Radio color="#2A82E4" value="flowType" checked={searchType === 'flowType'}>
              按任务类型检索
            </Radio>
            <Radio
              style={{ marginLeft: 10 }}
              color="#2A82E4"
              value="organization"
              checked={searchType === 'organization'}>
              按组织架构检索
            </Radio>
          </RadioGroup>
        </View>
      )}
      {render()}
    </View>
  );
}