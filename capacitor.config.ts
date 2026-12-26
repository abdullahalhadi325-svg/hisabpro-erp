import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.abdullahalhadi.hisabpro',
  appName: 'HisabPro ERP',
  webDir: 'dist',
  backgroundColor: '#0E3524',
  android: {
    backgroundColor: '#0E3524',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#0E3524',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
  },
};

export default config;
