'use client';
import React, { useState, useEffect } from 'react';
import { View, Input, RichText } from '@tarojs/components';
import './quill.snow.css';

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

  return (
    <RichText
      className="ql-editor"
      nodes={content.replace(/<img/gi, '<img style="max-width:100%;height:auto;display:block"')}
    />
  );
}
