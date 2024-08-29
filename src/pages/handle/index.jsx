import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton } from '@tarojs/components';
import request from '../../utils/request';
import './index.scss';

export default function HandlePage(props) {
  const formRef = useRef();
  const [data, setData] = useState({});
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [remoteOptionContext, setRemoteOptionContext] = useState({});

  const loadData = () => {
    setLoading(true);
    Request.post('/qflow/order/toHandle', {
      orderId: props.orderId,
      taskOrderId: props.taskOrderId,
      operateType: props.operateType
    })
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
              if (component && component.type === 'group') {
                values[key] = {};
                const childrenValues = v.childrenValues[0];
                Object.keys(childrenValues || {}).forEach((ckey) => {
                  const v = childrenValues[ckey];
                  values[key][ckey] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
                });
              }
            } else {
              values[key] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
              if (values[key]?.text === null) {
                values[key] = null;
              }
            }
          });
          formRef.current.setFieldsValue(values);
        }

        setRemoteOptionContext({
          flowCode: d?.flowCode,
          flowVersion: d?.flowVersion,
          taskNodeId: d?.taskNodeId,
          taskOrderId: d?.taskOrderId,
          operateType: props.operateType,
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
    if (props.taskOrderId) {
      Request.post(`/qflow/order/draft/task/query/v1`, {
        orderId: props.orderId,
        taskOrderId: props.taskOrderId,
        operateType: props.operateType
      }).then((res) => {
        const draftData = res.data.data;
        if (draftData) {
          Modal.confirm({
            title: '草稿提示',
            content: '检测到有未提交的草稿，是否继续编辑？',
            okText: '继续编辑',
            cancelText: '删除草稿',
            onOk() {
              const formData = draftData?.formData?.values;
              const values = {};
              formData?.forEach((value) => {
                const fieldId = value.fieldId;

                if (value.children) {
                  values[fieldId] = [];
                  value.children.forEach((subValue, i) => {
                    values[fieldId][i] = {};
                    const subValues = subValue.values;
                    subValues?.forEach((subValue) => {
                      const subFieldId = subValue.fieldId;
                      values[fieldId][i][subFieldId] = subValue.value;
                    });
                  });
                } else {
                  values[fieldId] = value.value;
                }
              });
              console.log(values);
              formRef.current.setFieldsValue(values);
            },
            onCancel() {
              Request.post(`/qflow/order/draft/task/clear/v1`, {
                orderId: props.orderId,
                taskOrderId: props.taskOrderId,
                operateType: props.operateType
              }).then(() => {
                message.success('草稿已删除');
              });
            }
          });
        }
      });
    }
  };

  useEffect(() => {
    if (props.open) {
      loadData();
    }
  }, [props.open]);

  const makeValues = (components, formData) => {
    const values = [];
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
      }

      return {
        fieldId: component.fieldId,
        type: component.type,
        title: component.title,
        state: component.state,
        value: component.type !== 'comboBox' ? formData[component.fieldId] : null,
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
      operateType: props.operateType,
      formData: {
        values: makeValues(components, formData)
      }
    };

    Request.post('/qflow/order/handle', postData).then((res) => {
      message.success(`操作成功`);
      props.onClose();
      props.onDone(props.operateType);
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
      Request.post('/qflow/order/draft/task/save/v1', postData).then((res) => {});
    }, 2000),
    []
  );

  const onFormChange = (changedValues, formData) => {
    saveDraft({
      orderId: props.orderId,
      taskOrderId: props.taskOrderId,
      operateType: props.operateType,
      formData,
      components
    });

    setRemoteOptionContext({
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      taskNodeId: data.taskNodeId,
      taskOrderId: data.taskOrderId,
      operateType: props.operateType,
      formData: {
        values: makeValues(components, formData)
      }
    });
  };

  return (
    <Context.Provider value={{ remoteOptionContext }}>
      <Form
        ref={formRef}
        layout="vertical"
        labelCol={{ span: 24 }}
        wrapperCol={{ span: 24 }}
        initialValues={{}}
        onValuesChange={onFormChange}
        onFinish={onSave}>
        {components.map((item) => (
          <FormComponent key={item.fieldId} config={item} />
        ))}
        <Button type="primary" htmlType="submit">
          确认
        </Button>
      </Form>
    </Context.Provider>
  );
}

export default HandlePage;
