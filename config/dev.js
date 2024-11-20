const taroEnv = process.env.TARO_ENV;

export default {
  outputRoot: 'dist/dev/' + taroEnv,
  logger: {
    quiet: false,
    stats: true
  },
  mini: {},
  h5: {}
};
