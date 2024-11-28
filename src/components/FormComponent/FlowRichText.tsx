'use client';
import React, { useState, useEffect } from 'react';
import { View, Input } from '@tarojs/components';

export default function FlowRichText(props) {
  const {
    type,
    fieldId,
    name,
    title,
    desc,
    state,
    readonly,
    dataSource,
    inputConfig,
    defaultValueRule,
    validation,
    showHidden,
    advanced,
    scan,
    children,
    content
  } = props.config;

  return <View dangerouslySetInnerHTML={{ __html: content }}></View>;
}
