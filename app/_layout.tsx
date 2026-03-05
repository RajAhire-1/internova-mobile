import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#1E3A8A',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{ 
            headerShown: false 
          }} 
        />
        <Stack.Screen 
          name="login" 
          options={{ title: 'Login' }} 
        />
        <Stack.Screen 
          name="register" 
          options={{ title: 'Register' }} 
        />
        <Stack.Screen 
          name="internships" 
          options={{ 
            title: 'Internships',
            headerShown: false 
          }} 
        />
        <Stack.Screen 
          name="internshipDetail" 
          options={{ title: 'Internship Details' }} 
        />
        <Stack.Screen 
          name="profile" 
          options={{ title: 'Complete Profile' }} 
        />
        <Stack.Screen 
          name="companyDashboard" 
          options={{ 
            title: 'Dashboard',
            headerShown: false 
          }} 
        />
        <Stack.Screen 
          name="createInternship" 
          options={{ title: 'Create Internship' }} 
        />
        <Stack.Screen 
          name="myApplications" 
          options={{ title: 'My Applications' }} 
        />
        <Stack.Screen 
          name="receivedApplications" 
          options={{ title: 'Applications Received' }} 
        />
      </Stack>
    </AuthProvider>
  );
}
