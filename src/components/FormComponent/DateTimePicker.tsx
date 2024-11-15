import React, { useState } from 'react';
import { View, Button, Input, PickerViewColumn, PickerView } from '@tarojs/components';
import { AtFloatLayout } from 'taro-ui';
import dayjs from 'dayjs';

const defaultFormat = 'YYYY-MM-DD';
const formatMap = {
  'YYYY-MM-DD': 'YYYY-MM-DD',
  'yyyy-MM-dd HH:mm': 'YYYY-MM-DD HH:mm',
  'yyyy-MM-dd': 'YYYY-MM-DD',
  yyyyMMdd: 'YYYYMMDD',
  'yyyy-MM-dd HH:mm:ss': 'YYYY-MM-DD HH:mm:ss'
};

const DateTimePicker = (props) => {
  const { value, onChange, format = defaultFormat } = props;
  const [isOpened, setOpened] = useState(false);
  const [timeStamp, setTimeStamp] = useState(value ? dayjs(value) : dayjs().hour(0).minute(0).second(0).millisecond(0));
  const hasHour = format.includes('HH');
  const hasMinute = format.includes('mm');
  const hasSecond = format.includes('ss');
  const newFormat = formatMap[format] || defaultFormat;

  const date = new Date();
  const years = [];
  const months = [];
  const days = [];
  const hours = [];
  const minutes = [];
  const seconds = [];

  for (let i = 1990; i <= date.getFullYear(); i++) {
    years.push(i);
  }
  for (let i = 1; i <= 12; i++) {
    months.push(i);
  }

  const selectedYear = years[years.indexOf(timeStamp.year())];
  const selectedMonth = months[months.indexOf(timeStamp.month() + 1)];
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  if (hasHour) {
    for (let i = 0; i < 24; i++) {
      hours.push(i);
    }
  }
  if (hasMinute) {
    for (let i = 0; i < 60; i++) {
      minutes.push(i);
    }
  }
  if (hasSecond) {
    for (let i = 0; i < 60; i++) {
      seconds.push(i);
    }
  }

  const values = [
    years.indexOf(timeStamp.year()),
    months.indexOf(timeStamp.month() + 1),
    days.indexOf(timeStamp.date()),
    hasHour ? hours.indexOf(timeStamp.hour()) : 0,
    hasMinute ? minutes.indexOf(timeStamp.minute()) : 0,
    hasSecond ? seconds.indexOf(timeStamp.second()) : 0
  ];

  const onPickerChange = (e) => {
    const val = e.detail.value;
    const newDate = dayjs()
      .year(years[val[0]])
      .month(months[val[1]] - 1)
      .date(days[val[2]])
      .hour(hasHour ? hours[val[3]] : 0)
      .minute(hasMinute ? minutes[val[4]] : 0)
      .second(hasSecond ? seconds[val[5]] : 0);

    setTimeStamp(newDate);
  };

  const handleConfirm = () => {
    onChange(timeStamp.format(newFormat));
    setOpened(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <View className="qf-input" style={{ lineHeight: '26px', fontSize: '28rpx' }} onClick={() => setOpened(true)}>
        {value ? value : <View className="qf-placeholder">请选择</View>}
      </View>
      <AtFloatLayout isOpened={isOpened} onClose={() => setOpened(false)}>
        <View style={{ padding: '0 10px', display: 'flex', justifyContent: 'space-between', lineHeight: '26px' }}>
          <View style={{}} onClick={() => setOpened(false)}>
            取消
          </View>
          <View style={{ color: 'rgb(42, 130, 228)' }} onClick={handleConfirm}>
            确定
          </View>
        </View>
        <PickerView
          indicatorStyle="height: 50px;"
          style="width: 100%; height: 300px;"
          value={values}
          onChange={onPickerChange}>
          <PickerViewColumn>
            {years.map((item) => {
              return <View key={item}>{item}年</View>;
            })}
          </PickerViewColumn>
          <PickerViewColumn>
            {months.map((item) => {
              return <View key={item}>{item}月</View>;
            })}
          </PickerViewColumn>
          <PickerViewColumn>
            {days.map((item) => {
              return <View key={item}>{item}日</View>;
            })}
          </PickerViewColumn>
          {hasHour && (
            <PickerViewColumn>
              {hours.map((item) => {
                return <View key={item}>{item}时</View>;
              })}
            </PickerViewColumn>
          )}
          {hasMinute && (
            <PickerViewColumn>
              {minutes.map((item) => {
                return <View key={item}>{item}分</View>;
              })}
            </PickerViewColumn>
          )}
          {hasSecond && (
            <PickerViewColumn>
              {seconds.map((item) => {
                return <View key={item}>{item}秒</View>;
              })}
            </PickerViewColumn>
          )}
        </PickerView>
      </AtFloatLayout>
    </View>
  );
};

export default DateTimePicker;
