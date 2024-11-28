import { memo, useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import { View, ScrollView, Input, Picker, Text, Image } from '@tarojs/components';
import { AtButton, AtFloatLayout } from 'taro-ui';
import 'taro-ui/dist/style/index.scss';

const DrawerInput = (props) => {
  const { disabled, inline, title, children, inputContent, placeholder, open, onOpen, onClose } = props;
  const [innerOpen, setInnerOpen] = useState(false);
  const setOpen = (o) => {
    setInnerOpen(o);

    if (o && onOpen) {
      onOpen();
    } else if (!o && onClose) {
      onClose();
    }
  };

  const inputStyle = inline
    ? {
        border: 'none',
        textAlign: 'right',
        flex: 1,
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center'
      }
    : null;
  return (
    <View style={{ flex: 1 }}>
      <AtFloatLayout isOpened={open ?? innerOpen} title={title ?? '请选择'} onClose={() => setOpen(false)}>
        {children}
      </AtFloatLayout>
      <View style={inputStyle} className="qf-input" onClick={() => !disabled && setOpen(true)}>
        {inputContent ? inputContent : <View className="qf-placeholder">{placeholder || '请选择'}</View>}
        {inline && (
          <Image
            style={{ height: 20, width: 20, flexShrink: 0 }}
            src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciICBmaWxsPSIjOTc5Nzk3IiB3aWR0aD0iMjQiIGhlaWdodD0iMjQiPjxwYXRoIGQ9Ik03LjI5MyA0LjcwNyAxNC41ODYgMTJsLTcuMjkzIDcuMjkzIDEuNDE0IDEuNDE0TDE3LjQxNCAxMiA4LjcwNyAzLjI5MyA3LjI5MyA0LjcwN3oiLz48L3N2Zz4="
          />
        )}
      </View>
    </View>
  );
};

export default memo(DrawerInput);
