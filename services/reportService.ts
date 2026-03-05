import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

export class ReportService {
  static async exportApplicationsToCSV(applications: any[]) {
    try {
      const csvHeader = 'Student Name,Email,Phone,Internship,Company,Status,Applied Date,Skills\n';
      
      const csvData = applications.map(app => {
        const skills = app.student?.skills?.join('; ') || '';
        return [
          app.student?.name || '',
          app.student?.email || '',
          app.student?.phone || '',
          app.internship?.title || '',
          app.internship?.company || '',
          app.status,
          new Date(app.createdAt).toLocaleDateString(),
          skills
        ].map(field => `"${field}"`).join(',');
      }).join('\n');

      const csvContent = csvHeader + csvData;
      
      // For now, just show the data in alert
      Alert.alert('CSV Data Ready', 'Data prepared for export. In production, this would download a file.');
      console.log('CSV Content:', csvContent);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to export report');
      console.error('Export error:', error);
    }
  }

  static async generateAnalyticsReport(applications: any[]) {
    const stats = {
      total: applications.length,
      pending: applications.filter(app => app.status === 'pending').length,
      accepted: applications.filter(app => app.status === 'accepted').length,
      rejected: applications.filter(app => app.status === 'rejected').length,
      shortlisted: applications.filter(app => app.status === 'shortlisted').length,
    };

    const conversionRate = stats.total > 0 ? ((stats.accepted / stats.total) * 100).toFixed(1) : 0;

    // Top skills analysis
    const skillsMap: { [key: string]: number } = {};
    applications.forEach(app => {
      if (app.student?.skills) {
        app.student.skills.forEach((skill: string) => {
          skillsMap[skill] = (skillsMap[skill] || 0) + 1;
        });
      }
    });

    const topSkills = Object.entries(skillsMap)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    const reportContent = `
INTERNSHIP APPLICATIONS ANALYTICS REPORT
Generated on: ${new Date().toLocaleDateString()}

OVERVIEW STATISTICS:
- Total Applications: ${stats.total}
- Pending Review: ${stats.pending}
- Accepted: ${stats.accepted}
- Rejected: ${stats.rejected}
- Shortlisted: ${stats.shortlisted}
- Conversion Rate: ${conversionRate}%

TOP SKILLS IN DEMAND:
${topSkills.map(([skill, count], index) => 
  `${index + 1}. ${skill}: ${count} applicants`
).join('\n')}

RECOMMENDATIONS:
${stats.pending > 10 ? '⚠️ High volume of pending applications - consider bulk actions' : '✅ Application queue is manageable'}
${parseFloat(conversionRate) < 15 ? '📈 Low conversion rate - review selection criteria' : '🎯 Good conversion rate'}
${topSkills.length > 0 ? `🔥 Most demanded skill: ${topSkills[0][0]}` : ''}
    `;

    Alert.alert('Analytics Report', reportContent);
    console.log('Analytics Report:', reportContent);
  }
}