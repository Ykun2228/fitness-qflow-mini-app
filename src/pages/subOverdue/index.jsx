import React, { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, Picker, ScrollView, Image, RadioGroup, Radio } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';
import Chart from './Chart';

function Table(props) {
  const renderRows = (items, offset = 0) =>
    items.map((data) => (
      <>
        <View className="tr" key={data[props.rowKey]}>
          {props.columns.map((column, index) => {
            const style = {};
            if (column.width) {
              style.width = column.width;
            } else {
              style.flex = 1;
            }
            if (index === 0) {
              style.paddingLeft = `${offset * 10 + 5}px`;
            }
            return (
              <View className="td" key={column.key} style={style}>
                {column.render ? column.render(null, data) : data[column.dataIndex]}
              </View>
            );
          })}
        </View>
        {data.children && data.children.length > 0 ? renderRows(data.children, offset + 1) : null}
      </>
    ));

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
      <View className="tbody">{renderRows(props.dataSource)}</View>
    </View>
  );
}

export default function SubOverdueDrawer(props) {
  const [data, setData] = useState({});
  const [flowCode, setFlowCode] = useState('');
  const [userCode, setUserCode] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState('');

  Taro.useLoad((options) => {
    console.log(options);
    setFlowCode(options.flowCode);
    setUserCode(options.userCode);
    setDeptCode(options.deptCode);
    setSearchType(options.flowCode || options.userCode || options.deptCode ? 'flowList' : 'flowType');
  });

  useEffect(() => {
    if (searchType) {
      loadData();
    }
  }, [searchType]);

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
        postData.userCode = userCode;
        postData.deptCode = deptCode;
        break;
      case 'organization':
        url = '/qflow/order/query/team/overtime';
        postData.flowCode = flowCode;
        break;
      case 'flowList':
        url = '/qflow/order/query/team/todoList';
        postData.flowCode = flowCode;
        postData.userCode = userCode || null;
        postData.deptCode = deptCode || null;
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

  const gotoSubOverdueList = (userCode, flowCode, deptCode) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/subOverdue/index?userCode=${userCode}&deptCode=${deptCode}&flowCode=${flowCode}`)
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
          {
            title: '名称',
            dataIndex: 'itemName',
            key: 'itemName',
            render: (_, record) => (
              <Text
                className="link"
                onClick={() => {
                  gotoSubOverdueList(
                    record.itemType === 0 ? record.itemCode : '',
                    '',
                    record.itemType === 1 ? record.itemCode : ''
                  );
                }}
              >
                {record.itemName}
              </Text>
            )
          },
          {
            title: '超时/待办数',
            dataIndex: 'totalCount',
            key: 'totalCount',
            width: 120,
            render: (_, record) => (
              <Text>
                {record.overtimeCount}/{record.totalCount}
              </Text>
            )
          }
        ];

        return renderTableAndChart(columns, 'itemName', 'itemCode');
      }

      if (searchType === 'flowType') {
        const columns = [
          {
            title: '任务类型',
            dataIndex: 'flowName',
            key: 'flowName',
            render: (_, record) => (
              <Text
                className="link"
                onClick={() => {
                  gotoSubOverdueList('', record.flowCode, '');
                }}
              >
                {record.flowName}
              </Text>
            )
          },
          {
            title: '超时/待办数',
            dataIndex: 'totalCount',
            key: 'totalCount',
            width: 120,
            render: (_, record) => (
              <Text>
                {record.overtimeCount}/{record.totalCount}
              </Text>
            )
          }
        ];

        return renderTableAndChart(columns, 'flowName', 'flowCode');
      }
    }

    if (data.data && searchType === 'flowList') {
      // const columns = [
      //   { title: '任务类型', dataIndex: 'flowName', key: 'flowName' },
      //   { title: '当前节点', dataIndex: 'currentNodeName', key: 'currentNodeName' },
      //   { title: '申请时间', dataIndex: 'applyTime', key: 'applyTime' },
      //   { title: '超时时间', dataIndex: 'overTime', key: 'overTime' },
      //   {
      //     title: '操作',
      //     key: 'action',
      //     render: (_, record) => (
      //       <Text
      //         className="link"
      //         onClick={() => {
      //           gotoDetail(record.orderId);
      //         }}>
      //         查看详情
      //       </Text>
      //     )
      //   }
      // ];
      // return <Table className="suboverdue-table" columns={columns} dataSource={data.data} rowKey="orderId" />;

      return data.data.map((item) => {
        return (
          <View
            key={item.orderId}
            className="qf-task-item"
            onClick={() => {
              gotoDetail(item.orderId);
            }}
          >
            <View className="qf-task-item-caption">任务类型</View>
            <View style={{ fontSize: '32rpx' }}>{item.flowName}</View>
            <View className="qf-task-item-caption">
              <Text>当前节点：</Text>
              {item.currentNodeName}
            </View>
            <View className="qf-task-item-caption">
              <Text>申请时间：</Text>
              {item.applyTime}
            </View>
            <View className="qf-task-item-caption">
              <Text>超时时间：</Text>
              {item.overTime}
            </View>
          </View>
        );
      });
    }

    return <View style={{ color: 'gray', padding: 10 }}>暂无数据</View>;
  };

  return (
    <View>
      {!(flowCode || userCode || deptCode) && (
        <View style={{ padding: 10 }}>
          <RadioGroup onChange={handleSelectChange}>
            <Radio color="#2A82E4" value="flowType" checked={searchType === 'flowType'}>
              按任务类型统计
            </Radio>
            <Radio
              style={{ marginLeft: 10 }}
              color="#2A82E4"
              value="organization"
              checked={searchType === 'organization'}
            >
              按组织架构统计
            </Radio>
          </RadioGroup>
        </View>
      )}
      {render()}
    </View>
  );
}
