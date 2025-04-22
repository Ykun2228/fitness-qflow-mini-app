import { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, Button, ScrollView, Skeleton, Image, Video } from '@tarojs/components';
import Taro from '@tarojs/taro';
import request from '@/utils/request';
import utils from '@/utils/utils';
import Chart from './Chart';
import AuthImage from '@/components/AuthImage';
import AuthVideo from '@/components/AuthVideo';
import AuthFile from '@/components/AuthFile';
import './index.scss';

const styles = {
  progressContainer: {
    display: 'flex',
    alignItems: 'stretch'
  },
  progressLabel: {
    width: '150px',
    textAlign: 'left',
    fontWeight: 'bold',
    fontSize: '28rpx'
  },
  progressIconContainer: {
    width: '14px',
    margin: '0 15px'
  },
  progressIcon: {
    width: 14,
    height: 14,
    marginTop: 2,
    borderRadius: 7
  },
  progressLine: {
    height: '100%',
    width: 0,
    marginLeft: 6,
    borderLeft: '2rpx solid'
  },
  progressContent: {
    flex: 1,
    marginBottom: 30
  },
  progressContentItem: {
    marginBottom: 10
  },
  progressContentLabel: {
    marginBottom: 5,
    fontWeight: 'bold',
    fontSize: '28rpx'
  },
  progressContentTime: {
    color: '#aaa',
    fontSize: '28rpx'
  },
  progressContentOpinion: {
    color: '#aaa',
    fontSize: '28rpx'
  },
  progressContentRemark: {
    fontWeight: 'bold',
    fontSize: '28rpx'
  }
};

const TaskDetail = (props) => {
  const { task } = props;
  const [data, setData] = useState({});
  const [operateType, setOperateType] = useState('');
  const taskDetailRef = useRef(null);
  const taskRef = useRef(null);
  const isMounted = useRef(true);

  Taro.useLoad((options) => {
    taskRef.current = {
      orderId: parseInt(options.orderId, 10),
      taskOrderId: options.taskOrderId
    };
  });

  Taro.useDidShow(() => {
    loadData();
  });

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const loadData = useCallback(() => {
    if (!taskRef.current) {
      return;
    }
    request
      .get(
        '/qflow/order/query/order_detail',
        {
          orderId: taskRef.current.orderId,
          taskOrderId: taskRef.current.taskOrderId
        },
        { showLoading: true }
      )
      .then((res) => {
        const d = res.data.data;
        if (taskRef.current.orderId && d?.orderBase?.orderId !== taskRef.current.orderId) {
          return;
        }
        setData(d);

        if (taskRef.current && d?.orderBase?.taskOrderId) {
          taskRef.current.taskOrderId = d?.orderBase?.taskOrderId;
        }

        if (taskDetailRef.current) {
          taskDetailRef.current.scrollTop = 0;
        }
      })
      .catch((error) => {
        console.error('Error loading data:', error.toString());
        Taro.showToast({ title: error.toString() || '加载数据失败', icon: 'none' });
      });
  }, []);

  const queryUpdateStart = useCallback(() => {
    if (!isMounted.current) {
      return;
    }
    setTimeout(() => {
      queryUpdate();
    }, 10000);
  }, []);

  const queryUpdate = useCallback(() => {
    if (!taskRef.current) {
      queryUpdateStart();
      return;
    }
    request
      .get('/qflow/order/query/get_order_detail_update', {
        orderId: taskRef.current?.orderId
      })
      .then((res) => {
        const shouldUpdate = res.data.data;
        if (shouldUpdate) {
          loadData();
        }
      })
      .finally(() => {
        queryUpdateStart();
      });
  }, [queryUpdateStart, loadData]);

  useEffect(() => {
    queryUpdateStart();
  }, [queryUpdateStart]);

  const onDone = (type) => {
    loadData();

    const selfRefreshTypes = ['accept', 'remark', 'cc', 'urge'];
    if (!selfRefreshTypes.includes(type)) {
      props.onDone(taskRef.current);
    }
  };

  const onOperateButtonClick = useCallback(
    (button) => {
      const operateType = button.operateType;
      if (operateType === 'accept') {
        request
          .post('/qflow/order/toHandle', {
            orderId: taskRef.current?.orderId,
            taskOrderId: taskRef.current?.taskOrderId,
            operateType: operateType
          })
          .then((res) => {
            const data = res?.data?.data;
            const postData = {
              flowCode: data.flowCode,
              flowVersion: data.flowVersion,
              orderId: data.orderId,
              taskOrderId: data.taskOrderId,
              operateType: operateType,
              formData: {}
            };
            request.post('/qflow/order/handle', postData).then(() => {
              Taro.showToast({ title: '领取成功', icon: 'success' });
              onDone(operateType);
            });
          });
      } else if (operateType === 'applySubFlow') {
        Taro.navigateTo({
          url: utils.wrapPath(
            `/pages/new/index?flowCode=${button.subFlowCode}&parentOrderId=${taskRef.current?.orderId}`
          )
        });
      } else {
        setOperateType(operateType);
        Taro.navigateTo({
          url: utils.wrapPath(
            `/pages/handle/index?orderId=${taskRef.current?.orderId}&taskOrderId=${taskRef.current?.taskOrderId}&operateType=${operateType}`
          )
        });
      }
    },
    [onDone]
  );

  if (false) {
    return (
      <View className="qf-task-main">
        <View
          style={{
            padding: 30,
            fontSize: '32rpx',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          <Text style={{ color: 'grey' }}>请先选择任务</Text>
        </View>
      </View>
    );
  }

  const renderFieldValue = useCallback((field) => {
    const type = field?.type;
    const value = field?.value;
    if (type === 'comboBox') {
      return (
        field?.children?.map((child, key) => {
          return (
            <View
              key={key}
              className="qf-task-detail-rows"
              style={{
                background: '#EEF0F4',
                borderRadius: '16rpx',
                padding: 10,
                margin: '5px 0 10px 0'
              }}
            >
              {child?.values?.map((field, i) => {
                return (
                  <View className="qf-task-detail-subrow" key={i}>
                    <View className="qf-task-detail-label">{field.title}</View>
                    <View className="qf-task-detail-value">{renderFieldValue(field)}</View>
                  </View>
                );
              })}
            </View>
          );
        }) || '-'
      );
    } else if (type === 'video') {
      return (
        <View style={{ display: 'flex', flexWrap: 'wrap' }}>
          {value?.value?.map((url, i) => {
            return (
              <View key={i} className="upload-file" style={{ marginBottom: 10 }}>
                <AuthVideo className="upload-file-target" fileKey={url.path} />
              </View>
            );
          }) || '-'}
        </View>
      );
    } else if (type === 'img') {
      return (
        <View style={{ display: 'flex', flexWrap: 'wrap' }}>
          {value?.value?.map((url, i) => {
            return (
              <View key={i} className="upload-file" style={{ marginBottom: 10 }}>
                <AuthImage className="upload-file-target" mode="aspectFit" fileKey={url.path} />
              </View>
            );
          }) || '-'}
        </View>
      );
    } else if (type === 'file') {
      return (
        <View style={{ display: 'flex', flexWrap: 'wrap' }}>
          {value?.value?.map((url, i) => {
            return (
              <View key={i} className="upload-file" style={{ marginBottom: 10 }}>
                <AuthFile fileKey={url.path} className="upload-file-target" name={url.name} />
              </View>
            );
          }) || '-'}
        </View>
      );
    } else if (type === 'media') {
      return (
        <View style={{ display: 'flex', flexWrap: 'wrap' }}>
          {value?.value?.map((url, i) => {
            return (
              <View key={i} className="upload-file" style={{ marginBottom: 10 }}>
                {url.name.endsWith('.mp4') || url.name.endsWith('.avi') || url.name.endsWith('.mov') ? (
                  <AuthVideo fileKey={url.path} className="upload-file-target" />
                ) : (
                  <AuthImage className="uploading-file-target" mode="aspectFit" fileKey={url.path} />
                )}
              </View>
            );
          }) || '-'}
        </View>
      );
    } else if (type === 'group') {
      return (
        <View
          style={{
            background: '#EEF0F4',
            borderRadius: '16rpx',
            padding: 10,
            margin: '5px 0 10px 0'
          }}
        >
          {field?.children?.[0]?.values?.map((field, i) => {
            return (
              <View className="qf-task-detail-subrow" key={i}>
                <View className="qf-task-detail-label">{field.title}</View>
                <View className="qf-task-detail-value">{renderFieldValue(field)}</View>
              </View>
            );
          })}
        </View>
      );
    } else if (type === 'richText') {
      // return <View dangerouslySetInnerHTML={{ __html: value.text }}></View>;
    }

    if (value === null || value === undefined) {
      return '-';
    }

    // if (typeof value.text !== 'undefined') {
    //   return <View style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{value.text}</View>;
    // } else if (typeof value.number !== 'undefined') {
    //   return value.number;
    // } else if (value.range) {
    //   return value.range.from + ' ~ ' + value.range.to;
    // } else if (value.option) {
    //   return value.option.label;
    // } else if (value.options) {
    //   return value.options.map((option) => option.label).join('、');
    // } else if (value.urls) {
    //   return value.urls.join('、');
    // }
    if (value.dataType === 'string') {
      if (value.useType === 'option') {
        return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.label}</Text>;
      }
      return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value}</Text>;
    } else if (value.dataType === 'number') {
      return value.value;
    } else if (value.dataType === 'boolean') {
      return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value ? '是' : '否'}</Text>;
    } else if (value.dataType === 'datetime') {
      return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value}</Text>;
    } else if (value.dataType === 'datetimerange') {
      return (
        <Text style={{ whiteSpace: 'pre-wrap' }}>
          {value.value.start} ~ {value.value.end}
        </Text>
      );
    } else if (value.dataType === 'employee') {
      return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value?.name}</Text>;
    } else if (value.dataType === 'array') {
      if (value.useType === 'option') {
        return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.labels.join('、')}</Text>;
      } else if (value.useType === 'employee') {
        return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value.map((item) => item.name).join('、')}</Text>;
      }
      return <Text style={{ whiteSpace: 'pre-wrap' }}>{value.value?.join('、')}</Text>;
    }
  }, []);

  const onSubFlowClick = (progress) => {
    Taro.navigateTo({
      url: utils.wrapPath(
        `/pages/subflow/index?orderId=${data?.orderBase?.orderId}&parentTaskOrderId=${progress.parentTaskOrderId}`
      )
    });
  };

  return (
    <View className="qf-task-main">
      <ScrollView className="qf-task-detail" ref={taskDetailRef} scrollY>
        <View className="qf-task-detail-container qf-task-section">
          <View className="qf-task-detail-header">
            <View className="qf-task-detail-avatar" />
            <View>
              <View className="qf-task-detail-initiator">
                {data?.orderBase?.initiator.userName}{' '}
                {data?.orderBase?.initiator.deptName ? '(' + data?.orderBase?.initiator.deptName + ')' : ''}
              </View>
              <View className="qf-task-detail-start-time">发起时间：{data?.orderBase?.createdTime}</View>
            </View>
          </View>
          <View className="qf-task-detail-content">
            <View className="qf-task-detail-item" title={data?.orderBase?.orderId}>
              <View className="qf-task-detail-label">订单号</View>
              <View className="qf-task-detail-value">{data?.orderBase?.orderId}</View>
            </View>
            <View className="qf-task-detail-item" title={data?.orderBase?.currentNodeName}>
              <View className="qf-task-detail-label">当前节点</View>
              <View className="qf-task-detail-value">{data?.orderBase?.currentNodeName}</View>
            </View>
            <View className="qf-task-detail-item" title={data?.orderBase?.operationPersonnel?.userName}>
              <View className="qf-task-detail-label">运营负责人</View>
              <View className="qf-task-detail-value">{data?.orderBase?.operationPersonnel?.userName}</View>
            </View>
            <View className="qf-task-detail-item" title={data?.orderBase?.orderStatus}>
              <View className="qf-task-detail-label">任务状态</View>
              <View
                className="qf-task-detail-value"
                style={{
                  color: ['已撤销', '已拒绝'].includes(data?.orderBase?.orderStatus) ? '#D43030' : 'inherit'
                }}
              >
                {data?.orderBase?.orderStatus}
              </View>
            </View>
            {data?.orderBase?.cc?.length > 0 && (
              <View className="qf-task-detail-item" style={{ flex: 1 }}>
                <View className="qf-task-detail-label">抄送人</View>
                <View className="qf-task-detail-value">
                  {data?.orderBase?.cc?.map((cc, index) => (
                    <Text key={index}>
                      {cc.userName}
                      {cc.deptName ? '(' + cc.deptName + ')' : ''}
                      {index < data.orderBase.cc.length - 1 ? '、' : ''}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
        <View className="qf-task-section">
          <View className="qf-task-detail-subtitle">任务详情</View>
          <View style={{ minHeight: 100, marginTop: 10 }}>
            {data?.formData?.values?.map((field, index) => (
              <View className="qf-task-detail-row" key={index}>
                <View className="qf-task-detail-label">{field.title}</View>
                <View className="qf-task-detail-value">{renderFieldValue(field)}</View>
              </View>
            ))}
          </View>
        </View>

        {data?.chart ? (
          <View className="qf-task-section">
            <View className="qf-task-detail-subtitle">流程图</View>
            <View style={{ height: 'auto', width: '100%', overflow: 'auto' }}>
              <Chart data={data?.chart} />
            </View>
          </View>
        ) : null}

        <View className="qf-task-section">
          <View className="qf-task-detail-subtitle" style={{ marginBottom: 30 }}>
            处理进度
          </View>
          {data?.progress
            ? data.progress.map((progress, i) => (
                <View style={styles.progressContainer} key={i}>
                  <View style={styles.progressIconContainer}>
                    <View
                      style={{
                        ...styles.progressIcon,
                        background: progress.type === '当前处理人' ? '#2A82E4' : '#A6A6A6'
                      }}
                    ></View>
                    {i < data.progress.length - 1 ? (
                      <View
                        style={{
                          ...styles.progressLine,
                          borderLeftColor: progress.type === '当前处理人' ? '#2A82E4' : '#A6A6A6'
                        }}
                      ></View>
                    ) : null}
                  </View>
                  <View style={{ ...styles.progressLabel, display: 'none' }}>
                    <View>{progress.nodeName}</View>
                  </View>
                  <View style={styles.progressContent}>
                    <View style={styles.progressContentItem}>
                      <View style={styles.progressContentLabel}>{progress.nodeName}</View>
                      <View style={styles.progressContentRemark}>
                        {progress?.operateUser?.slice(0, 2).map((user, index) => (
                          <Text key={user.userCode}>
                            {index > 0 ? '、' : ''}
                            {user.userName}
                            {user.deptName ? ' (' + user.deptName + ')' : ''}
                          </Text>
                        ))}
                        {progress?.operateUser?.length > 2 && (
                          <Text
                            title={progress?.operateUser
                              ?.map((user, index) => user.userName + (user.deptName ? ' (' + user.deptName + ')' : ''))
                              .join('、')}
                          >
                            等共{progress?.operateUser?.length}位
                          </Text>
                        )}
                        {progress.operateType ? (
                          <Text
                            style={{
                              color:
                                progress.operateType === '驳回' || progress.operateType === '拒绝'
                                  ? '#D43030'
                                  : '#2a82e4',
                              marginLeft: progress?.operateUser?.length > 0 ? 5 : 0,
                              fontSize: '28rpx'
                            }}
                          >
                            {progress.operateType}
                          </Text>
                        ) : null}
                      </View>
                      <View style={styles.progressContentTime}>{progress.operateDate}</View>
                    </View>
                    {progress?.subProcessName && (
                      <View style={styles.progressContentItem}>
                        <View style={styles.progressContentOpinion}>子流程</View>
                        <View
                          style={{ border: '2rpx solid #e5e5e5', padding: 10 }}
                          onClick={onSubFlowClick.bind(this, progress)}
                        >
                          <View style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <View style={styles.progressContentRemark}>{progress.subProcessName}</View>
                            <View style={styles.progressContentRemark}>
                              已处理 {(progress?.totalCount || 0) - (progress.doingCount || 0)}/{progress.totalCount}
                            </View>
                          </View>
                          {progress.subProcessTime && (
                            <View style={styles.progressContentOpinion}>起始/截止时间 {progress.subProcessTime}</View>
                          )}
                          {progress.subProcessWaitTime && (
                            <View style={styles.progressContentOpinion}>等待时长 {progress.subProcessWaitTime}</View>
                          )}
                        </View>
                      </View>
                    )}
                    {progress?.operateData?.values?.map((field) => (
                      <View key={field.fieldId} style={styles.progressContentItem}>
                        <View style={styles.progressContentOpinion}>{field.title}</View>
                        <View style={styles.progressContentRemark}>{renderFieldValue(field)}</View>
                      </View>
                    ))}
                    {progress?.remark && (
                      <View style={styles.progressContentItem}>
                        <View style={styles.progressContentOpinion}>备注</View>
                        <View style={styles.progressContentRemark}>{progress?.remark}</View>
                      </View>
                    )}
                  </View>
                </View>
              ))
            : null}
        </View>
      </ScrollView>
      <ScrollView
        className="qf-task-main-operations"
        style={{ height: utils.isFullScreen ? '140rpx' : '120rpx' }}
        scrollX
      >
        {data?.operateButtons?.map((button, index) => (
          <Button
            key={index}
            className={
              'qf-task-main-operatebutton' +
              (button.operateType === 'pass' ? ' qf-task-main-operatebutton-primary' : '')
            }
            onClick={onOperateButtonClick.bind(button, button)}
          >
            {button.alias}
          </Button>
        ))}
      </ScrollView>
    </View>
  );
};

export default TaskDetail;
