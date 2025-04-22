import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import { View, Text, Label, Input, Select, ScrollView, Skeleton, Image, RadioGroup, Radio } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';
import Summary from './Summary';

const TaskCenter = forwardRef((props, ref) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('todo');
  const [taskViewType, setTaskViewType] = useState('todo');
  const [pageIndex, setPageIndex] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState(-1);
  const [flowCode, setFlowCode] = useState('');
  const [flowName, setFlowName] = useState('');
  const [flowCodeList, setFlowCodeList] = useState([]);
  const [dataVersion, setDataVersion] = useState(0);
  const [categoryVisible, setCategoryVisible] = useState(false);
  const listElemRef = useRef(null);
  const count = useRef(0);
  const loadVersion = useRef(0);
  const pullHoldTime = useRef(0);
  const loadIndexStack = useRef([]);
  const PAGE_SIZE = 10;

  const loadCategory = () => {
    request
      .get('/qflow/order/query/flow_suggest', {
        key: searchText,
        taskViewType: taskViewType,
        overdue: status === 1,
        soonOverdue: status === 2,
        urge: status === 3
      })
      .then((res) => {
        setFlowCodeList(
          res.data.data.map((item) => {
            return {
              label: item.flowName,
              value: item.flowCode
            };
          })
        );
      })
      .catch((e) => {});
  };

  Taro.useDidShow(() => {
    // refreshLoad();
  });

  useEffect(() => {
    loadCategory();
  }, [status, tab, searchText]);

  const queryNewStart = () => {
    setTimeout(() => {
      queryNew();
    }, 10000);
  };

  useEffect(() => {
    queryNewStart();
  }, []);

  useEffect(() => {
    // if (dataVersion) {
    //   refreshLoad(false);
    // }
  }, [dataVersion]);

  usePullDownRefresh(() => {
    refreshLoad();
  });

  const queryNew = () => {
    request
      .get('/qflow/order/query/get_todo_update')
      .then((res) => {
        const newDataVersion = res.data?.data;
        if (newDataVersion) {
          setDataVersion(newDataVersion);
        }
      })
      .finally((e) => {
        queryNewStart();
      });
  };

  const loadData = (version, index = 1, showLoading) => {
    if (loadIndexStack.current[index]) {
      return;
    }

    setLoading(true);
    loadIndexStack.current[index] = true;

    request
      .post(
        '/qflow/order/query/' + taskViewType + 'List',
        {
          key: searchText,
          flowCode: flowCode,
          overdue: status === 1,
          soonOverdue: status === 2,
          urge: status === 3,
          page: {
            index: index,
            size: PAGE_SIZE
          }
        },
        {
          showLoading
        }
      )
      .then((res) => {
        if (version < loadVersion.current) {
          return;
        }

        const data = res.data?.data;
        const resList = data?.data || [];
        const totalCount = data?.totalCount;

        setTasks((prevTasks) => [...prevTasks, ...resList]);

        count.current = totalCount;
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
        Taro.stopPullDownRefresh();
      });
  };

  // useEffect(() => {
  //   const newVersion = loadVersion.current + 1;
  //   loadVersion.current = newVersion;
  //   loadIndexStack.current = [];
  //   loadData(newVersion);
  //   loadCategory();
  // }, []);

  const handleScrollToLower = () => {
    if (tasks.length < count.current && !loading) {
      setPageIndex((prevPageIndex) => {
        const newPageIndex = prevPageIndex + 1;
        loadData(loadVersion.current, newPageIndex);
        return newPageIndex;
      });
    }
  };

  const onItemClick = (item, index) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/detail/index?orderId=${item.orderId}&taskOrderId=${item.taskOrderId}`)
    });
  };

  const onNewTaskClick = () => {
    Taro.navigateTo({ url: utils.wrapPath(`/pages/list/index`), params: { flowCode: '' } });
  };

  const renderItems = () => {
    const items = [];
    for (let i = 0; i < tasks.length; i++) {
      const item = tasks[i];
      items.push(
        <View
          key={item.orderId + item.taskOrderId}
          className="qf-task-item"
          onClick={() => {
            onItemClick(item, i);
          }}
        >
          <View className="qf-task-item-caption">任务类型</View>
          <View style={{ fontSize: '32rpx' }}>{item.flowName}</View>
          {item.orderStatus === 'ing' && (taskViewType === 'todo' || taskViewType === 'cc') ? (
            <View className="qf-task-item-caption">
              <Text>当前节点：</Text>
              {item.currentNodeName}
            </View>
          ) : null}
          {item.orderStatus !== 'over' && taskViewType === 'apply' ? (
            <View className="qf-task-item-caption">
              {item?.overTime ? (
                <Text style={{ color: '#D43030' }}>{item?.handlers?.[0]?.userName}处理超时</Text>
              ) : (
                <Text>{item?.handlers?.[0]?.userName}处理中</Text>
              )}
            </View>
          ) : null}
          {taskViewType !== 'apply' ? (
            <View className="qf-task-item-caption">
              {item?.initiator?.userName}发起
              {item?.overTime || item?.remainingTime ? <Text>&nbsp;&nbsp;|&nbsp;&nbsp;</Text> : ''}
              {item?.overTime && item.orderStatus !== 'over' ? (
                <Text style={{ color: '#D43030' }}>{'超时' + item?.overTime}</Text>
              ) : (
                ''
              )}
              {item?.remainingTime ? '剩余' + item?.remainingTime : ''}
            </View>
          ) : null}
          {taskViewType === 'apply' ? (
            <View className="qf-task-item-caption">{item?.applyTime ? item?.applyTime + '发起' : ''}</View>
          ) : null}
          {item.orderStatus !== 'over' && taskViewType === 'cc' ? (
            <View className="qf-task-item-caption">{item?.handleTime ? item?.handleTime + '接收' : ''}</View>
          ) : null}
          {item.orderStatus !== 'over' && taskViewType === 'done' ? (
            <View className="qf-task-item-caption">{item?.handleTime ? item?.handleTime + '处理' : ''}</View>
          ) : null}

          {item.orderStatus === 'over' &&
          (taskViewType === 'done' || taskViewType === 'apply' || taskViewType === 'cc') ? (
            <View className="qf-task-item-caption">
              {item?.finishTime ? item?.finishTime + ' ｜ ' : ''}
              {['已撤销', '已拒绝'].includes(item.orderUserStatus) ? (
                <Text style={{ color: '#D43030' }}>{'任务' + item.orderUserStatus}</Text>
              ) : (
                '任务' + item.orderUserStatus
              )}
            </View>
          ) : null}
        </View>
      );
    }
    return items;
  };

  const refreshLoad = (showLoading = true) => {
    setScrollTop(Math.random());

    setPageIndex(1);
    setTasks([]);
    const newVersion = loadVersion.current + 1;
    loadVersion.current = newVersion;
    loadIndexStack.current = [];
    loadData(newVersion, 1, showLoading && true);
  };

  useEffect(() => {
    refreshLoad();
  }, [taskViewType, flowCode, status]);

  const setTabSelected = (tab) => {
    setTab(tab);
    if (tab === 'todo') {
      setTaskViewType('todo');
      setStatus(-1);
    } else if (tab === 'done') {
      setTaskViewType('done');
      setStatus(-1);
    } else if (tab === 'apply') {
      setTaskViewType('apply');
      setStatus(-1);
    } else if (tab === 'cc') {
      setTaskViewType('cc');
      setStatus(-1);
    } else if (tab === 'reminder') {
      setTaskViewType('todo');
      setStatus(3);
    } else if (tab === 'upcoming') {
      setTaskViewType('todo');
      setStatus(2);
    } else if (tab === 'overtime') {
      setTaskViewType('todo');
      setStatus(1);
    }
    setFlowCode('');
  };

  const handleSearchChange = (e) => {
    const searchValue = e.target.value;
    setSearchText(searchValue);
    setFlowCode('');
  };

  const handleSearchSubmit = () => {
    refreshLoad();
  };

  const onSelectChange = (e) => {
    const selectedValue = e.detail.value;
    setFlowCode(selectedValue);
    setCategoryVisible(false);
  };

  const gotoSubOverdue = () => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/subOverdue/index`)
    });
  };

  const onStatusChange = (value) => {
    setStatus(value);

    setTab('todo');
    setTaskViewType('todo');
  };

  return (
    <View className="task-center">
      <View className="header">
        <Summary dataVersion={dataVersion} status={status} type="todo" onSelect={onStatusChange} />
        <View className="tabs">
          <View className={`tab ${tab === 'todo' ? 'tab-selected' : ''}`} onClick={() => setTabSelected('todo')}>
            待处理 <Text className="tab-count"></Text>
          </View>
          <View className={`tab ${tab === 'done' ? 'tab-selected' : ''}`} onClick={() => setTabSelected('done')}>
            已处理 <Text className="tab-count"></Text>
          </View>
          <View className={`tab ${tab === 'apply' ? 'tab-selected' : ''}`} onClick={() => setTabSelected('apply')}>
            我发起的 <Text className="tab-count"></Text>
          </View>
          <View className={`tab ${tab === 'cc' ? 'tab-selected' : ''}`} onClick={() => setTabSelected('cc')}>
            抄送我的 <Text className="tab-count"></Text>
          </View>
        </View>
        <View className="search-bar">
          <Input
            type="text"
            placeholder="搜索任务"
            className="search-input"
            onInput={handleSearchChange}
            onConfirm={handleSearchSubmit}
          />
          <View className="filter-button" onClick={() => setCategoryVisible(true)}>
            {flowCodeList.find((option) => option.value === flowCode)?.label || '筛选任务类型'}{' '}
          </View>
        </View>
        <AtFloatLayout isOpened={categoryVisible} title="请选择" onClose={() => setCategoryVisible(false)}>
          <ScrollView style={{ height: 300 }} scrollY>
            <RadioGroup className="qf-checkbox-group-vertical">
              {flowCodeList?.map((option) => (
                <View
                  key={option.value}
                  onClick={() => {
                    if (flowCode && option.value === flowCode) {
                      setFlowCode('');
                    } else {
                      setFlowCode(option.value);
                    }
                    setCategoryVisible(false);
                  }}
                >
                  <Radio color="#2A82E4" value={option.value} checked={option.value === flowCode}></Radio>
                  <Text class="radio-text">{option.label}</Text>
                </View>
              ))}
            </RadioGroup>
          </ScrollView>
        </AtFloatLayout>
      </View>
      <ScrollView
        className="task-list"
        scrollY
        enableBackToTop={true}
        refresherEnabled={true}
        refresherTriggered={refreshing}
        onRefresherRefresh={() => {
          setRefreshing(true);
          refreshLoad();
        }}
        scrollTop={scrollTop}
        lowerThreshold={50}
        onTouchEnd={(e) => {
          if (Taro.getEnv()?.toLowerCase() === 'lark') {
            if (e?.touches?.length === 0 && pullHoldTime?.current) {
              refreshLoad();
            }
          }
        }}
        onScroll={(e) => {
          if (Taro.getEnv()?.toLowerCase() === 'lark') {
            if (e.detail.scrollTop < -50) {
              pullHoldTime.current = Date.now();
            } else {
              pullHoldTime.current = 0;
            }
          }
        }}
        onScrollToLower={handleScrollToLower}
        ref={listElemRef}
      >
        {tasks.length ? (
          renderItems()
        ) : (
          <View style={{ textAlign: 'center', fontSize: 14, color: 'gray', margin: 50 }}>暂无任务</View>
        )}
        {tasks.length ? (
          <View style={{ background: '#fff', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
            {pageIndex > 1 && loading ? '加载中' : ''}
          </View>
        ) : null}
      </ScrollView>
      <View className="qf-float-newtask" onClick={onNewTaskClick}>
        <Image
          className="qf-float-newtask-icon"
          src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB3aWR0aD0iMzYiIGhlaWdodD0iMzYiIHZpZXdCb3g9IjAgMCAzNiAzNiIgZmlsbD0ibm9uZSI+CjxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIzNiIgaGVpZ2h0PSIzNiIgID4KPC9yZWN0Pgo8cGF0aCBkPSJNMjAuNyAxNS4yOTk5TDIwLjcgMS43OTk5M0wxNS4zIDEuNzk5OTNMMTUuMyAxNS4yOTk5TDEuNzk5OTkgMTUuMjk5OUwxLjc5OTk5IDIwLjY5OTlMMTUuMyAyMC42OTk5TDE1LjMgMzQuMTk5OUwyMC43IDM0LjE5OTlMMjAuNyAyMC42OTk5TDM0LjIgMjAuNjk5OUwzNC4yIDE1LjI5OTlMMjAuNyAxNS4yOTk5WiIgZmlsbC1ydWxlPSJldmVub2RkIiAgZmlsbD0iI2ZmZmZmZiIgPgo8L3BhdGg+Cjwvc3ZnPg=="
        />
      </View>
    </View>
  );
});

export default TaskCenter;
