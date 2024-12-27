import { Fragment, memo, useEffect, useState } from 'react';
import Taro from '@tarojs/taro';
import {
  View,
  ScrollView,
  Input,
  Picker,
  Checkbox,
  CheckboxGroup,
  Radio,
  RadioGroup,
  Text,
  Image,
  Label
} from '@tarojs/components';
import { debounce } from 'lodash';
import { AtTabs, AtTabsPane, AtIcon } from 'taro-ui';
import request from '@/utils/request';
import DrawerInput from '@/components/DrawerInput';
import { deptIcon, groupIcon } from './Icons';

const UserBigSelect = (props) => {
  const { style, config, onChange, placeholder, multiple, onValueChangeCallback, showSearch = true } = props;

  const tabList = [{ title: '用户' }, { title: '部门' }, { title: '用户组' }];
  const [tabIndex, setTabIndex] = useState(0);

  const [isOpened, setOpened] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [openDepts, setOpenDepts] = useState([]);
  const [openGroups, setOpenGroups] = useState([]);
  const [entityUsers, setEntityUsers] = useState({});

  const valueKeys = props.value ? props.value.map((user) => user.userCode) : [];

  const styles = {
    userMenu: { padding: 0, overflow: 'auto', height: '100%' },
    menuItem: { fontSize: 12, padding: '5px', margin: 0, height: 32, lineHeight: '22px' },
    entityContainer: {
      fontSize: 14,
      cursor: 'pointer',
      padding: '14rpx 4rpx',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start'
    },
    checkboxContainer: { padding: '3px 0 ' },
    entityCheckbox: { marginLeft: 20, fontSize: 14 },
    innerMenuItem: { fontSize: 12, padding: '5px 10px', margin: 0, height: 32, lineHeight: '22px' },
    dropdown: { padding: '0 8px 4px' },
    tabStyle: { marginBottom: 5 },
    tabContainer: { height: 300, display: 'flex' }
  };

  useEffect(() => {
    onDepSearch('');
    onUserSearch('');
    onGroupSearch('');
  }, []);

  const onDepSearch = (v) => {
    request.get(`/qflow/department/suggest?key=${v}`).then((response) => {
      setOpenDepts([]);
      setDepartments(response?.data?.data || []);
    });
  };

  const onUserSearch = (v) => {
    request.get(`/qflow/user/suggest?key=${v}`).then((response) => {
      setUsers(response?.data?.data || []);
    });
  };

  const onGroupSearch = (v) => {
    request.get(`/qflow/user/group/suggest?key=${v}`).then((response) => {
      setOpenGroups([]);
      setGroups(response?.data?.data || []);
    });
  };

  const fetchEntityUsers = (entityType, entityCode) => {
    const key = `${entityType}${entityCode}`;
    if (!entityUsers[key]) {
      setEntityUsers((prev) => ({
        ...prev,
        [key]: 1
      }));
    }
    if (entityType === 'dept') {
      request
        .get(`/qflow/user/get/departmentUsers?departmentCode=${entityCode}`)
        .then((response) => {
          setEntityUsers((prev) => ({
            ...prev,
            [key]: response.data.data
          }));
        })
        .catch(() => {
          setEntityUsers((prev) => ({
            ...prev,
            [key]: 2
          }));
        });
    } else if (entityType === 'group') {
      request
        .get(`/qflow/user/get/groupUsers?groupCode=${entityCode}`)
        .then((response) => {
          setEntityUsers((prev) => ({
            ...prev,
            [key]: response.data.data
          }));
        })
        .catch(() => {
          setEntityUsers((prev) => ({
            ...prev,
            [key]: 2
          }));
        });
    }
  };

  const fetchData = debounce((s) => {
    onDepSearch(s);
    onUserSearch(s);
    onGroupSearch(s);
  }, 300);

  const onSelectChange = (item) => {
    if (props.onChange) {
      const newValue = props.value ? [...props.value] : [];
      const userIndex = newValue.findIndex((u) => u.userCode === item.userCode);
      if (userIndex > -1) {
        newValue.splice(userIndex, 1);
      } else {
        newValue.push(item);
      }
      props.onChange(newValue);
    }
  };

  const toggleEntityUsers = (entityCode, usersToToggle) => {
    if (props.onChange) {
      const newValue = props.value ? [...props.value] : [];
      const usersToToggleCodes = usersToToggle.map((user) => user.userCode);
      const allSelected = usersToToggle.every((user) => valueKeys.includes(user.userCode));

      if (allSelected) {
        usersToToggleCodes.forEach((userCode) => {
          const index = newValue.findIndex((u) => u.userCode === userCode);
          if (index > -1) {
            newValue.splice(index, 1);
          }
        });
      } else {
        usersToToggle.forEach((user) => {
          if (!valueKeys.includes(user.userCode)) {
            newValue.push(user);
          }
        });
      }
      props.onChange(newValue);
    }
  };

  useEffect(() => {
    fetchData('');
  }, []);

  const renderUsers = () => (
    <ScrollView style={{ height: 300, marginTop: 10 }} scrollY>
      <CheckboxGroup className="qf-checkbox-group-vertical">
        {users?.map((option) => (
          <Label key={option.userCode}>
            <Checkbox
              color="#2A82E4"
              onClick={() => {
                console.log(option);
                onSelectChange(option);
              }}
              value={option.userCode}
              checked={valueKeys?.includes(option.userCode)}
            >
              {option.userName}
            </Checkbox>
          </Label>
        ))}
      </CheckboxGroup>
    </ScrollView>
  );

  const renderEntities = (entities, openEntities, entityType, entityIcon) => (
    <ScrollView style={{ height: 306, marginTop: 4 }} scrollY>
      {entities.map((entity) => (
        <Fragment key={entity[`${entityType}Code`]}>
          <View style={styles.entityContainer}>
            <View
              style={{ display: 'flex', alignItems: 'center', flexDirection: 'row' }}
              onClick={() => {
                const open = openEntities.includes(entity[`${entityType}Code`]);
                if (entityType === 'dept') {
                  setOpenDepts((prevOpenDepts) =>
                    open
                      ? prevOpenDepts.filter((id) => id !== entity[`${entityType}Code`])
                      : [...prevOpenDepts, entity[`${entityType}Code`]]
                  );
                } else {
                  setOpenGroups((prevOpenGroups) =>
                    open
                      ? prevOpenGroups.filter((id) => id !== entity[`${entityType}Code`])
                      : [...prevOpenGroups, entity[`${entityType}Code`]]
                  );
                }
                if (!open) {
                  fetchEntityUsers(entityType, entity[`${entityType}Code`]);
                }
              }}
            >
              {entityIcon}
              <Text style={{ padding: '0 10rpx' }}>{entity[`${entityType}Name`]}</Text>
              {openEntities.includes(entity[`${entityType}Code`]) ? (
                <AtIcon value="chevron-up" size="18" color="gray"></AtIcon>
              ) : (
                <AtIcon value="chevron-down" size="18" color="gray"></AtIcon>
              )}
            </View>
          </View>
          {openEntities.includes(entity[`${entityType}Code`]) ? (
            entityUsers[`${entityType}${entity[`${entityType}Code`]}`]?.length > 0 ? (
              <View className="qf-checkbox-group-vertical" style={{ marginLeft: 10 }}>
                <Checkbox
                  color="#2A82E4"
                  style={{ color: '#2A82E4' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleEntityUsers(
                      entity[`${entityType}Code`],
                      entityUsers[`${entityType}${entity[`${entityType}Code`]}`] || []
                    );
                  }}
                  checked={
                    entityUsers[`${entityType}${entity[`${entityType}Code`]}`]?.length > 0
                      ? entityUsers[`${entityType}${entity[`${entityType}Code`]}`].every((user) =>
                          valueKeys.includes(user.userCode)
                        )
                      : false
                  }
                >
                  全选
                </Checkbox>
                {(entityUsers[`${entityType}${entity[`${entityType}Code`]}`] || []).map((user) => (
                  <Checkbox
                    key={user.userCode}
                    color="#2A82E4"
                    checked={valueKeys.includes(user.userCode)}
                    onClick={() => {
                      onSelectChange(user);
                    }}
                  >
                    {user.userName}
                  </Checkbox>
                ))}
              </View>
            ) : (
              <View style={{ fontSize: 14, color: 'gray', marginLeft: 20 }}>
                {entityUsers[`${entityType}${entity[`${entityType}Code`]}`] === 1
                  ? '加载中...'
                  : entityUsers[`${entityType}${entity[`${entityType}Code`]}`] === 2
                    ? '加载失败'
                    : '暂无用户'}
              </View>
            )
          ) : null}
        </Fragment>
      ))}
    </ScrollView>
  );

  const renderDepartments = () => {
    return renderEntities(departments, openDepts, 'dept', <Image style={{ width: 14, height: 14 }} src={deptIcon} />);
  };

  const renderGroups = () =>
    renderEntities(groups, openGroups, 'group', <Image style={{ width: 14, height: 14 }} src={groupIcon} />);

  return (
    <DrawerInput
      disabled={props.disabled}
      inline={props.inline}
      inputContent={props.value?.map?.((option) => option?.userName).join(', ')}
      open={isOpened}
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
    >
      {showSearch && (
        <Input
          className="qf-input"
          style={{ height: 28 }}
          onInput={(e) => {
            fetchData(e.target.value);
          }}
        />
      )}
      <AtTabs current={tabIndex} tabList={tabList} onClick={setTabIndex}>
        <AtTabsPane current={tabIndex} index={0}>
          {renderUsers()}
        </AtTabsPane>
        <AtTabsPane current={tabIndex} index={1}>
          {renderDepartments()}
        </AtTabsPane>
        <AtTabsPane current={tabIndex} index={2}>
          {renderGroups()}
        </AtTabsPane>
      </AtTabs>
    </DrawerInput>
  );
};

export default memo(UserBigSelect);
