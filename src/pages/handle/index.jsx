import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';
import { debounce } from 'lodash';
import request from '@/utils/request';
import utils from '@/utils/utils';
import FormComponent from '@/components/FormComponent';
import Context from '@/components/FormComponent/Context';
import './index.scss';

export default function HandlePage(props) {
  const formRef = useRef();
  const taskRef = useRef(null);
  const [data, setData] = useState({});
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
        setData(d);
        setComponents(d?.formSchema?.components || []);
        setLoading(false);

        const initData = d?.initData || {};
        if (formRef.current) {
          const values = {};
          Object.keys(initData).forEach((key) => {
            const v = initData[key];
            if (v.childrenValues) {
              const component = components.find((c) => c.fieldId === key);
              if (component?.type === 'group') {
                values[key] = {};
                const childrenValues = v.childrenValues[0];
                Object.keys(childrenValues || {}).forEach((ckey) => {
                  const v = childrenValues[ckey];
                  values[key][ckey] = v.initValues ?? v.defaultValues ?? null;
                });
              } else if (component?.type === 'comboBox') {
                values[key] = v.childrenValues?.map((childrenValue) => {
                  const cValue = {};
                  Object.keys(childrenValue || {}).forEach((ckey) => {
                    const cv = childrenValue[ckey];
                    cValue[ckey] = cv.initValues ?? cv.defaultValues ?? null;
                  });
                  return cValue;
                });
              }
            } else {
              values[key] = v.initValues ?? v.defaultValues ?? null;
              if (values[key]?.text === null) {
                values[key] = null;
              }
            }
          });
          setValues(values);
        }

        setRemoteOptionContext({
          flowCode: d?.flowCode,
          flowVersion: d?.flowVersion,
          taskNodeId: d?.taskNodeId,
          taskOrderId: d?.taskOrderId,
          operateType: taskRef.current.operateType,
          formData: {
            values: makeValues(d?.formSchema?.components || [], {})
          }
        });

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
                  const formData = draftData?.formData?.values;
                  const values = {};
                  formData?.forEach((value) => {
                    const fieldId = value.fieldId;

                    if (value.children) {
                      if (value.type === 'group') {
                        values[fieldId] = {};
                        value.children?.[0]?.values?.forEach((subValue) => {
                          const subFieldId = subValue.fieldId;
                          values[fieldId][subFieldId] = subValue.value;
                        });
                      } else if (value.type === 'comboBox') {
                        values[fieldId] = [];
                        value.children.forEach((subValue, i) => {
                          values[fieldId][i] = {};
                          const subValues = subValue.values;
                          subValues?.forEach((subValue) => {
                            const subFieldId = subValue.fieldId;
                            values[fieldId][i][subFieldId] = subValue.value;
                          });
                        });
                      }
                    } else {
                      values[fieldId] = value.value;
                    }
                  });
                  setValues(values);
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

  const makeValues = (components, formData) => {
    return components.map((component) => {
      const cValues = [];
      if (component.fieldId in formData) {
        cValues.push(formData[component.fieldId]);
      }

      let children;
      if (component.type === 'comboBox') {
        children = formData[component.fieldId]?.map((data) => {
          return {
            values: makeValues(component.children || [], data || {})
          };
        });
      } else if (component.type === 'group') {
        children = [
          {
            values: makeValues(component.children || [], formData[component.fieldId] || {})
          }
        ];
      }

      return {
        fieldId: component.fieldId,
        type: component.type,
        title: component.title,
        state: component.state,
        value: component.type !== 'comboBox' && component.type !== 'group' ? formData[component.fieldId] : null,
        children: children
      };
    });
  };

  const onSave = (formData) => {
    const postData = {
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      orderId: data.orderId,
      taskOrderId: data.taskOrderId,
      operateType: taskRef.current.operateType,
      formData: {
        values: makeValues(components, formData)
      }
    };

    request.post('/qflow/order/handle', postData).then((res) => {
      Taro.showToast({
        title: '操作成功',
        icon: 'success',
        duration: 2000
      });
      Taro.navigateBack();
      // taskRef.current.onClose();
      // taskRef.current.onDone(taskRef.current.operateType);
    });
  };

  const saveDraft = useCallback(
    debounce((data) => {
      const postData = {
        orderId: data.orderId,
        taskOrderId: data.taskOrderId,
        operateType: data.operateType,
        formData: {
          values: makeValues(data.components, data.formData)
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

    setRemoteOptionContext({
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      taskNodeId: data.taskNodeId,
      taskOrderId: data.taskOrderId,
      operateType: taskRef.current.operateType,
      formData: {
        values: makeValues(components, formData)
      }
    });
  };

  const onSubmit = (e, a) => {
    onSave(values);
  };

  const onChange = (value, name) => {
    setValues((prevValues) => ({
      ...prevValues,
      [name]: value
    }));
    onFormChange({ [name]: value }, { ...values, [name]: value });
  };

  return (
    <Context.Provider value={{ remoteOptionContext }}>
      <Form className="qf-form" ref={formRef} onSubmit={onSubmit}>
        <View style={{ overflow: 'auto', height: '100vh', padding: '15px 15px 100px 15px', boxSizing: 'border-box' }}>
          {components.map((item) => (
            <FormComponent key={item.fieldId} config={item} value={values?.[item.fieldId]} components={components} onChange={onChange} />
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
