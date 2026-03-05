import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { internshipService } from '../services/authService';

export default function CreateInternshipScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [stipend, setStipend] = useState('');
  const [duration, setDuration] = useState('');
  const [location, setLocation] = useState('');
  const [skills, setSkills] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only allow companies to access this screen
    if (user?.role !== 'company') {
      Alert.alert('Access Denied', 'Only companies can create internships', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    }
  }, [user]);

  const handleSubmit = async () => {
    if (!title || !description || !stipend || !duration || !location) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (user?.role !== 'company') {
      Alert.alert('Error', 'Only companies can create internships');
      return;
    }

    setLoading(true);
    try {
      await internshipService.createInternship({
        title,
        description,
        stipend: parseInt(stipend),
        duration,
        location,
        skills: skills.split(',').map(s => s.trim()).filter(s => s),
        companyName: user.name
      });
      
      Alert.alert('Success', 'Internship created successfully!', [
        { text: 'OK', onPress: () => router.replace('/companyDashboard') }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.header}>Create New Internship</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            onFocus={() => setFocusedField('title')}
            onBlur={() => setFocusedField(null)}
            placeholder="e.g. Frontend Developer Intern"
            placeholderTextColor="#9CA3AF"
            editable={!loading}
            style={[
              styles.input,
              focusedField === 'title' && styles.inputFocused
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            onFocus={() => setFocusedField('description')}
            onBlur={() => setFocusedField(null)}
            placeholder="Describe the internship role..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            editable={!loading}
            style={[
              styles.input,
              styles.textArea,
              focusedField === 'description' && styles.inputFocused
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Stipend (₹/month) *</Text>
          <TextInput
            value={stipend}
            onChangeText={setStipend}
            onFocus={() => setFocusedField('stipend')}
            onBlur={() => setFocusedField(null)}
            placeholder="e.g. 15000"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
            editable={!loading}
            style={[
              styles.input,
              focusedField === 'stipend' && styles.inputFocused
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Duration *</Text>
          <TextInput
            value={duration}
            onChangeText={setDuration}
            onFocus={() => setFocusedField('duration')}
            onBlur={() => setFocusedField(null)}
            placeholder="e.g. 3 months"
            placeholderTextColor="#9CA3AF"
            editable={!loading}
            style={[
              styles.input,
              focusedField === 'duration' && styles.inputFocused
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            value={location}
            onChangeText={setLocation}
            onFocus={() => setFocusedField('location')}
            onBlur={() => setFocusedField(null)}
            placeholder="e.g. Mumbai, Remote"
            placeholderTextColor="#9CA3AF"
            editable={!loading}
            style={[
              styles.input,
              focusedField === 'location' && styles.inputFocused
            ]}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Skills (comma separated)</Text>
          <TextInput
            value={skills}
            onChangeText={setSkills}
            onFocus={() => setFocusedField('skills')}
            onBlur={() => setFocusedField(null)}
            placeholder="e.g. React, Node.js, MongoDB"
            placeholderTextColor="#9CA3AF"
            editable={!loading}
            style={[
              styles.input,
              focusedField === 'skills' && styles.inputFocused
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
            <Text style={styles.submitButtonText}>Create Internship</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 24,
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
