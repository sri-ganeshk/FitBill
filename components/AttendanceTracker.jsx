import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const apiUrl = process.env.EXPO_PUBLIC_API_URL;

// Colors from the provided palette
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

const AttendanceTracker = ({ gymId, token }) => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get(`${apiUrl}/attendance/${gymId}`, {
        headers: { authorization: `Bearer ${token}` }
      });
      
      setAttendanceData(response.data.history || []);
      setTodayAttendance(response.data.today);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching attendance:', err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [gymId]);

  const handleCheckIn = async () => {
    try {
      await axios.post(`${apiUrl}/attendance/check-in`, 
        { gym_id: gymId },
        { headers: { authorization: `Bearer ${token}` }}
      );
      Alert.alert('Success', 'Check-in recorded successfully');
      fetchAttendance();
    } catch (err) {
      Alert.alert('Error', `Failed to record check-in: ${err.message}`);
    }
  };

  const handleCheckOut = async () => {
    try {
      await axios.post(`${apiUrl}/attendance/check-out`, 
        { gym_id: gymId },
        { headers: { authorization: `Bearer ${token}` }}
      );
      Alert.alert('Success', 'Check-out recorded successfully');
      fetchAttendance();
    } catch (err) {
      Alert.alert('Error', `Failed to record check-out: ${err.message}`);
    }
  };

  const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    
    const date = new Date(dateString);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${formattedMinutes} ${ampm}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    if (checkDate.getTime() === today.getTime()) {
      return 'Today';
    } else if (checkDate.getTime() === yesterday.getTime()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-GB', { 
        day: '2-digit', 
        month: 'short'
      });
    }
  };

  return (
    <View style={{ margin: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <MaterialIcons name="history" size={24} color={COLORS.accent} style={{ marginRight: 8 }} />
        <Text style={{ 
          color: COLORS.textPrimary, 
          fontSize: 18, 
          fontWeight: 'bold' 
        }}>
          Attendance Tracking
        </Text>
      </View>

      <View style={{ 
        backgroundColor: COLORS.cardBg, 
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden'
      }}>
        {loading ? (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <ActivityIndicator size="small" color={COLORS.accent} />
            <Text style={{ color: COLORS.textSecondary, marginTop: 8 }}>Loading attendance data...</Text>
          </View>
        ) : (
          <>
            {/* Today's Check-in/Check-out Card */}
            <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
                <Text style={{ color: COLORS.textSecondary, fontSize: 14, fontWeight: '500' }}>TODAY'S ATTENDANCE</Text>
                <Text style={{ color: COLORS.textSecondary, fontSize: 14 }}>
                  {new Date().toLocaleDateString('en-GB')}
                </Text>
              </View>
              
              {todayAttendance ? (
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ 
                      backgroundColor: 'rgba(30, 144, 255, 0.15)', 
                      padding: 10, 
                      borderRadius: 12,
                      marginRight: 12
                    }}>
                      <MaterialIcons name="login" size={24} color={COLORS.accent} />
                    </View>
                    <View>
                      <Text style={{ color: COLORS.textSecondary, fontSize: 12 }}>CHECK IN</Text>
                      <Text style={{ color: COLORS.textPrimary, fontSize: 18, fontWeight: '500' }}>
                        {formatTime(todayAttendance.check_in_time)}
                      </Text>
                    </View>
                  </View>

                  <View style={{ 
                    width: 1, 
                    height: 30, 
                    backgroundColor: COLORS.border,
                    marginHorizontal: 16 
                  }} />

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ 
                      backgroundColor: todayAttendance.check_out_time 
                        ? 'rgba(239, 83, 80, 0.15)' 
                        : 'rgba(51, 51, 51, 0.5)', 
                      padding: 10, 
                      borderRadius: 12,
                      marginRight: 12
                    }}>
                      <MaterialIcons 
                        name="logout" 
                        size={24} 
                        color={todayAttendance.check_out_time ? COLORS.expiringBadge : COLORS.textTertiary} 
                      />
                    </View>
                    <View>
                      <Text style={{ 
                        color: todayAttendance.check_out_time ? COLORS.textSecondary : COLORS.textTertiary, 
                        fontSize: 12 
                      }}>
                        CHECK OUT
                      </Text>
                      <Text style={{ 
                        color: todayAttendance.check_out_time ? COLORS.textPrimary : COLORS.textTertiary, 
                        fontSize: 18, 
                        fontWeight: '500' 
                      }}>
                        {formatTime(todayAttendance.check_out_time)}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ color: COLORS.textSecondary, marginBottom: 12 }}>
                    No check-in recorded for today
                  </Text>
                  <TouchableOpacity
                    onPress={handleCheckIn}
                    style={{
                      backgroundColor: 'rgba(76, 175, 80, 0.1)',
                      paddingVertical: 12,
                      paddingHorizontal: 20,
                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: COLORS.activeBadge,
                      width: '80%'
                    }}
                  >
                    <MaterialIcons name="login" size={20} color={COLORS.activeBadge} style={{ marginRight: 8 }} />
                    <Text style={{ color: COLORS.activeBadge, fontSize: 16, fontWeight: '600' }}>Check In Now</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Check-out button */}
              {todayAttendance?.check_in_time && !todayAttendance?.check_out_time && (
                <TouchableOpacity
                  onPress={handleCheckOut}
                  style={{
                    backgroundColor: 'rgba(239, 83, 80, 0.1)',
                    paddingVertical: 10,
                    paddingHorizontal: 16,
                    borderRadius: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: COLORS.expiringBadge,
                    marginTop: 12
                  }}
                >
                  <MaterialIcons name="logout" size={18} color={COLORS.expiringBadge} style={{ marginRight: 8 }} />
                  <Text style={{ color: COLORS.expiringBadge, fontWeight: '600' }}>Check Out</Text>
                </TouchableOpacity>
              )}
            </View>
            
            {/* Attendance History */}
            <View style={{ padding: 16 }}>
              <TouchableOpacity 
                onPress={() => setExpanded(!expanded)}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}
              >
                <Text style={{ color: COLORS.textSecondary, fontSize: 14, fontWeight: '500' }}>ATTENDANCE HISTORY</Text>
                <Feather 
                  name={expanded ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color={COLORS.textSecondary} 
                />
              </TouchableOpacity>
              
              {expanded && (
                attendanceData.length > 0 ? (
                  attendanceData.slice(0, 7).map((record, index) => (
                    <View 
                      key={index} 
                      style={{ 
                        flexDirection: 'row', 
                        justifyContent: 'space-between', 
                        paddingVertical: 10,
                        borderBottomWidth: index < attendanceData.slice(0, 7).length - 1 ? 1 : 0,
                        borderBottomColor: 'rgba(51, 51, 51, 0.3)'
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{ 
                          backgroundColor: COLORS.inputBg, 
                          padding: 8, 
                          borderRadius: 8,
                          width: 36,
                          height: 36,
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 12
                        }}>
                          <Text style={{ color: COLORS.textSecondary, fontWeight: '600', fontSize: 12 }}>
                            {formatDate(record.date).slice(0, 2)}
                          </Text>
                        </View>
                        <Text style={{ color: COLORS.textPrimary }}>{formatDate(record.date)}</Text>
                      </View>
                      <View style={{ flexDirection: 'row' }}>
                        <Text style={{ color: COLORS.accent, marginRight: 12 }}>
                          In: {formatTime(record.check_in_time)}
                        </Text>
                        <Text style={{ 
                          color: record.check_out_time ? COLORS.expiringBadge : COLORS.textTertiary 
                        }}>
                          Out: {formatTime(record.check_out_time)}
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <View style={{ padding: 16, alignItems: 'center' }}>
                    <Text style={{ color: COLORS.textTertiary }}>No attendance records found</Text>
                  </View>
                )
              )}
              
              {expanded && attendanceData.length > 7 && (
                <TouchableOpacity 
                  style={{ 
                    paddingVertical: 12, 
                    alignItems: 'center',
                    marginTop: 8,
                    backgroundColor: COLORS.inputBg,
                    borderRadius: 8
                  }}
                >
                  <Text style={{ color: COLORS.accent }}>View All Records</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}
      </View>
    </View>
  );
};

export default AttendanceTracker;