import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Linking, TextInput, Modal } from 'react-native';
import axios from 'axios';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from "@/store/auth";
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
import MembershipCard from "../../components/MembershipCard";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import AttendanceTracker from '../../components/AttendanceTracker';
import { LinearGradient } from 'expo-linear-gradient';
import RenewMembershipModal from '../../components/RenewMembershipModal';

const COLORS = {
  background: "#121212",
  cardBg: "#1E1E1E",
  inputBg: "#2C2C2C",
  border: "#333333",
  textPrimary: "#FFFFFF",
  textSecondary: "#AAAAAA",
  textTertiary: "#777777",
  dueBadge: "#FBC02D",
  dueBadgeDark: "#E9A43C",
  expiringBadge: "#EF5350",
  activeBadge: "#4CAF50",
  accent: "#1e90ff",
  buttonText: "#121212",
  idBadgeBg: "#2C2C2C",
  idBadgeText: "#FFFFFF",
  searchButtonBg: "#8BDB81",
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB');
};

// Custom styled alert component
const CustomAlert = ({ visible, title, message, type = 'info', buttons = [], onClose }) => {
  if (!visible) return null;
  
  const getHeaderColor = () => {
    switch (type) {
      case 'success': return COLORS.activeBadge;
      case 'error': return COLORS.expiringBadge;
      case 'warning': return COLORS.dueBadge;
      default: return COLORS.accent;
    }
  };
  
  const getIcon = () => {
    switch (type) {
      case 'success': return <MaterialIcons name="check-circle" size={32} color={COLORS.activeBadge} />;
      case 'error': return <MaterialIcons name="error" size={32} color={COLORS.expiringBadge} />;
      case 'warning': return <MaterialIcons name="warning" size={32} color={COLORS.dueBadge} />;
      case 'info': return <MaterialIcons name="info" size={32} color={COLORS.accent} />;
      case 'delete': return <MaterialIcons name="delete" size={32} color={COLORS.expiringBadge} />;
      default: return <MaterialIcons name="info" size={32} color={COLORS.accent} />;
    }
  };
  
  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: 20
      }}>
        <View style={{ 
          width: '90%', 
          maxWidth: 400,
          backgroundColor: COLORS.cardBg, 
          borderRadius: 16,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: COLORS.border,
        }}>
          <View style={{ 
            backgroundColor: getHeaderColor() + '20', // 20% opacity
            paddingVertical: 16,
            paddingHorizontal: 20,
            borderBottomWidth: 1,
            borderBottomColor: getHeaderColor() + '40', // 40% opacity
            flexDirection: 'row',
            alignItems: 'center'
          }}>
            {getIcon()}
            <Text style={{ 
              color: COLORS.textPrimary, 
              fontWeight: 'bold',
              fontSize: 18,
              marginLeft: 12
            }}>
              {title}
            </Text>
          </View>
          
          <View style={{ padding: 20 }}>
            <Text style={{ color: COLORS.textSecondary, fontSize: 16, lineHeight: 22 }}>
              {message}
            </Text>
          </View>
          
          <View style={{ 
            flexDirection: buttons.length > 1 ? 'row' : 'column',
            borderTopWidth: 1,
            borderTopColor: COLORS.border,
            overflow: 'hidden'
          }}>
            {buttons.map((button, index) => {
              let buttonColor;
              let buttonBgColor;
              
              switch (button.style) {
                case 'destructive':
                  buttonColor = COLORS.expiringBadge;
                  buttonBgColor = 'rgba(239, 83, 80, 0.1)';
                  break;
                case 'cancel':
                  buttonColor = COLORS.textSecondary;
                  buttonBgColor = 'rgba(51, 51, 51, 0.3)';
                  break;
                case 'success':
                  buttonColor = COLORS.activeBadge;
                  buttonBgColor = 'rgba(76, 175, 80, 0.1)';
                  break;
                default:
                  buttonColor = COLORS.accent;
                  buttonBgColor = 'rgba(30, 144, 255, 0.1)';
              }
              
              return (
                <TouchableOpacity 
                  key={index}
                  style={{ 
                    flex: 1,
                    paddingVertical: 14,
                    backgroundColor: buttonBgColor,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderLeftWidth: index > 0 ? 1 : 0,
                    borderLeftColor: COLORS.border,
                    borderBottomWidth: buttons.length > 1 && buttons.length !== index + 1 ? 1 : 0,
                    borderBottomColor: COLORS.border,
                  }}
                  onPress={() => {
                    if (button.onPress) button.onPress();
                    if (!button.preventClose) onClose();
                  }}
                >
                  <Text style={{ 
                    color: buttonColor, 
                    fontWeight: '600',
                    fontSize: 16
                  }}>
                    {button.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ProfileScreen = () => {
  const { id: gymId } = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [renewLoading, setRenewLoading] = useState(false);
  const [renewModalVisible, setRenewModalVisible] = useState(false);
  const [sortedTransactions, setSortedTransactions] = useState([]);
  
  // Custom alert states
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('info');
  const [alertButtons, setAlertButtons] = useState([]);
  
  const user = useAuthStore((state) => state.user);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone_number: '',
    gym_id: '',
    id_card_number: '',
  });
  
  // Show custom alert
  const showAlert = (title, message, type = 'info', buttons = [{ text: 'OK' }]) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setAlertButtons(buttons);
    setAlertVisible(true);
  };
  
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${apiUrl}/profile?gym_id=${gymId}`, {
        headers: {
          authorization: `Bearer ${user.token}`,
        }
      });
      
      setProfile(response.data);
      
      // Sort transactions by most recent transaction_date first
      if (response.data.membership_transactions && response.data.membership_transactions.length > 0) {
        const sorted = [...response.data.membership_transactions].sort((a, b) => {
          return new Date(b.transaction_date) - new Date(a.transaction_date);
        });
        setSortedTransactions(sorted);
      } else {
        setSortedTransactions([]);
      }
      
      setForm({
        name: response.data.name,
        phone_number: response.data.phone_number,
        gym_id: response.data.gym_id,
        id_card_number: response.data.id_card_number || '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [gymId]);

  // Calculate membership status
  const getMembershipStatus = () => {
    if (!profile?.end_date) return { color: COLORS.textTertiary, text: 'No active membership' };
    
    const endDate = new Date(profile.end_date);
    const currentDate = new Date();
    const diffInDays = Math.ceil((endDate - currentDate) / (1000 * 60 * 60 * 24));
    
    if (diffInDays < 0) return { color: COLORS.expiringBadge, text: 'Expired' };
    if (diffInDays < 7) return { color: COLORS.dueBadge, text: `Expires in ${diffInDays} days`, needsRenewal: true };
    if (diffInDays < 30) return { color: COLORS.dueBadge, text: `Expires in ${diffInDays} days` };
    return { color: COLORS.activeBadge, text: 'Active' };
  };

  const membershipStatus = profile ? getMembershipStatus() : null;

  const handleSave = async () => {
    try {
      await axios.put(`${apiUrl}/edit_profile`, {
        gym_id: form.gym_id,
        name: form.name,
        phone_number: form.phone_number,
        id_card_number: form.id_card_number
      }, {
        headers: {
          authorization: `Bearer ${user.token}`,
        }
      });
      
      setProfile({ ...profile, ...form });
      setEditMode(false);
      showAlert('Success', 'Profile updated successfully', 'success');
    } catch (err) {
      showAlert('Update Failed', `Failed to update profile`, 'error');
    }
  };

  // Handle canceling edit mode
  const handleCancelEdit = () => {
    setForm({
      name: profile.name,
      phone_number: profile.phone_number,
      gym_id: profile.gym_id,
      id_card_number: profile.id_card_number || '',
    });
    setEditMode(false);
  };
  
  const handleRenewMembership = () => {
    setRenewModalVisible(true);
  };
  
  const handleDeleteProfile = () => {
    showAlert(
      'Confirm Delete', 
      'Are you sure you want to delete this profile? This action cannot be undone.',
      'delete',
      [
        { 
          text: 'Cancel', 
          style: 'cancel'
        },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${apiUrl}/profile/delete`, {
                headers: {
                  authorization: `Bearer ${user.token}`,
                },
                data: { gym_id: profile.gym_id }
              });
              
              showAlert('Success', 'Profile deleted successfully', 'success', [
                { 
                  text: 'OK', 
                  onPress: () => router.back() 
                }
              ]);
            } catch (err) {
              showAlert('Delete Failed', `Failed to delete profile: ${err.message}`, 'error');
            }
          }
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background }}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.background, padding: 20 }}>
        <MaterialIcons name="error-outline" size={60} color={COLORS.expiringBadge} />
        <Text style={{ color: COLORS.expiringBadge, fontSize: 18, marginTop: 12, textAlign: 'center' }}>
          Error: Please check your internet connection or try again later.
        </Text>
        <TouchableOpacity 
          style={{ 
            marginTop: 24,
            paddingVertical: 12, 
            paddingHorizontal: 24, 
            backgroundColor: COLORS.accent, 
            borderRadius: 8,
            flexDirection: 'row',
            alignItems: 'center'
          }}
          onPress={fetchProfile}
        >
          <Feather name="refresh-cw" size={18} color={COLORS.textPrimary} />
          <Text style={{ color: COLORS.textPrimary, fontWeight: '600', marginLeft: 8 }}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
        {/* Header */}
        <LinearGradient
          colors={['rgba(30, 144, 255, 0.15)', 'rgba(30, 144, 255, 0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{ paddingBottom: 4 }}
        >
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            paddingHorizontal: 16, 
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(51, 51, 51, 0.5)'
          }}>
            <TouchableOpacity 
              onPress={() => router.back()} 
              style={{ 
                zIndex: 1,
                backgroundColor: 'rgba(30, 30, 30, 0.8)',
                padding: 8,
                borderRadius: 8
              }}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ color: COLORS.textPrimary, fontSize: 20, fontWeight: 'bold' }}>Member Profile</Text>
            </View>
            <TouchableOpacity 
              onPress={handleDeleteProfile}
              style={{ 
                backgroundColor: 'rgba(239, 83, 80, 0.1)', 
                padding: 8, 
                borderRadius: 8 
              }}
            >
              <MaterialIcons name="delete-outline" size={24} color={COLORS.expiringBadge} />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <ScrollView 
          style={{ flex: 1 }} 
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Membership Status Card */}
                <View style={{ 
                margin: 16, 
                borderRadius: 16, 
                overflow: 'hidden',
                }}>
                <LinearGradient
                  colors={[
                  'rgba(30, 144, 255, 0.2)', 
                  'rgba(18, 18, 18, 0.9)'
                  ]}
                  style={{ 
                  padding: 20, 
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: 'rgba(51, 51, 51, 0.8)'
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View>
                    <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>Member ID</Text>
                    <Text style={{ color: COLORS.textPrimary, fontSize: 22, fontWeight: 'bold' }}>{profile.gym_id}</Text>
                  </View>
                  
                  <View style={{ 
                    backgroundColor: 'rgba(44, 44, 44, 0.8)', 
                    paddingVertical: 6, 
                    paddingHorizontal: 12, 
                    borderRadius: 20,
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: membershipStatus?.color || COLORS.textTertiary
                  }}>
                    <View style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: 4, 
                    backgroundColor: membershipStatus?.color || COLORS.textTertiary,
                    marginRight: 6
                    }} />
                    <Text style={{ color: membershipStatus?.color || COLORS.textTertiary, fontWeight: '500' }}>
                    {membershipStatus?.text}
                    </Text>
                  </View>
                  </View>

                  <View style={{ marginTop: 16 }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>Member Name</Text>
                  <Text style={{ color: COLORS.textPrimary, fontSize: 24, fontWeight: 'bold' }}>{profile.name}</Text>
                  </View>

                  {/* Expiry date on its own line */}
                  <View style={{ marginTop: 16 }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>Expiry Date</Text>
                  <Text style={{ color: COLORS.textPrimary, fontSize: 18 }}>
                    {formatDate(profile.end_date)}
                  </Text>
                  </View>
                  
                  {/* Buttons on a separate line */}
                  <View style={{ 
                  marginTop: 16,
                  flexDirection: 'row',
                  justifyContent: 'flex-end'
                  }}>
                  {/* Show Renew button if membership is expiring soon or expired */}
                  {(membershipStatus?.needsRenewal || membershipStatus?.text === 'Expired') && (
                    <TouchableOpacity 
                    onPress={handleRenewMembership}
                    style={{ 
                      backgroundColor: 'rgba(251, 192, 45, 0.2)', 
                      paddingVertical: 10, 
                      paddingHorizontal: 16,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: COLORS.dueBadge,
                      marginRight: 10
                    }}
                    disabled={renewLoading}
                    >
                    <MaterialCommunityIcons name="autorenew" size={18} color={COLORS.dueBadge} />
                    <Text style={{ 
                      marginLeft: 8, 
                      color: COLORS.dueBadge, 
                      fontWeight: '600' 
                    }}>
                      {renewLoading ? 'Processing...' : 'Renew'}
                    </Text>
                    </TouchableOpacity>
                  )}
                  
                  {editMode ? (
                    <>
                    <TouchableOpacity 
                      onPress={handleCancelEdit}
                      style={{ 
                      backgroundColor: 'rgba(239, 83, 80, 0.2)', 
                      paddingVertical: 10, 
                      paddingHorizontal: 16,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: COLORS.expiringBadge,
                      marginRight: 10
                      }}
                    >
                      <Feather name="x" size={18} color={COLORS.expiringBadge} />
                      <Text style={{ 
                      marginLeft: 8, 
                      color: COLORS.expiringBadge, 
                      fontWeight: '600' 
                      }}>
                      Cancel
                      </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      onPress={handleSave}
                      style={{ 
                      backgroundColor: 'rgba(76, 175, 80, 0.2)', 
                      paddingVertical: 10, 
                      paddingHorizontal: 16,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: COLORS.activeBadge
                      }}
                    >
                      <Feather name="check" size={18} color={COLORS.activeBadge} />
                      <Text style={{ 
                      marginLeft: 8, 
                      color: COLORS.activeBadge, 
                      fontWeight: '600' 
                      }}>
                      Save
                      </Text>
                    </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity 
                    onPress={() => setEditMode(true)}
                    style={{ 
                      backgroundColor: 'rgba(30, 144, 255, 0.2)', 
                      paddingVertical: 10, 
                      paddingHorizontal: 16,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderWidth: 1,
                      borderColor: COLORS.accent
                    }}
                    >
                    <Feather name="edit-2" size={18} color={COLORS.accent} />
                    <Text style={{ 
                      marginLeft: 8, 
                      color: COLORS.accent, 
                      fontWeight: '600' 
                    }}>
                      Edit
                    </Text>
                    </TouchableOpacity>
                  )}
                  </View>
                </LinearGradient>
                </View>

                {/* Personal Information Section */}
                <View style={{ 
                marginHorizontal: 16,
                marginTop: 8, 
                backgroundColor: COLORS.cardBg, 
                borderRadius: 16,
                borderWidth: 1,
                borderColor: COLORS.border,
                overflow: 'hidden'
                }}>
                <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(51, 51, 51, 0.5)' }}>
                  <Text style={{ color: COLORS.textSecondary, fontSize: 16, fontWeight: '600' }}>
                  Personal Information
                  </Text>
                </View>

                {/* Phone Number Field */}
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(51, 51, 51, 0.5)'
            }}>
              <MaterialIcons name="phone" size={22} color={COLORS.textSecondary} style={{ marginRight: 12 }} />
              <Text style={{ color: COLORS.textSecondary, fontSize: 16, width: 100 }}>Phone</Text>
              
              {editMode ? (
                <TextInput
                  style={{ 
                    flex: 1, 
                    color: COLORS.textPrimary, 
                    fontSize: 16, 
                    backgroundColor: COLORS.inputBg,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6
                  }}
                  value={form.phone_number}
                  onChangeText={(text) => setForm({ ...form, phone_number: text })}
                  keyboardType="phone-pad"
                  placeholderTextColor={COLORS.textTertiary}
                />
              ) : (
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Text style={{ color: COLORS.textPrimary, fontSize: 16 }}>{profile.phone_number}</Text>
                  <View style={{ flexDirection: 'row' }}>
                    <TouchableOpacity 
                      onPress={() => Linking.openURL(`tel:${profile.phone_number}`)}
                      style={{ 
                        backgroundColor: 'rgba(30, 144, 255, 0.1)', 
                        padding: 8, 
                        borderRadius: 8,
                        marginLeft: 8
                      }}
                    >
                      <Feather name="phone" size={20} color={COLORS.accent} />
                    </TouchableOpacity>
                    <TouchableOpacity 
                      onPress={() => Linking.openURL(`whatsapp://send?phone=91${profile.phone_number}`)}
                      style={{ 
                        backgroundColor: 'rgba(76, 175, 80, 0.1)', 
                        padding: 8, 
                        borderRadius: 8,
                        marginLeft: 8
                      }}
                    >
                      <Feather name="message-circle" size={20} color={COLORS.activeBadge} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Name Field */}
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(51, 51, 51, 0.5)'
            }}>
              <MaterialIcons name="person" size={22} color={COLORS.textSecondary} style={{ marginRight: 12 }} />
              <Text style={{ color: COLORS.textSecondary, fontSize: 16, width: 100 }}>Name</Text>
              
              {editMode ? (
                <TextInput
                  style={{ 
                    flex: 1, 
                    color: COLORS.textPrimary, 
                    fontSize: 16, 
                    backgroundColor: COLORS.inputBg,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6
                  }}
                  value={form.name}
                  onChangeText={(text) => setForm({ ...form, name: text })}
                  placeholderTextColor={COLORS.textTertiary}
                />
              ) : (
                <Text style={{ flex: 1, color: COLORS.textPrimary, fontSize: 16 }}>{profile.name}</Text>
              )}
            </View>

            {/* ID Card Number Field */}
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              padding: 16,
              borderBottomWidth: editMode ? 1 : 0,
              borderBottomColor: 'rgba(51, 51, 51, 0.5)'
            }}>
              <MaterialIcons name="credit-card" size={22} color={COLORS.textSecondary} style={{ marginRight: 12 }} />
              <Text style={{ color: COLORS.textSecondary, fontSize: 16, width: 100 }}>ID Card</Text>
              
              {editMode ? (
                <TextInput
                  style={{ 
                    flex: 1, 
                    color: COLORS.textPrimary, 
                    fontSize: 16, 
                    backgroundColor: COLORS.inputBg,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6
                  }}
                  value={form.id_card_number}
                  onChangeText={(text) => setForm({ ...form, id_card_number: text })}
                  placeholderTextColor={COLORS.textTertiary}
                />
              ) : (
                <Text style={{ flex: 1, color: COLORS.textPrimary, fontSize: 16 }}>
                  {profile.id_card_number || 'Not provided'}
                </Text>
              )}
            </View>

            {/* Gym ID Field - only shown in edit mode */}
            {editMode && (
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                padding: 16,
              }}>
                <MaterialIcons name="badge" size={22} color={COLORS.textSecondary} style={{ marginRight: 12 }} />
                <Text style={{ color: COLORS.textSecondary, fontSize: 16, width: 100 }}>Gym ID</Text>
                
                <TextInput
                  style={{ 
                    flex: 1, 
                    color: COLORS.textPrimary, 
                    fontSize: 16, 
                    backgroundColor: COLORS.inputBg,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6
                  }}
                  value={form.gym_id}
                  onChangeText={(text) => setForm({ ...form, gym_id: text })}
                  placeholderTextColor={COLORS.textTertiary}
                />
              </View>
            )}
          </View>

          {/* Enhanced Attendance Tracker */}
          <AttendanceTracker gymId={profile.gym_id} token={user.token} />

          {/* Membership Transactions Section */}
          <View style={{ margin: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
              <MaterialCommunityIcons 
                name="ticket-confirmation-outline" 
                size={24} 
                color={COLORS.accent} 
                style={{ marginRight: 8 }} 
              />
              <Text style={{ 
                color: COLORS.textPrimary, 
                fontSize: 18, 
                fontWeight: 'bold' 
              }}>
                Membership History
              </Text>
            </View>

            {sortedTransactions.length > 0 ? (
              sortedTransactions.map((membership, index) => (
                <MembershipCard 
                  key={membership.id} 
                  membership={membership} 
                  token={user.token}
                  onTransactionUpdate={fetchProfile}
                  isLatest={index === 0}
                />
              ))
            ) : (
              <View style={{ 
                alignItems: 'center', 
                justifyContent: 'center', 
                backgroundColor: 'rgba(30,30,30,0.5)', 
                borderRadius: 16, 
                padding: 24,
                borderWidth: 1,
                borderColor: 'rgba(51, 51, 51, 0.5)'
              }}>
                <MaterialCommunityIcons name="ticket-outline" size={48} color={COLORS.textTertiary} />
                <Text style={{ 
                  marginTop: 12, 
                  fontSize: 16, 
                  color: COLORS.textSecondary, 
                  textAlign: 'center' 
                }}>
                  No membership transactions found
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
        
        {/* Renew Membership Modal */}
        <RenewMembershipModal
          visible={renewModalVisible}
          onClose={() => setRenewModalVisible(false)}
          latestMembership={sortedTransactions[0]}
          gymId={profile.gym_id}
          token={user.token}
          onSuccess={fetchProfile}
          customerEndDate={profile.end_date}
        />

        {/* Custom Alert Modal */}
        <CustomAlert
          visible={alertVisible}
          title={alertTitle}
          message={alertMessage}
          type={alertType}
          buttons={alertButtons}
          onClose={() => setAlertVisible(false)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

export default ProfileScreen;