import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useState } from 'react';

const INTERNSHIPS = [
  {
    id: '1',
    title: 'Frontend Developer Intern',
    company: 'TechCorp India',
    location: 'Remote',
    stipend: '₹15,000',
    duration: '3 months',
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  {
    id: '2',
    title: 'UI/UX Design Intern',
    company: 'DesignHub',
    location: 'Pune, Maharashtra',
    stipend: '₹12,000',
    duration: '6 months',
    skills: ['Figma', 'Adobe XD', 'User Research'],
  },
  {
    id: '3',
    title: 'Backend Developer Intern',
    company: 'DataSystems Ltd',
    location: 'Bangalore, Karnataka',
    stipend: '₹18,000',
    duration: '4 months',
    skills: ['Node.js', 'MongoDB', 'REST APIs'],
  },
  {
    id: '4',
    title: 'Marketing Intern',
    company: 'GrowthLabs',
    location: 'Mumbai, Maharashtra',
    stipend: '₹10,000',
    duration: '2 months',
    skills: ['Social Media', 'Content Writing', 'SEO'],
  },
  {
    id: '5',
    title: 'Data Analyst Intern',
    company: 'Insights Pro',
    location: 'Remote',
    stipend: '₹14,000',
    duration: '5 months',
    skills: ['Python', 'Excel', 'SQL'],
  },
];

export default function InternshipsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedField, setFocusedField] = useState(false);

  const filteredInternships = INTERNSHIPS.filter(
    (internship) =>
      internship.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      internship.skills.some((skill) => skill.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderInternship = ({ item }: any) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      <View style={styles.cardHeader}>
        <View style={styles.companyIcon}>
          <Text style={styles.companyIconText}>{item.company.charAt(0)}</Text>
        </View>
        <View style={styles.cardHeaderText}>
          <View style={styles.companyRow}>
            <Text style={styles.company}>{item.company}</Text>
            <Text style={styles.verifiedIcon}>✓</Text>
          </View>
          <Text style={styles.title}>{item.title}</Text>
        </View>
      </View>

      <View style={styles.stipendContainer}>
        <Text style={styles.stipend}>{item.stipend}</Text>
        <Text style={styles.stipendPeriod}>/month</Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{item.location}</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>⏱️</Text>
          <Text style={styles.infoText}>{item.duration}</Text>
        </View>
      </View>

      <View style={styles.skillsContainer}>
        {item.skills.slice(0, 3).map((skill: string, index: number) => (
          <View key={index} style={styles.skillBadge}>
            <Text style={styles.skillText}>{skill}</Text>
          </View>
        ))}
        {item.skills.length > 3 && (
          <View style={styles.skillBadge}>
            <Text style={styles.skillText}>+{item.skills.length - 3}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Internships</Text>
            <Text style={styles.headerSubtitle}>{filteredInternships.length} opportunities</Text>
          </View>
          <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setFocusedField(true)}
            onBlur={() => setFocusedField(false)}
            placeholder="Search internships..."
            placeholderTextColor="#9CA3AF"
            style={[
              styles.searchInput,
              focusedField && styles.searchInputFocused
            ]}
          />
        </View>
      </View>

      <FlatList
        data={filteredInternships}
        renderItem={renderInternship}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: '#1E3A8A',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#111827',
  },
  searchInputFocused: {
    borderColor: '#1E3A8A',
  },
  list: {
    padding: 24,
    paddingBottom: 40,
  },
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
});
