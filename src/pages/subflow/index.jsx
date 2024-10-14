import { useState, useEffect } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Tags } from '@tarojs/components';
import { AtTabs, AtTabsPane } from 'taro-ui';
import 'taro-ui/dist/style/components/tab-bar.scss';
import request from '@/utils/request';
import utils from '@/utils/utils';
import './index.scss';

export default function SubFlowPage(props) {
  const [detail, setDetail] = useState({});
  const [loading, setLoading] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  const handleSubItemClick = (orderId) => {
    Taro.navigateTo({
      url: utils.wrapPath(`/pages/detail/index?orderId=${orderId}`)
    });
  };

  const loadData = (orderId, parentTaskOrderId) => {
    setLoading(true);
    request
      .get(
        '/qflow/order/query/sub_order_detail',
        {
          orderId,
          parentTaskOrderId
        },
        {
          showLoading: true
        }
      )
      .then((res) => {
        setDetail(res.data.data);
      })
      .catch((e) => {
        console.error(e);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  Taro.useLoad((options) => {
    loadData(options.orderId, options.parentTaskOrderId);
  });

  const [current, setCurrent] = useState(0);

  const handleClick = (value) => {
    setCurrent(value);
  };

  const renderTabs = () => {
    const { subOrderItems } = detail;

    const tabList = subOrderItems?.map((item, index) => ({ title: `${item.orderStatus} (${item.count})` }));
    return (
      <View style={{ background: 'white' }}>
        <AtTabs current={current} tabList={tabList} onClick={handleClick}>
          {detail.subOrderItems?.map((item, index) => (
            <AtTabsPane current={current} index={index} key={index}>
              {item?.subList.length > 0 ? (
                <View style={{ padding: 15, fontSize: 16 }}>
                  {item?.subList.map((subItem) => (
                    <View
                      key={subItem.orderId}
                      style={{ border: '1px solid #E5E5E5', padding: 10, marginBottom: 5 }}
                      onClick={() => handleSubItemClick(subItem.orderId)}>
                      <Text>{subItem.subName}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={{ textAlign: 'center', padding: 50, fontSize: 16 }}>暂无</View>
              )}
            </AtTabsPane>
          ))}
        </AtTabs>
      </View>
    );

    return (
      <View>
        <View style={{ fontSize: 14, padding: '0 20px' }}>
          <View style={{ position: 'relative', height: 40, overflow: 'visible', lineHeight: '36px' }}>
            <Text style={{ fontSize: 12, color: '#aaa' }}>处理进度</Text>
            <Text style={{ fontSize: 36 }}>{detail?.doingCount || 0}</Text>/{detail?.totalCount || 0}
          </View>
        </View>
        <AtTabBar
          fixed
          tabList={subOrderItems?.map((item, index) => ({ title: item.title, iconType: 'bullet-list' }))}
          onClick={handleClick}
          current={current}
        />
        <View style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', padding: '10px 0', fontSize: 14 }}>
          {subOrderItems?.map((item, index) => (
            <View>
              {item.orderStatus} ({item.count})
            </View>
          ))}
        </View>
      </View>
    );
  };

  return <View>{renderTabs()}</View>;
}
