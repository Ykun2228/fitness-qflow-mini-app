import Taro from '@tarojs/taro';
import request from './request';
import { ENTERPRISE_CODE, CUSTOM_TYPE } from '../config/qflow';

function qyLogin() {
  return new Promise((resolve, reject) => {
    if (typeof wx !== 'undefined' && wx.qy && wx.qy.login) {
      wx.qy.login({
        success: resolve,
        fail: reject
      });
      return;
    }
    Taro.login({
      success: resolve,
      fail: reject
    });
  });
}

/** 企微小程序：code → getApiToken → 写入 request */
export async function loginWithWeCom() {
  const res = await qyLogin();
  const code = res?.code;
  if (!code) {
    throw new Error('未获取到企微登录 code');
  }
  const r = await request.post(
    '/qflow/auth/getApiToken',
    {
      customCode: code,
      enterpriseCode: ENTERPRISE_CODE,
      customType: CUSTOM_TYPE,
      codeScene: 'miniprogram'
    },
    { showLoading: true }
  );
  const token = r?.data?.data;
  if (!token) {
    throw new Error('登录失败：未返回 token');
  }
  request.setToken(token);
  return token;
}
