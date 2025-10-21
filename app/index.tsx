import { Redirect } from 'expo-router';
import React from 'react';

// This component will automatically redirect the user from the root URL ("/")
// to the default screen of your app, which is the chatMode tab.
export default function Index() {
  return <Redirect href="/chatMode" />;
}