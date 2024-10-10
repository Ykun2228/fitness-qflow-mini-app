import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Image } from '@tarojs/components';
import request from '../../utils/request';
import './index.scss';

const TaskCenter = forwardRef((props, ref) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('todo');
  const [taskViewType, setTaskViewType] = useState('todo');
  const [pageIndex, setPageIndex] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const listElemRef = useRef(null);
  const count = useRef(0);
  const loadVersion = useRef(0);
  const loadIndexStack = useRef([]);
  const PAGE_SIZE = 10;

  const loadSumary = () => {
    request
      .post('/qflow/order/query/summary', {
        key: '',
      })
      .then((res) => {
        const data = res.data?.data;
        const summary = data?.summary || {};
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const loadData = (version, index = 1) => {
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
          page: {
            index: index,
            size: PAGE_SIZE,
          },
        },
        {
          showLoading: index === 1,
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
      });
  };

  useEffect(() => {
    const newVersion = loadVersion.current + 1;
    loadVersion.current = newVersion;
    loadIndexStack.current = [];
    loadData(newVersion);
  }, []);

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
    Taro.navigateTo({ url: `/pages/detail/index?orderId=${item.orderId}&taskOrderId=${item.taskOrderId}` });
  };

  const onNewTaskClick = () => {
    Taro.navigateTo({ url: `/pages/list/index`, params: { flowCode: '' } });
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
          }}>
          <View className="qf-task-item-caption">任务类型</View>
          <View style={{ fontSize: '32rpx' }}>{item.flowName}</View>
          {item.orderStatus === 'ing' && (taskViewType === 'todo' || taskViewType === 'cc') ? (
            <View className="qf-task-item-caption">
              <Text>当前节点：</Text>
              {item.currentNodeName}
            </View>
          ) : null}
          {taskViewType === 'apply' ? (
            <View className="qf-task-item-caption">
              {item?.overTime ? (
                <Text style={{ color: '#D43030' }}>{item?.handlers[0]?.userName}处理超时</Text>
              ) : (
                <Text>{item?.handlers[0]?.userName}处理中</Text>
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
          {item.orderStatus !== 'over' && taskViewType === 'apply' ? (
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

  const refreshLoad = () => {
    setScrollTop(Math.random());

    setPageIndex(1);
    setTasks([]);
    const newVersion = loadVersion.current + 1;
    loadVersion.current = newVersion;
    loadIndexStack.current = [];
    loadData(newVersion);
  };

  useEffect(() => {
    refreshLoad();
  }, [taskViewType]);

  const setTabSelected = (tab) => {
    setTab(tab);
    if (tab === 'todo') {
      setTaskViewType('todo');
    } else if (tab === 'done') {
      setTaskViewType('done');
    } else if (tab === 'apply') {
      setTaskViewType('apply');
    } else if (tab === 'cc') {
      setTaskViewType('cc');
    } else if (tab === 'reminder') {
      setTaskViewType('todo');
    } else if (tab === 'upcoming') {
      setTaskViewType('todo');
    } else if (tab === 'overtime') {
      setTaskViewType('todo');
    }
  };

  const handleSearchChange = (e) => {
    const searchValue = e.target.value;
    setSearchText(searchValue);
  };

  const handleSearchSubmit = () => {
    refreshLoad();
  };

  return (
    <View className="task-center">
      <View className="header">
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
          <View
            className={`tab ${tab === 'reminder' ? 'tab-selected' : ''}`}
            onClick={() => setTabSelected('reminder')}>
            催办 <Text className="tab-count"></Text>
          </View>
          <View
            className={`tab ${tab === 'upcoming' ? 'tab-selected' : ''}`}
            onClick={() => setTabSelected('upcoming')}>
            即将超时 <Text className="tab-count"></Text>
          </View>
          <View
            className={`tab ${tab === 'overtime' ? 'tab-selected' : ''}`}
            onClick={() => setTabSelected('overtime')}>
            已超时 <Text className="tab-count"></Text>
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
        </View>
      </View>
      <ScrollView
        className="task-list"
        scrollY
        enableBackToTop={true}
        refresherEnabled={true}
        onRefresherRefresh={refreshLoad}
        scrollTop={scrollTop}
        lowerThreshold={50}
        onScrollToLower={handleScrollToLower}
        ref={listElemRef}>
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
