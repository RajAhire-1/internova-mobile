import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  async setToken(token) {
    await AsyncStorage.setItem('token', token);
  },

  async getToken() {
    return await AsyncStorage.getItem('token');
  },

  async setUser(user) {
    await AsyncStorage.setItem('user', JSON.stringify(user));
  },

  async getUser() {
    const user = await AsyncStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  async clear() {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },
};
