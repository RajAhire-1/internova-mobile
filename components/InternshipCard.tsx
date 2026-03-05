import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface InternshipCardProps {
  internship: any;
  onPress: () => void;
  showApplyButton?: boolean;
  onApply?: () => void;
  applying?: boolean;
  showViewApplications?: boolean;
  onViewApplications?: () => void;
  onCompanyPress?: () => void;
}

export default function InternshipCard({ 
  internship, 
  onPress, 
  showApplyButton = false,
  onApply,
  applying = false,
  showViewApplications = false,
  onViewApplications,
  onCompanyPress
}: InternshipCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.cardHeader}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyIconText}>
            {internship.companyName?.charAt(0) || 'C'}
          </Text>
        </View>
        <View style={styles.cardHeaderText}>
          <TouchableOpacity 
            style={styles.companyRow}
            onPress={(e) => {
              e.stopPropagation();
              onCompanyPress?.();
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.company}>{internship.companyName || 'Company'}</Text>
            <Text style={styles.verifiedIcon}>✓</Text>
            {onCompanyPress && <Text style={styles.companyArrow}>→</Text>}
          </TouchableOpacity>
          <Text style={styles.title}>{internship.title}</Text>
        </View>
      </View>

      <View style={styles.stipendContainer}>
        <Text style={styles.stipend}>
          ₹{internship.stipend || '10,000'}
        </Text>
        <Text style={styles.stipendPeriod}>/month</Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{internship.location}</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>⏱️</Text>
          <Text style={styles.infoText}>{internship.duration}</Text>
        </View>
      </View>

      <View style={styles.skillsContainer}>
        {internship.skills?.slice(0, 3).map((skill: string, index: number) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
        {internship.skills?.length > 3 && (
          <View style={styles.skillBadge}>
            <Text style={styles.skillText}>+{internship.skills.length - 3}</Text>
          </View>
        )}
      </View>

      {showApplyButton && onApply && (
        <TouchableOpacity
          style={[styles.applyButton, applying && styles.applyButtonDisabled]}
          onPress={(e) => {
            e.stopPropagation();
            onApply();
          }}
          disabled={applying}
          activeOpacity={0.8}
        >
          <Text style={styles.applyButtonText}>
            {applying ? 'Applying...' : 'Apply Now'}
          </Text>
        </TouchableOpacity>
      )}

      {showViewApplications && onViewApplications && (
        <TouchableOpacity
          style={styles.viewApplicationsButton}
          onPress={(e) => {
            e.stopPropagation();
            onViewApplications();
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.viewApplicationsText}>
            📋 View Applications ({internship.applicants?.length || 0})
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  companyIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  companyIconText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cardHeaderText: {
    flex: 1,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  company: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  verifiedIcon: {
    fontSize: 14,
    color: '#10B981',
  },
  companyArrow: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  title: {
    fontSize: 14,
    color: '#6B7280',
  },
  stipendContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D1FAE5',
  },
  stipend: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#10B981',
  },
  stipendPeriod: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoIcon: {
    fontSize: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  skillBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  skillText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  applyButton: {
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonDisabled: {
    opacity: 0.6,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  viewApplicationsButton: {
    backgroundColor: '#FEF3C7',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE047',
  },
  viewApplicationsText: {
    color: '#854D0E',
    fontSize: 14,
    fontWeight: '600',
  },
});
