import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'company'>('student');
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Company-specific fields
  const [companyName, setCompanyName] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [socialLinks, setSocialLinks] = useState({
    website: '',
    linkedin: '',
    twitter: '',
    instagram: ''
  });
  const [showSocialLinks, setShowSocialLinks] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    // Company validation
    if (role === 'company' && !companyName) {
      Alert.alert('Error', 'Company name is required');
      return;
    }

    setLoading(true);
    try {
      const registrationData: any = { name, email, password, role };
      
      if (role === 'company') {
        registrationData.companyName = companyName;
        registrationData.companyDescription = companyDescription;
        registrationData.socialLinks = socialLinks;
      }
      
      await register(registrationData);
      // Navigation handled by AuthContext
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.icon}>
            <Text style={styles.iconEmoji}>👤</Text>
          </View>
        </View>

        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Join Internova today</Text>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="John Doe"
              placeholderTextColor="#9CA3AF"
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'name' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              placeholder="your@email.com"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="none"
              keyboardType="email-address"
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'email' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              placeholder="••••••••"
              placeholderTextColor="#9CA3AF"
              secureTextEntry
              editable={!loading}
              style={[
                styles.input,
                focusedField === 'password' && styles.inputFocused
              ]}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>I am a</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'student' && styles.roleButtonActive
                ]}
                onPress={() => setRole('student')}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.roleEmoji}>🎓</Text>
                <Text style={[
                  styles.roleText,
                  role === 'student' && styles.roleTextActive
                ]}>Student</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  role === 'company' && styles.roleButtonActive
                ]}
                onPress={() => setRole('company')}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.roleEmoji}>🏢</Text>
                <Text style={[
                  styles.roleText,
                  role === 'company' && styles.roleTextActive
                ]}>Company</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Company-specific fields */}
          {role === 'company' && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Company Name *</Text>
                <TextInput
                  value={companyName}
                  onChangeText={setCompanyName}
                  onFocus={() => setFocusedField('companyName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Acme Corp"
                  placeholderTextColor="#9CA3AF"
                  editable={!loading}
                  style={[
                    styles.input,
                    focusedField === 'companyName' && styles.inputFocused
                  ]}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Company Description</Text>
                <TextInput
                  value={companyDescription}
                  onChangeText={setCompanyDescription}
                  onFocus={() => setFocusedField('companyDescription')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Brief description of your company..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                  editable={!loading}
                  style={[
                    styles.input,
                    styles.textArea,
                    focusedField === 'companyDescription' && styles.inputFocused
                  ]}
                />
              </View>

              <TouchableOpacity
                style={styles.socialToggle}
                onPress={() => setShowSocialLinks(!showSocialLinks)}
                disabled={loading}
              >
                <Text style={styles.socialToggleText}>
                  {showSocialLinks ? '🔽' : '▶️'} Social Links (Optional)
                </Text>
              </TouchableOpacity>

              {showSocialLinks && (
                <View style={styles.socialLinksContainer}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>🌐 Website</Text>
                    <TextInput
                      value={socialLinks.website}
                      onChangeText={(text) => setSocialLinks(prev => ({ ...prev, website: text }))}
                      onFocus={() => setFocusedField('website')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="https://yourcompany.com"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                      editable={!loading}
                      style={[
                        styles.input,
                        focusedField === 'website' && styles.inputFocused
                      ]}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>💼 LinkedIn</Text>
                    <TextInput
                      value={socialLinks.linkedin}
                      onChangeText={(text) => setSocialLinks(prev => ({ ...prev, linkedin: text }))}
                      onFocus={() => setFocusedField('linkedin')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="https://linkedin.com/company/yourcompany"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                      editable={!loading}
                      style={[
                        styles.input,
                        focusedField === 'linkedin' && styles.inputFocused
                      ]}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>🐦 Twitter/X</Text>
                    <TextInput
                      value={socialLinks.twitter}
                      onChangeText={(text) => setSocialLinks(prev => ({ ...prev, twitter: text }))}
                      onFocus={() => setFocusedField('twitter')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="https://twitter.com/yourcompany"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                      editable={!loading}
                      style={[
                        styles.input,
                        focusedField === 'twitter' && styles.inputFocused
                      ]}
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>📸 Instagram</Text>
                    <TextInput
                      value={socialLinks.instagram}
                      onChangeText={(text) => setSocialLinks(prev => ({ ...prev, instagram: text }))}
                      onFocus={() => setFocusedField('instagram')}
                      onBlur={() => setFocusedField(null)}
                      placeholder="https://instagram.com/yourcompany"
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      keyboardType="url"
                      editable={!loading}
                      style={[
                        styles.input,
                        focusedField === 'instagram' && styles.inputFocused
                      ]}
                    />
                  </View>
                </View>
              )}
            </>
          )}

          <TouchableOpacity
            style={[styles.registerButton, loading && styles.registerButtonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.registerButtonText}>Register</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/login')} disabled={loading}>
            <Text style={styles.loginLink}>Login</Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: 40,
    paddingBottom: 40,
  },
  iconContainer: {
    marginBottom: 32,
  },
  icon: {
    width: 56,
    height: 56,
    backgroundColor: '#1E3A8A',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  iconEmoji: {
    fontSize: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 48,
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
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  roleButtonActive: {
    backgroundColor: '#1E3A8A',
    borderColor: '#1E3A8A',
  },
  roleEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  roleTextActive: {
    color: '#fff',
  },
  registerButton: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  registerButtonDisabled: {
    opacity: 0.6,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 32,
  },
  loginText: {
    fontSize: 14,
    color: '#6B7280',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  socialToggle: {
    paddingVertical: 12,
    marginBottom: 16,
  },
  socialToggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E3A8A',
  },
  socialLinksContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
});
