import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Dimensions, Animated } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { mockCafes } from '../../src/data/mockCafes';
import Polaroid from '../../src/components/Polaroid';
import { useCafes } from '../../src/context/CafesContext';
import { normalizeCafe } from '../../src/utils/normalize';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useRef, useState } from 'react';

const { width } = Dimensions.get('window');

export default function CafeDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { cafes } = useCafes();
  const [showHours, setShowHours] = useState(false);

  // Retrieve café from saved state, fallback to mock, and normalize
  const cafe = useMemo(() => {
    const saved = cafes.find((c) => c.id === id);
    if (saved) return saved;

    const mock = mockCafes.find((c) => c.id === id);
    if (mock) return normalizeCafe(mock);

    return null;
  }, [id, cafes]);

  // Pulsing animation for active live occupancy dot
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  if (!cafe) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#FAF3DD" />
        <Text style={styles.errorText}>Café details not found.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle external link clicks
  const handleOpenLink = async (url) => {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        console.warn("Cannot open URL:", url);
      }
    } catch (err) {
      console.error("Linking error:", err);
    }
  };

  // Determine occupancy badge style
  const isBusy = cafe.busyness === 'Busy';
  const isModerate = cafe.busyness === 'Moderate';
  const indicatorColor = isBusy ? '#C0392B' : isModerate ? '#B5760A' : '#1A7A5E';
  const indicatorBg = isBusy ? '#FBE6E4' : isModerate ? '#FDF1DC' : '#E3F4ED';

  return (
    <View style={styles.container}>
      {/* Header bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.circleButton} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={22} color="#690b22" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>ZenBrew Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <Text style={styles.heading}>{cafe.name}</Text>
        
        {/* Address */}
        <View style={styles.addressRow}>
          <Ionicons name="location-outline" size={16} color="#ceb793" />
          <Text style={styles.addressText}>{cafe.address}</Text>
        </View>

        {/* Polaroid horizontal image slider */}
        {cafe.images && cafe.images.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gallery}
          >
            {cafe.images.map((img, index) => (
              <View key={index} style={styles.polaroidWrapper}>
                <Polaroid
                  image={img.uri}
                  caption={`${cafe.name} #${index + 1}`}
                  rotation={index % 2 === 0 ? -1.5 : 1.5}
                />
              </View>
            ))}
          </ScrollView>
        )}

        {/* Info Highlights Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>RATING</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingVal}>{cafe.rating}</Text>
              <Ionicons name="star" size={16} color="#F5A623" />
            </View>
            <Text style={styles.subInfoLabel}>({cafe.rating_count} reviews)</Text>
          </View>
          <View style={styles.dividerCol} />
          <View style={styles.infoCol}>
            <Text style={styles.infoLabel}>PRICE RANGE</Text>
            <Text style={styles.infoVal}>{cafe.price_range}</Text>
            <Text style={styles.subInfoLabel}>Average spend</Text>
          </View>
          {cafe.distanceLabel ? (
            <>
              <View style={styles.dividerCol} />
              <View style={styles.infoCol}>
                <Text style={styles.infoLabel}>DISTANCE</Text>
                <Text style={styles.infoVal}>{cafe.distanceLabel}</Text>
                <Text style={styles.subInfoLabel}>From you</Text>
              </View>
            </>
          ) : null}
        </View>

        {/* Monitoringoccupancy Dashboard Card */}
        <View style={styles.occupancyCard}>
          <Text style={styles.sectionTitle}>Live Occupancy & Monitoring</Text>
          
          <View style={styles.occupancyRow}>
            {/* Pulsing indicator */}
            <View style={[styles.badge, { backgroundColor: indicatorBg }]}>
              <Animated.View style={[styles.dot, { backgroundColor: indicatorColor, transform: [{ scale: pulseAnim }] }]} />
              <Text style={[styles.badgeText, { color: indicatorColor }]}>{cafe.busyness} Occupancy</Text>
            </View>
            <Text style={styles.occupancyPercent}>{cafe.busyness_percent}% Full</Text>
          </View>

          {/* Seat count tracker */}
          <View style={styles.seatsContainer}>
            <View style={styles.seatsHeader}>
              <Text style={styles.seatsText}>
                <Text style={styles.boldSeats}>{cafe.seats_available}</Text> of {cafe.total_seats} seats free
              </Text>
              <Ionicons name="people" size={18} color="#ceb793" />
            </View>
            <View style={styles.seatsBarBg}>
              <View 
                style={[
                  styles.seatsBarFill, 
                  { 
                    width: `${Math.min(100, Math.max(5, (cafe.seats_available / cafe.total_seats) * 100))}%`,
                    backgroundColor: indicatorColor 
                  }
                ]} 
              />
            </View>
          </View>
        </View>

        {/* Accordion list of weekday descriptions */}
        {cafe.opening_hours && cafe.opening_hours.length > 0 && (
          <View style={styles.accordion}>
            <TouchableOpacity 
              style={styles.accordionHeader} 
              onPress={() => setShowHours(!showHours)}
              activeOpacity={0.8}
            >
              <View style={styles.hoursHeaderLeft}>
                <Ionicons name="time" size={18} color="#ceb793" />
                <Text style={styles.accordionTitle}>Opening Hours</Text>
              </View>
              <Ionicons name={showHours ? "chevron-up" : "chevron-down"} size={20} color="#ceb793" />
            </TouchableOpacity>

            {showHours && (
              <View style={styles.accordionContent}>
                {cafe.opening_hours.map((day, idx) => (
                  <Text key={idx} style={styles.hoursRow}>
                    {day}
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Action Button Links */}
        <View style={styles.actionsContainer}>
          {cafe.maps_uri ? (
            <TouchableOpacity 
              style={[styles.actionBtn, styles.mapsBtn]} 
              onPress={() => handleOpenLink(cafe.maps_uri)}
              activeOpacity={0.85}
            >
              <Ionicons name="map" size={18} color="#FAF3DD" />
              <Text style={styles.actionBtnText}>Open in Google Maps</Text>
            </TouchableOpacity>
          ) : null}

          {cafe.website_uri ? (
            <TouchableOpacity 
              style={[styles.actionBtn, styles.webBtn]} 
              onPress={() => handleOpenLink(cafe.website_uri)}
              activeOpacity={0.85}
            >
              <Ionicons name="globe" size={18} color="#690b22" />
              <Text style={[styles.actionBtnText, { color: '#690b22' }]}>Visit Website</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#90553c',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: 'rgba(144, 85, 60, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: '#a86548',
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FAF3DD',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#FAF3DD',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 38,
    fontWeight: 'bold',
    fontFamily: 'Funky-Vintage',
    color: '#FAF3DD',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  addressText: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#ceb793',
    textAlign: 'center',
    flexShrink: 1,
  },
  gallery: {
    paddingVertical: 8,
    paddingLeft: 8,
    gap: 16,
    marginBottom: 24,
  },
  polaroidWrapper: {
    transform: [{ scale: 0.95 }],
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FAF3DD',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#690b22',
    paddingVertical: 14,
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  infoCol: {
    alignItems: 'center',
    flex: 1,
  },
  dividerCol: {
    width: 1.5,
    backgroundColor: '#d8cfbe',
    marginVertical: 4,
  },
  infoLabel: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#a88d77',
    marginBottom: 4,
  },
  infoVal: {
    fontSize: 15,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#690b22',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingVal: {
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#690b22',
  },
  subInfoLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    color: '#813D18',
    marginTop: 2,
  },
  occupancyCard: {
    backgroundColor: 'rgba(250, 243, 221, 0.12)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#ceb793',
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#FAF3DD',
    marginBottom: 14,
  },
  occupancyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  occupancyPercent: {
    fontSize: 16,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#FAF3DD',
  },
  seatsContainer: {
    gap: 8,
  },
  seatsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatsText: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#ceb793',
  },
  boldSeats: {
    fontWeight: 'bold',
    color: '#FAF3DD',
  },
  seatsBarBg: {
    height: 8,
    backgroundColor: 'rgba(250, 243, 221, 0.25)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  seatsBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  accordion: {
    backgroundColor: 'rgba(250, 243, 221, 0.12)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#ceb793',
    overflow: 'hidden',
    marginBottom: 24,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  hoursHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accordionTitle: {
    fontSize: 15,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#FAF3DD',
  },
  accordionContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 6,
  },
  hoursRow: {
    fontSize: 13,
    fontFamily: 'monospace',
    color: '#ceb793',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  mapsBtn: {
    backgroundColor: '#1A7A5E',
  },
  webBtn: {
    backgroundColor: '#FAF3DD',
    borderWidth: 1.5,
    borderColor: '#690b22',
  },
  actionBtnText: {
    fontSize: 15,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#FAF3DD',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#90553c',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    fontFamily: 'monospace',
    color: '#FAF3DD',
    textAlign: 'center',
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#FAF3DD',
    borderRadius: 999,
  },
  backButtonText: {
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#690b22',
  },
});