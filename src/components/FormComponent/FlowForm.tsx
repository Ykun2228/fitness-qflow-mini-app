import React, { useState, useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Taro from '@tarojs/taro';
import { View, Text, Input, ScrollView, Skeleton, Button, Form } from '@tarojs/components';
import { debounce, throttle } from 'lodash';
import Request from '@/utils/request';
import Context from './Context';
import FormComponent from './index';

const FlowForm = React.forwardRef((props, ref) => {
  const { components, initData, initFormDataValues, flowParams, onChange, onSubmit } = props;
  const [data, setData] = useState({});
  const [remoteOptionContext, setRemoteOptionContext] = useState({ ...flowParams });
  const [visibleData, setVisibleData] = useState({});
  const [readyShow, setReadyShow] = useState(false);
  const formRef = useRef(null);

  ref.current = {
    submit: () => {
      onSubmit(makePostValues(components, data));
    }
  };

  const makePostValues = (components, formData) => {
    return components.map((component) => {
      const cValues = [];
      if (component.fieldId in formData) {
        cValues.push(formData[component.fieldId]);
      }

      let children;
      if (component.type === 'comboBox') {
        children = formData[component.fieldId]?.map((data) => {
          return {
            values: makePostValues(component.children || [], data || {})
          };
        });
      } else if (component.type === 'group') {
        children = [
          {
            values: makePostValues(component.children || [], formData[component.fieldId] || {})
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

  useEffect(() => {
    const values = makePostValues(components, data);
    setRemoteOptionContext({
      ...flowParams,
      formData: {
        values: values
      }
    });

    refreshVisible(components, values, flowParams);
  }, [data]);

  const initDataToFormData = (initData) => {
    const d = {};
    Object.keys(initData).forEach((key) => {
      const v = initData[key];
      if (v.childrenValues) {
        const component = components.find((c) => c.fieldId === key);
        if (component && component.type === 'group') {
          d[key] = {};
          const childrenValues = v.childrenValues[0];
          Object.keys(childrenValues || {}).forEach((ckey) => {
            const v = childrenValues[ckey];
            d[key][ckey] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
          });
        } else if (component?.type === 'comboBox') {
          d[key] = v.childrenValues?.map((childrenValue) => {
            const cValue = {};
            Object.keys(childrenValue || {}).forEach((ckey) => {
              const cv = childrenValue[ckey];
              cValue[ckey] = cv.initValues ?? cv.defaultValues ?? null;
            });
            return cValue;
          });
        }
      } else {
        d[key] = v.initValues ? v.initValues : v.defaultValues ? v.defaultValues : null;
        if (d[key]?.text === null) {
          d[key] = null;
        }
      }
    });
    return d;
  };

  useEffect(() => {
    const d = initDataToFormData(initData);
    setData(d);
  }, [initData]);

  useEffect(() => {
    if (!initFormDataValues || !initFormDataValues.length) {
      return;
    }

    const d = {};
    initFormDataValues?.forEach((value) => {
      const fieldId = value.fieldId;

      if (value.children) {
        if (value.type === 'comboBox') {
          d[fieldId] = [];
          value.children.forEach((subValue, i) => {
            d[fieldId][i] = {};
            const subValues = subValue.values;
            subValues?.forEach((subValue) => {
              const subFieldId = subValue.fieldId;
              d[fieldId][i][subFieldId] = subValue.value;
            });
          });
        } else if (value.type === 'group') {
          d[fieldId] = {};
          value?.children?.[0]?.values.forEach((subValue, i) => {
            d[fieldId][subValue.fieldId] = subValue.value;
          });
        }
      } else {
        d[fieldId] = value.value;
      }
    });
    setData(d);
  }, [initFormDataValues]);

  const refreshVisible = useCallback(
    debounce((components, values, flowParams) => {
      let hasShowHidden = false;
      components.forEach((component) => {
        const condition = component.showHidden?.condition;
        if (condition && !(condition.type === 'relation' && condition.field === null)) {
          hasShowHidden = true;
        }
      });

      if (hasShowHidden) {
        return Request.post('/qflow/order/calc/showhide', {
          ...flowParams,
          formData: {
            values: values
          }
        })
          .then((res) => {
            const vd = {};
            res?.data?.data?.components?.forEach((c) => {
              vd[c.fieldId] = c.visible;
            });
            setVisibleData(vd);
          })
          .finally(() => {
            setReadyShow(true);
          });
      } else {
        setReadyShow(true);
      }
      return null;
    }, 500),
    []
  );

  const onFormChange = (value, name) => {
    const newData = {
      ...data,
      [name]: value
    };
    setData(newData);
    onChange({ [name]: value }, makePostValues(components, newData));
  };

  return (
    <Context.Provider value={{ remoteOptionContext }}>
      <Form ref={formRef}>
        <View style={{ background: '#F8F8F8', fontSize: '32rpx' }}>
          {readyShow &&
            components.map((item) => (
              <FormComponent
                key={item.fieldId}
                config={item}
                value={data?.[item.fieldId]}
                components={components}
                onChange={onFormChange}
                visible={visibleData?.[item.fieldId] !== false}
              />
            ))}
        </View>
      </Form>
    </Context.Provider>
  );
});

export default FlowForm;
