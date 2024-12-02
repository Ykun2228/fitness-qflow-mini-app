let appConfig = null;

console.log(process.env.USE_SUBPACKAGE);

if (process.env.USE_SUBPACKAGE) {
  appConfig = defineAppConfig({
    pages: ['pages/index/index'],
    subPackages: [
      {
        root: 'pages/subs',
        pages: ['detail/index', 'handle/index', 'list/index', 'new/index', 'subflow/index', 'subOverdue/index']
      }
    ],
    window: {
      backgroundTextStyle: 'light',
      navigationBarBackgroundColor: '#fff',
      navigationBarTitleText: 'Lark',
      navigationBarTextStyle: 'black'
    }
  });
} else {
  appConfig = defineAppConfig({
    pages: [
      'pages/index/index',
      'pages/detail/index',
      'pages/handle/index',
      'pages/list/index',
      'pages/new/index',
      'pages/subflow/index',
      'pages/subOverdue/index'
    ],
    window: {
      backgroundTextStyle: 'light',
      navigationBarBackgroundColor: '#fff',
      navigationBarTitleText: 'Lark',
      navigationBarTextStyle: 'black'
    }
  });
}

export default appConfig;
