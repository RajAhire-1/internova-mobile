import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { profileService } from '../services/authService';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [skills, setSkills] = useState('');
  const [bio, setBio] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await profileService.getProfile();
      const profile = response.data;
      if (profile) {
        setPhone(profile.phone || '');
        setCollege(profile.college || '');
        setSkills(profile.skills?.join(', ') || '');
        setBio(profile.bio || '');
      }
    } catch (error: any) {
      // Profile doesn't exist yet, that's okay
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleSubmit = async () => {
    if (!phone || !college || !skills) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await profileService.updateProfile({
        phone,
        college,
        skills: skills.split(',').map(s => s.trim()),
        bio,
        profileCompleted: true,
      });
      await refreshUser();
      Alert.alert('Success', 'Profile updated successfully!');
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {loadingProfile ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E3A8A" />
        </View>
      ) : (
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{user?.profileCompleted ? 'Edit Profile' : 'Complete Your Profile'}</Text>
            <Text style={styles.subtitle}>
              {user?.role === 'student' 
                ? 'Add your details to start applying for internships'
                : 'Add your company details to post internships'}
            </Text>
          </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              onFocus={() => setFocusedField('phone')}
              onBlur={() => setFocusedField(null)}
              placeholder="+91 98765 43210"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'phone' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {user?.role === 'student' ? 'College/University *' : 'Company Name *'}
            </Text>
            <TextInput
              value={college}
              onChangeText={setCollege}
              onFocus={() => setFocusedField('college')}
              onBlur={() => setFocusedField(null)}
              placeholder={user?.role === 'student' ? 'IIT Bombay' : 'Tech Corp India'}
              placeholderTextColor="#9CA3AF"
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'college' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              {user?.role === 'student' ? 'Skills (comma separated) *' : 'Industry *'}
            </Text>
            <TextInput
              value={skills}
              onChangeText={setSkills}
              onFocus={() => setFocusedField('skills')}
              onBlur={() => setFocusedField(null)}
              placeholder={user?.role === 'student' ? 'React, Node.js, Python' : 'Technology, Software'}
              placeholderTextColor="#9CA3AF"
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'skills' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              onFocus={() => setFocusedField('bio')}
              onBlur={() => setFocusedField(null)}
              placeholder="Tell us about yourself..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              editable={!loading}
              style={[
                styles.input,
                styles.textArea,
                focusedField === 'bio' && styles.inputFocused
              ]}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>{user?.profileCompleted ? 'Update Profile' : 'Complete Profile'}</Text>
            )}
          </TouchableOpacity>
        </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  content: {
    padding: 24,
    paddingTop: 20,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    fontSize: 16,
    color: '#111827',
  },
  inputFocused: {
    borderColor: '#1E3A8A',
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
