import { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';
import { debounce } from 'lodash';
import request from '@/utils/request';
import utils from '@/utils/utils';
import FormComponent from '@/components/FormComponent';
import Context from '@/components/FormComponent/Context';
import './index.scss';

export default function NewTaskPage(props) {
  const formRef = useRef();
  const taskRef = useRef(null);
  const [parentOrderId, setParentOrderId] = useState(null);
  const [data, setData] = useState({});
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [remoteOptionContext, setRemoteOptionContext] = useState({});
  const [values, setValues] = useState({});

  const loadData = (flowCode) => {
    setLoading(true);
    request
      .post(
        '/qflow/order/toApply',
        {
          flowCode: flowCode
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
        setData(d);
        setComponents(d?.formSchema?.components || []);
        setLoading(false);
        const initData = d?.initData || {};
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
            values[key] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
            if (values[key]?.text === null) {
              values[key] = null;
            }
          }
        });
        setValues(values);

        Taro.setNavigationBarTitle({
          title: d.flowName
        });

        setRemoteOptionContext({
          flowCode: res.data.data.flowCode,
          flowVersion: res.data.data.flowVersion,
          formData: {
            values: makeValues(components, {})
          }
        });

        loadDraft(flowCode);
      })
      .catch((e) => {
        setLoading(false);
      });
  };

  const loadDraft = (flowCode) => {
    if (flowCode) {
      request.post(`/qflow/order/draft/apply/query/v1`, { flowCode: flowCode }).then((res) => {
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
              } else if (res.cancel) {
                request
                  .post(`/qflow/order/draft/apply/clear/v1?flowCode=${flowCode}`, { flowCode: flowCode })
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
    loadData(options.flowCode);
    setParentOrderId(options.parentOrderId || null);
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
      formData: {
        values: makeValues(components, formData)
      }
    };
    if (parentOrderId) {
      postData.parentOrderId = parentOrderId;
    }

    request
      .post('/qflow/order/apply', postData)
      .then((res) => {
        Taro.showToast({
          title: '提交成功',
          icon: 'success',
          duration: 2000
        });
        Taro.navigateBack();
      })
      .catch((e) => {
        const message = e.message?.split('\n')[1];

        Taro.showToast({
          title: message || '提交失败',
          icon: 'none',
          duration: 2000
        });
      });
  };

  const saveDraft = useCallback(
    debounce((data) => {
      const postData = {
        flowCode: data.flowCode,
        flowVersion: data.flowVersion,
        formData: {
          values: makeValues(data.components, data.formData)
        }
      };
      request.post('/qflow/order/draft/apply/save/v1', postData).then((res) => {});
    }, 2000),
    []
  );

  const onFormChange = (changedValues, formData) => {
    saveDraft({
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      formData,
      components
    });

    setRemoteOptionContext({
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      formData: {
        values: makeValues(components, formData)
      }
    });
  };

  const onSubmit = () => {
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
