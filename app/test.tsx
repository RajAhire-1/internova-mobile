import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import axios from 'axios';

export default function TestScreen() {
  const testConnection = async () => {
    try {
      const response = await axios.get('http://10.67.188.225:5000/health');
      Alert.alert('Success', JSON.stringify(response.data));
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const testRegister = async () => {
    try {
      const response = await axios.post('http://10.67.188.225:5000/api/auth/register', {
        name: 'Test User',
        email: 'test@test.com',
        password: '123456',
        role: 'student'
      });
      Alert.alert('Success', JSON.stringify(response.data));
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>API Test</Text>
      
      <TouchableOpacity style={styles.button} onPress={testConnection}>
        <Text style={styles.buttonText}>Test Health</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={testRegister}>
        <Text style={styles.buttonText}>Test Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 32,
  },
  button: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
    width: '100%',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
