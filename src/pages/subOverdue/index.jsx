import React, { useState, useEffect, useRef } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, Picker, ScrollView, Image, RadioGroup, Radio, Label } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';
import Chart from './Chart';

function Table(props) {
  const [change, setChange] = useState(0);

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
              style.paddingLeft = `${offset * 40 + 10}rpx`;
            }
            return (
              <View className="td" key={column.key} style={style}>
                {index === 0 && data.children?.length > 0 && (
                  <Text
                    style={{ fontFamily: 'monospace', padding: '0 10rpx', fontSize: '32rpx', lineHeight: '28rpx;' }}
                    onClick={() => {
                      data.open = !data.open;
                      setChange(Math.random());
                    }}
                  >
                    {data.open ? '-' : '+'}
                  </Text>
                )}
                {column.render ? column.render(null, data) : data[column.dataIndex]}
              </View>
            );
          })}
        </View>
        {data.open && data.children && data.children.length > 0 ? renderRows(data.children, offset + 1) : null}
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
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState('');
  const listElemRef = useRef(null);

  Taro.useLoad((options) => {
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
        postData.page = {
          index: 1,
          size: 10
        };
        postData.unLimit = false;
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
          setList(list.concat(res.data?.data?.data || []));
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

  const gotoDetail = (orderId, taskOrderId) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/detail/index?orderId=${orderId}&taskOrderId=${taskOrderId}`)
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

  const handleScrollToLower = () => {
    if (!loading && searchType === 'flowList' && data.data && data.data.length < data.totalCount) {
      setLoading(true);
      const postData = {
        flowCode,
        userCode: userCode || null,
        deptCode: deptCode || null,
        page: {
          index: data.page.index + 1,
          size: 10
        },
        unLimit: false
      };
      request
        .post('/qflow/order/query/team/todoList', postData, { showLoading: true })
        .then((res) => {
          const newItems = res.data.data.data || [];
          setData((prevData) => ({
            ...prevData,
            data: prevData.data.concat(newItems),
            page: postData.page
          }));
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
          Taro.showToast({
            title: '加载更多失败',
            icon: 'none'
          });
        });
    }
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
      return (
        <ScrollView
          style={{ height: '100vh' }}
          scrollY
          enableBackToTop={true}
          refresherEnabled={true}
          lowerThreshold={50}
          onScrollToLower={handleScrollToLower}
          ref={listElemRef}
        >
          {data.data.map((item) => {
            return (
              <View
                key={item.orderId}
                className="qf-task-item"
                onClick={() => {
                  gotoDetail(item.orderId, item.taskOrderId);
                }}
              >
                <View className="qf-task-item-caption">任务类型</View>
                <View style={{ fontSize: '32rpx' }}>{item.flowName}</View>
                <View className="qf-task-item-caption">
                  <Text>当前节点：</Text>
                  {item.currentNodeName} {item.handlers?.length && <Text style={{ margin: '0 20rpx' }}>|</Text>}
                  {item.handlers?.length && (
                    <Text>
                      {item.handlers[0]?.userName +
                        (item.handlers.length > 1 ? `等共${item.handlers.length}位` : '') +
                        '处理中'}
                    </Text>
                  )}
                </View>
                <View className="qf-task-item-caption">
                  <Text>申请时间：</Text>
                  {item.applyTime}
                </View>
                {item.overTime && (
                  <View className="qf-task-item-caption">
                    <Text>超时时间：</Text>
                    <Text style={item.overTime ? { color: 'red' } : {}}>{item.overTime}</Text>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      );
    }

    return <View style={{ color: 'gray', padding: 10 }}>暂无数据</View>;
  };

  return (
    <View>
      {!(flowCode || userCode || deptCode) && (
        <View style={{ padding: '20rpx' }}>
          <RadioGroup onChange={handleSelectChange}>
            <Label>
              <Radio color="#2A82E4" value="flowType" checked={searchType === 'flowType'}></Radio>
              <Text>按任务类型</Text>
            </Label>
            <Label>
              <Radio
                style={{ marginLeft: 10 }}
                color="#2A82E4"
                value="organization"
                checked={searchType === 'organization'}
              ></Radio>
              <Text>按组织架构</Text>
            </Label>
          </RadioGroup>
        </View>
      )}
      {render()}
    </View>
  );
}
