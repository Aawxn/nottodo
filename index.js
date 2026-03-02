/**
 * @format
 * Entry point for the TodoGlass React Native application.
 * This file registers the root component with the AppRegistry.
 */
import {AppRegistry} from 'react-native';
import App from './src/App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
