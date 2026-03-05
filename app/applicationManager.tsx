import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, RefreshControl, Modal, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { applicationService } from '../services/authService';
import { notificationService } from '../services/notificationService';
import { ReportService } from '../services/reportService';
import QuickActionsMenu from '../components/QuickActionsMenu';

export default function ApplicationManagerScreen() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [selectedApps, setSelectedApps] = useState([]);
  const [bulkMode, setBulkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date'); // date, name, status
  const [showFilters, setShowFilters] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    loadApplications();
    initNotifications();
  }, []);

  const initNotifications = async () => {
    await notificationService.init();
    const unsubscribe = notificationService.subscribe(setNotifications);
    return unsubscribe;
  };

  const loadApplications = async () => {
    try {
      const response = await applicationService.getEmployerApplications();
      setApplications(response.data.data || []);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadApplications();
  };

  const updateStatus = async (applicationId: string, status: string) => {
    try {
      await applicationService.updateApplicationStatus(applicationId, status);
      Alert.alert('Success', `Application ${status}!`);
      loadApplications();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || error.message);
    }
  };

  const getFilteredApplications = () => {
    let filtered = applications;
    
    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter((app: any) => app.status === filter);
    }
    
    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((app: any) => 
        app.student?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.student?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.internship?.title?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sort
    filtered.sort((a: any, b: any) => {
      switch (sortBy) {
        case 'name':
          return a.student?.name?.localeCompare(b.student?.name) || 0;
        case 'status':
          return a.status.localeCompare(b.status);
        default: // date
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
    
    return filtered;
  };

  const toggleSelection = (appId: string) => {
    setSelectedApps(prev => 
      prev.includes(appId) 
        ? prev.filter(id => id !== appId)
        : [...prev, appId]
    );
  };

  const selectAll = () => {
    const filtered = getFilteredApplications();
    setSelectedApps(filtered.map((app: any) => app._id));
  };

  const clearSelection = () => {
    setSelectedApps([]);
    setBulkMode(false);
  };

  const bulkUpdateStatus = async (status: string) => {
    try {
      await Promise.all(
        selectedApps.map(appId => 
          applicationService.updateApplicationStatus(appId, status)
        )
      );
      
      // Smart notification
      await notificationService.notifyBulkAction(selectedApps.length, status);
      
      Alert.alert('Success', `${selectedApps.length} applications ${status}!`);
      clearSelection();
      loadApplications();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || error.message);
    }
  };

  // Quick Actions
  const handleExportCSV = async () => {
    const filtered = getFilteredApplications();
    await ReportService.exportApplicationsToCSV(filtered);
  };

  const handleGenerateReport = async () => {
    const filtered = getFilteredApplications();
    await ReportService.generateAnalyticsReport(filtered);
  };

  const handleBulkAcceptPending = async () => {
    const pendingApps = applications.filter((app: any) => app.status === 'pending');
    if (pendingApps.length === 0) {
      Alert.alert('Info', 'No pending applications to accept');
      return;
    }
    
    Alert.alert(
      'Bulk Accept',
      `Accept all ${pendingApps.length} pending applications?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Accept All', 
          onPress: async () => {
            try {
              await Promise.all(
                pendingApps.map((app: any) => 
                  applicationService.updateApplicationStatus(app._id, 'accepted')
                )
              );
              await notificationService.notifyBulkAction(pendingApps.length, 'accepted');
              Alert.alert('Success', `${pendingApps.length} applications accepted!`);
              loadApplications();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || error.message);
            }
          }
        }
      ]
    );
  };

  const handleBulkRejectPending = async () => {
    const pendingApps = applications.filter((app: any) => app.status === 'pending');
    if (pendingApps.length === 0) {
      Alert.alert('Info', 'No pending applications to reject');
      return;
    }
    
    Alert.alert(
      'Bulk Reject',
      `Reject all ${pendingApps.length} pending applications?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reject All', 
          style: 'destructive',
          onPress: async () => {
            try {
              await Promise.all(
                pendingApps.map((app: any) => 
                  applicationService.updateApplicationStatus(app._id, 'rejected')
                )
              );
              await notificationService.notifyBulkAction(pendingApps.length, 'rejected');
              Alert.alert('Success', `${pendingApps.length} applications rejected!`);
              loadApplications();
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || error.message);
            }
          }
        }
      ]
    );
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead();
    Alert.alert('Success', 'All notifications marked as read');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'accepted': return '#10B981';
      case 'rejected': return '#EF4444';
      case 'shortlisted': return '#3B82F6';
      default: return '#6B7280';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1E3A8A" />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Search & Analytics */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Application Manager</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={styles.analyticsButton}
              onPress={() => router.push('/analyticsDashboard')}
            >
              <Text style={styles.analyticsIcon}>📊</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.filterButton}
              onPress={() => setShowFilters(!showFilters)}
            >
              <Text style={styles.filterIcon}>⚙️</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickActionsButton}
              onPress={() => setShowQuickActions(true)}
            >
              <Text style={styles.quickActionsIcon}>⚡</Text>
              {notificationService.getUnreadCount() > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationCount}>
                    {notificationService.getUnreadCount()}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
        
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or internship..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Advanced Filters Modal */}
      <Modal visible={showFilters} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.filterModal}>
            <Text style={styles.modalTitle}>Filters & Sort</Text>
            
            <Text style={styles.filterLabel}>Sort by:</Text>
            <View style={styles.sortOptions}>
              {[{key: 'date', label: 'Date'}, {key: 'name', label: 'Name'}, {key: 'status', label: 'Status'}].map(option => (
                <TouchableOpacity
                  key={option.key}
                  style={[styles.sortOption, sortBy === option.key && styles.activeSortOption]}
                  onPress={() => setSortBy(option.key)}
                >
                  <Text style={[styles.sortText, sortBy === option.key && styles.activeSortText]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.modalButton}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.modalButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bulk Actions Bar */}
      {bulkMode && (
        <View style={styles.bulkBar}>
          <Text style={styles.bulkText}>{selectedApps.length} selected</Text>
          <View style={styles.bulkActions}>
            <TouchableOpacity 
              style={styles.bulkButton}
              onPress={selectAll}
            >
              <Text style={styles.bulkButtonText}>All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.bulkButton, styles.acceptBulk]}
              onPress={() => bulkUpdateStatus('accepted')}
            >
              <Text style={styles.bulkButtonText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.bulkButton, styles.rejectBulk]}
              onPress={() => bulkUpdateStatus('rejected')}
            >
              <Text style={styles.bulkButtonText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.bulkButton}
              onPress={clearSelection}
            >
              <Text style={styles.bulkButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={styles.bulkToggle}
          onPress={() => setBulkMode(!bulkMode)}
        >
          <Text style={styles.bulkToggleText}>{bulkMode ? '✓' : '☐'} Bulk</Text>
        </TouchableOpacity>
        
        {['all', 'pending', 'shortlisted', 'accepted', 'rejected'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[
              styles.filterTab,
              filter === status && styles.activeFilterTab
            ]}
            onPress={() => setFilter(status)}
          >
            <Text style={[
              styles.filterText,
              filter === status && styles.activeFilterText
            ]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={getFilteredApplications()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.applicationCard,
              selectedApps.includes(item._id) && styles.selectedCard
            ]}
            onLongPress={() => {
              setBulkMode(true);
              toggleSelection(item._id);
            }}
            onPress={() => bulkMode && toggleSelection(item._id)}
          >
            {bulkMode && (
              <View style={styles.selectionIndicator}>
                <Text style={styles.selectionIcon}>
                  {selectedApps.includes(item._id) ? '✓' : '○'}
                </Text>
              </View>
            )}
            
            {/* Internship Info */}
            <View style={styles.internshipHeader}>
              <Text style={styles.internshipTitle}>{item.internship?.title}</Text>
              <Text style={styles.companyName}>{item.internship?.company}</Text>
            </View>

            {/* Student Info */}
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{item.student?.name}</Text>
              <Text style={styles.studentEmail}>{item.student?.email}</Text>
              {item.student?.phone && (
                <Text style={styles.studentPhone}>{item.student.phone}</Text>
              )}
            </View>

            {/* Skills */}
            {item.student?.skills && item.student.skills.length > 0 && (
              <View style={styles.skillsContainer}>
                {item.student.skills.slice(0, 3).map((skill: string, index: number) => (
                  <View key={index} style={styles.skillChip}>
                    <Text style={styles.skillText}>{skill}</Text>
                  </View>
                ))}
                {item.student.skills.length > 3 && (
                  <Text style={styles.moreSkills}>+{item.student.skills.length - 3} more</Text>
                )}
              </View>
            )}

            {/* Status and Date */}
            <View style={styles.statusRow}>
              <View style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(item.status) + '20' }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: getStatusColor(item.status) }
                ]}>
                  {item.status.toUpperCase()}
                </Text>
              </View>
              <Text style={styles.appliedDate}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>

            {/* Action Buttons - Only show if not in bulk mode */}
            {!bulkMode && item.status === 'pending' && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.shortlistButton]}
                  onPress={() => updateStatus(item._id, 'shortlisted')}
                >
                  <Text style={styles.actionButtonText}>📋 Shortlist</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => updateStatus(item._id, 'accepted')}
                >
                  <Text style={styles.actionButtonText}>✓ Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => updateStatus(item._id, 'rejected')}
                >
                  <Text style={styles.actionButtonText}>✗ Reject</Text>
                </TouchableOpacity>
              </View>
            )}

            {!bulkMode && item.status === 'shortlisted' && (
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => updateStatus(item._id, 'accepted')}
                >
                  <Text style={styles.actionButtonText}>✓ Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => updateStatus(item._id, 'rejected')}
                >
                  <Text style={styles.actionButtonText}>✗ Reject</Text>
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>
        )}
        keyExtractor={(item: any) => item._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={styles.emptyText}>No applications found</Text>
            <Text style={styles.emptySubtext}>
              {filter === 'all' ? 'No applications yet' : `No ${filter} applications`}
            </Text>
          </View>
        }
      />
      
      {/* Quick Actions Menu */}
      <QuickActionsMenu
        visible={showQuickActions}
        onClose={() => setShowQuickActions(false)}
        onExportCSV={handleExportCSV}
        onGenerateReport={handleGenerateReport}
        onBulkAccept={handleBulkAcceptPending}
        onBulkReject={handleBulkRejectPending}
        onMarkAllRead={handleMarkAllRead}
      />
    </View>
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
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  analyticsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyticsIcon: {
    fontSize: 20,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterIcon: {
    fontSize: 18,
  },
  quickActionsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  quickActionsIcon: {
    fontSize: 18,
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationCount: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  filterModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    minHeight: 300,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  sortOptions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  sortOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  activeSortOption: {
    backgroundColor: '#1E3A8A',
  },
  sortText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeSortText: {
    color: '#fff',
  },
  modalActions: {
    alignItems: 'center',
  },
  modalButton: {
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bulkBar: {
    backgroundColor: '#1E3A8A',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bulkText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bulkActions: {
    flexDirection: 'row',
    gap: 8,
  },
  bulkButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  acceptBulk: {
    backgroundColor: '#10B981',
  },
  rejectBulk: {
    backgroundColor: '#EF4444',
  },
  bulkButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  bulkToggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
  },
  bulkToggleText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
  },
  activeFilterTab: {
    backgroundColor: '#1E3A8A',
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeFilterText: {
    color: '#fff',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: '#1E3A8A',
    backgroundColor: '#F0F9FF',
  },
  selectionIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  selectionIcon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  internshipHeader: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  internshipTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    color: '#6B7280',
  },
  studentInfo: {
    marginBottom: 12,
  },
  studentName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  studentEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  studentPhone: {
    fontSize: 14,
    color: '#6B7280',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  skillChip: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  skillText: {
    fontSize: 12,
    color: '#1E3A8A',
    fontWeight: '500',
  },
  moreSkills: {
    fontSize: 12,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  appliedDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  shortlistButton: {
    backgroundColor: '#3B82F6',
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    backgroundColor: '#EF4444',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
  },
});