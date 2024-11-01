import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';
import { debounce } from 'lodash';
import request from '@/utils/request';
import utils from '@/utils/utils';
import FormComponent from '@/components/FormComponent';
import Context from '@/components/FormComponent/Context';
import FlowForm from '@/components/FormComponent/FlowForm';
import './index.scss';

export default function HandlePage(props) {
  const formRef = useRef();
  const taskRef = useRef(null);
  const [data, setData] = useState({});
  const [initData, setInitData] = useState({});
  const [formDataValues, setFormDataValues] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [remoteOptionContext, setRemoteOptionContext] = useState({});
  const [values, setValues] = useState({});

  const loadData = () => {
    setLoading(true);
    request
      .post(
        '/qflow/order/toHandle',
        {
          orderId: taskRef.current.orderId,
          taskOrderId: taskRef.current.taskOrderId,
          operateType: taskRef.current.operateType
        },
        {
          showLoading: true
        }
      )
      .then((res) => {
        const d = res.data?.data;
        if (!d) {
          return;
        }
        setData(res.data.data);

        const components = res.data.data?.formSchema?.components || [];
        setComponents(components);

        const initData = res.data.data?.initData || {};
        setInitData(initData);

        loadDraft();
      })
      .catch((e) => {
        setLoading(false);
      });
  };

  const loadDraft = () => {
    if (taskRef.current.taskOrderId) {
      request
        .post(`/qflow/order/draft/task/query/v1`, {
          orderId: taskRef.current.orderId,
          taskOrderId: taskRef.current.taskOrderId,
          operateType: taskRef.current.operateType
        })
        .then((res) => {
          const draftData = res.data.data;
          if (draftData) {
            Taro.showModal({
              title: '草稿提示',
              content: '检测到有未提交的草稿，是否继续编辑？',
              showCancel: true,
              cancelText: '删除草稿',
              confirmText: '继续编辑',
              success: function (res) {
                if (res.confirm) {
                  setFormDataValues(draftData?.formData?.values || []);
                } else {
                  request
                    .post(`/qflow/order/draft/task/clear/v1`, {
                      orderId: taskRef.current.orderId,
                      taskOrderId: taskRef.current.taskOrderId,
                      operateType: taskRef.current.operateType
                    })
                    .then(() => {
                      Taro.showToast({ title: '草稿已删除', icon: 'success', duration: 2000 });
                    });
                }
              }
            });
          }
        });
    }
  };

  Taro.useLoad((options) => {
    taskRef.current = {
      orderId: parseInt(options.orderId, 10),
      taskOrderId: options.taskOrderId,
      operateType: options.operateType
    };

    loadData();
  });

  const onSave = (formData) => {
    const postData = {
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      orderId: data.orderId,
      taskOrderId: data.taskOrderId,
      operateType: taskRef.current.operateType,
      formData: {
        values: formData
      }
    };

    request.post('/qflow/order/handle', postData).then((res) => {
      Taro.showToast({
        title: '操作成功',
        icon: 'success',
        duration: 2000
      });
      Taro.navigateBack();
    });
  };

  const saveDraft = useCallback(
    debounce((data) => {
      const postData = {
        orderId: data.orderId,
        taskOrderId: data.taskOrderId,
        operateType: data.operateType,
        formData: {
          values: data.formData
        }
      };
      request.post('/qflow/order/draft/task/save/v1', postData).then((res) => {});
    }, 2000),
    []
  );

  const onFormChange = (changedValues, formData) => {
    saveDraft({
      orderId: taskRef.current.orderId,
      taskOrderId: taskRef.current.taskOrderId,
      operateType: taskRef.current.operateType,
      formData,
      components
    });
  };

  return (
    <View>
      <View
        style={{
          background: '#fff',
          overflow: 'auto',
          height: '100vh',
          padding: '15px 15px 100px 15px',
          boxSizing: 'border-box'
        }}>
        {data.flowCode && (
          <FlowForm
            ref={formRef}
            flowParams={{
              flowCode: data.flowCode,
              flowVersion: data.flowVersion,
              taskNodeId: data.taskNodeId,
              taskOrderId: data.taskOrderId,
              operateType: taskRef.current.operateType
            }}
            components={components}
            initData={initData}
            initFormDataValues={formDataValues}
            onSubmit={onSave}
            onChange={onFormChange}
          />
        )}
      </View>
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          padding: utils.isFullScreen ? '5px 15px 20px 15px' : '5px 15px',
          width: '100%',
          boxSizing: 'border-box'
        }}>
        <Button
          type="primary"
          onClick={() => {
            formRef?.current?.submit();
          }}>
          确认
        </Button>
      </View>
    </View>
  );

  return (
    <Context.Provider value={{ remoteOptionContext }}>
      <Form className="qf-form" ref={formRef} onSubmit={onSubmit}>
        <View style={{ overflow: 'auto', height: '100vh', padding: '15px 15px 100px 15px', boxSizing: 'border-box' }}>
          {components.map((item) => (
            <FormComponent
              key={item.fieldId}
              config={item}
              value={values?.[item.fieldId]}
              components={components}
              onChange={onChange}
            />
          ))}
        </View>
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            padding: utils.isFullScreen ? '5px 15px 20px 15px' : '5px 15px',
            width: '100%',
            boxSizing: 'border-box'
          }}>
          <Button type="primary" onClick={onSubmit}>
            确认
          </Button>
        </View>
      </Form>
    </Context.Provider>
  );
}
