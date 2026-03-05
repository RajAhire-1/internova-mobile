import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useState, useEffect } from 'react';
import { applicationService } from '../services/authService';

const { width } = Dimensions.get('window');

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    shortlisted: 0,
    conversionRate: 0,
    topSkills: [],
    recentTrends: []
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const response = await applicationService.getEmployerApplications();
      const applications = response.data.data || [];
      
      const stats = {
        total: applications.length,
        pending: applications.filter(app => app.status === 'pending').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length,
        shortlisted: applications.filter(app => app.status === 'shortlisted').length,
      };
      
      stats.conversionRate = stats.total > 0 ? ((stats.accepted / stats.total) * 100).toFixed(1) : 0;
      
      // Top skills analysis
      const skillsMap = {};
      applications.forEach(app => {
        if (app.student?.skills) {
          app.student.skills.forEach(skill => {
            skillsMap[skill] = (skillsMap[skill] || 0) + 1;
          });
        }
      });
      
      stats.topSkills = Object.entries(skillsMap)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([skill, count]) => ({ skill, count }));
      
      setAnalytics(stats);
    } catch (error) {
      console.error('Analytics error:', error);
    }
  };

  const StatCard = ({ title, value, color, subtitle }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>📊 Analytics Dashboard</Text>
      
      {/* Overview Stats */}
      <View style={styles.statsGrid}>
        <StatCard 
          title="Total Applications" 
          value={analytics.total} 
          color="#3B82F6"
        />
        <StatCard 
          title="Pending Review" 
          value={analytics.pending} 
          color="#F59E0B"
        />
        <StatCard 
          title="Accepted" 
          value={analytics.accepted} 
          color="#10B981"
        />
        <StatCard 
          title="Conversion Rate" 
          value={`${analytics.conversionRate}%`} 
          color="#8B5CF6"
        />
      </View>

      {/* Top Skills */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🎯 Most Demanded Skills</Text>
        <View style={styles.skillsContainer}>
          {analytics.topSkills.map((item, index) => (
            <View key={index} style={styles.skillBar}>
              <View style={styles.skillInfo}>
                <Text style={styles.skillName}>{item.skill}</Text>
                <Text style={styles.skillCount}>{item.count} applicants</Text>
              </View>
              <View style={styles.skillBarContainer}>
                <View 
                  style={[
                    styles.skillBarFill, 
                    { 
                      width: `${(item.count / analytics.total) * 100}%`,
                      backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][index]
                    }
                  ]} 
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Quick Insights */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💡 Quick Insights</Text>
        <View style={styles.insightsContainer}>
          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>⚡</Text>
            <Text style={styles.insightText}>
              {analytics.pending > 5 ? 'High volume of pending applications' : 'Applications under control'}
            </Text>
          </View>
          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>📈</Text>
            <Text style={styles.insightText}>
              {analytics.conversionRate > 20 ? 'Great conversion rate!' : 'Consider reviewing selection criteria'}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    width: (width - 44) / 2,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  statSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  skillsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  skillBar: {
    marginBottom: 16,
  },
  skillInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  skillCount: {
    fontSize: 14,
    color: '#6B7280',
  },
  skillBarContainer: {
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  skillBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  insightsContainer: {
    gap: 12,
  },
  insightCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
});