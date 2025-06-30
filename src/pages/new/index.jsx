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

export default function NewTaskPage(props) {
  const formRef = useRef();
  const [parentOrderId, setParentOrderId] = useState(null);
  const [data, setData] = useState({});
  const [initData, setInitData] = useState({});
  const [formDataValues, setFormDataValues] = useState([]);
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(false);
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
        setData(res.data.data);

        const components = res.data.data?.formSchema?.components || [];
        setComponents(components);

        const initData = res.data.data?.initData || {};
        setInitData(initData);

        Taro.setNavigationBarTitle({
          title: d.flowName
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
                setFormDataValues(draftData?.formData?.values || []);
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

  const onSave = (formData) => {
    const postData = {
      flowCode: data.flowCode,
      flowVersion: data.flowVersion,
      formData: {
        values: formData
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
        // flowVersion: data.flowVersion,
        formData: {
          values: data.formData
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
  };

  return (
    <View style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <ScrollView
        scrollY
        style={{
          background: '#f8f8f8',
          overflow: 'auto',
          height: '100vh',
          paddingBottom: utils.isFullScreen ? '75px' : '60px',
          boxSizing: 'border-box'
        }}
      >
        {data.flowCode && (
          <FlowForm
            ref={formRef}
            flowParams={{
              flowCode: data.flowCode,
              flowVersion: data.flowVersion
            }}
            components={components}
            initData={initData}
            initFormDataValues={formDataValues}
            onSubmit={onSave}
            onChange={onFormChange}
          />
        )}
      </ScrollView>
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          padding: utils.isFullScreen ? '5px 15px 20px 15px' : '5px 15px',
          width: '100%',
          boxSizing: 'border-box',
          zIndex: 10
        }}
      >
        <Button
          type="primary"
          style={{ background: '#2A82E4' }}
          onClick={() => {
            formRef?.current?.submit();
          }}
        >
          确认
        </Button>
      </View>
    </View>
  );
}
