import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { profileService } from '../services/authService';

export default function CompanyProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadCompanyProfile();
    }
  }, [id]);

  const loadCompanyProfile = async () => {
    try {
      const response = await profileService.getCompanyProfile(id as string);
      setCompany(response.data);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const openLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open this link');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open link');
    }
  };

  const getSocialIcon = (platform: string) => {
    const icons: { [key: string]: string } = {
      website: '🌐',
      linkedin: '💼',
      twitter: '🐦',
      instagram: '📸',
      facebook: '📘',
      youtube: '📺',
      github: '💻'
    };
    return icons[platform] || '🔗';
  };

  const getSocialLabel = (platform: string) => {
    const labels: { [key: string]: string } = {
      website: 'Website',
      linkedin: 'LinkedIn',
      twitter: 'Twitter/X',
      instagram: 'Instagram',
      facebook: 'Facebook',
      youtube: 'YouTube',
      github: 'GitHub'
    };
    return labels[platform] || platform;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading company profile...</Text>
      </View>
    );
  }

  if (!company) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Company not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyIconText}>
            {company.companyName?.charAt(0).toUpperCase() || '🏢'}
          </Text>
        </View>
        <Text style={styles.companyName}>{company.companyName}</Text>
        {company.companyVerified && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.verifiedText}>✓ Verified</Text>
          </View>
        )}
      </View>

      {/* Company Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About Company</Text>
        <Text style={styles.description}>
          {company.companyDescription || 'No description available'}
        </Text>
        
        {/* Company Details */}
        <View style={styles.detailsGrid}>
          {company.industry && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>🏭 Industry</Text>
              <Text style={styles.detailValue}>{company.industry}</Text>
            </View>
          )}
          
          {company.companySize && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>👥 Company Size</Text>
              <Text style={styles.detailValue}>{company.companySize} employees</Text>
            </View>
          )}
          
          {company.foundedYear && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>📅 Founded</Text>
              <Text style={styles.detailValue}>{company.foundedYear}</Text>
            </View>
          )}
          
          {company.headquarters && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>📍 Headquarters</Text>
              <Text style={styles.detailValue}>{company.headquarters}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Social Links */}
      {company.socialLinks && Object.keys(company.socialLinks).some(key => company.socialLinks[key]) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connect With Us</Text>
          <View style={styles.socialLinksContainer}>
            {Object.entries(company.socialLinks).map(([platform, url]) => {
              if (!url) return null;
              
              return (
                <TouchableOpacity
                  key={platform}
                  style={styles.socialLink}
                  onPress={() => openLink(url as string)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.socialIcon}>{getSocialIcon(platform)}</Text>
                  <View style={styles.socialInfo}>
                    <Text style={styles.socialLabel}>{getSocialLabel(platform)}</Text>
                    <Text style={styles.socialUrl} numberOfLines={1}>
                      {(url as string).replace(/^https?:\/\//, '')}
                    </Text>
                  </View>
                  <Text style={styles.socialArrow}>→</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Contact Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.contactInfo}>
          <View style={styles.contactItem}>
            <Text style={styles.contactIcon}>📧</Text>
            <Text style={styles.contactText}>{company.email}</Text>
          </View>
          {company.phone && (
            <View style={styles.contactItem}>
              <Text style={styles.contactIcon}>📞</Text>
              <Text style={styles.contactText}>{company.phone}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Join Date */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Member since {new Date(company.createdAt).toLocaleDateString()}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 24,
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#fff',
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  companyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  companyIconText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  verifiedBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#065F46',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 20,
  },
  detailsGrid: {
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: '#6B7280',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
    textAlign: 'right',
  },
  socialLinksContainer: {
    gap: 12,
  },
  socialLink: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  socialIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  socialInfo: {
    flex: 1,
  },
  socialLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  socialUrl: {
    fontSize: 14,
    color: '#6B7280',
  },
  socialArrow: {
    fontSize: 18,
    color: '#9CA3AF',
  },
  contactInfo: {
    gap: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  contactText: {
    fontSize: 16,
    color: '#374151',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});