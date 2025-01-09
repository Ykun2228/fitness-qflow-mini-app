import { useState, useEffect, useRef, useCallback, useImperativeHandle } from 'react';
import Taro from '@tarojs/taro';
import { View, Text } from '@tarojs/components';
import request from '@/utils/request';
import utils from '@/utils/utils';

const style = {
  item: {
    padding: '10px 5px',
    cursor: 'pointer',
    overflow: 'visible'
  },
  selected: {
    backgroundColor: '#E5E5E5'
  },
  container: {
    display: 'flex',
    justifyContent: 'center',
    gap: '30rpx',
    margin: '0 10px 0'
  },
  number: {
    fontSize: '42rpx',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  desc: {
    fontSize: '24rpx',
    marginTop: 0,
    textAlign: 'center'
  }
};

export default function Summary(props, ref) {
  const { dataVersion, type, status, onSelect } = props;
  const [data, setData] = useState({});
  const [open, setOpen] = useState(false);

  const gotoSubOverdue = () => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/subOverdue/index`)
    });
  };

  const loadData = () => {
    request
      .get('/qflow/order/query/count', {
        params: {}
      })
      .then((res) => {
        setData(res.data.data);

        const origin = Taro.getEnv() === Taro.ENV_TYPE.WEB ? window.corsOrigin : null;
        if (origin) {
          window.parent.postMessage(
            {
              type: 'taskCount',
              data: res.data.data
            },
            origin
          );
        }
      });
  };

  const onClick = (i) => {
    if (status === i) {
      onSelect(-1);
    } else {
      onSelect(i);
    }
  };

  useEffect(() => {
    loadData();
  }, [dataVersion]);

  return (
    <View style={style.container}>
      <View style={{ ...style.item, ...(status === 0 ? style.selected : {}) }} onClick={onClick.bind(0, 0)}>
        <View style={style.number}>{data.allTodo || 0}</View>
        <View style={style.desc}>全部待办</View>
      </View>
      <View style={{ ...style.item, ...(status === 1 ? style.selected : {}) }} onClick={onClick.bind(1, 1)}>
        <View style={{ ...style.number, color: '#D43030' }}>{data.overdue || 0}</View>
        <View style={style.desc}>已超时</View>
      </View>
      <View style={{ ...style.item, ...(status === 2 ? style.selected : {}) }} onClick={onClick.bind(2, 2)}>
        <View style={style.number}>{data.soonOverdue || 0}</View>
        <View style={style.desc}>即将超时</View>
      </View>
      {type === 'todo' ? (
        <View style={{ ...style.item, ...(status === 3 ? style.selected : {}) }} onClick={onClick.bind(3, 3)}>
          <View style={style.number}>{data.urge || 0}</View>
          <View style={style.desc}>催办</View>
        </View>
      ) : null}
      {data.subordinates > 0 && type === 'todo' ? (
        <View style={{ ...style.item, ...(status === 4 ? style.selected : {}) }} onClick={gotoSubOverdue}>
          <View style={style.number}>{data.subOverdue || 0}</View>
          <View style={style.desc}>团队超时</View>
        </View>
      ) : null}
    </View>
  );
}
