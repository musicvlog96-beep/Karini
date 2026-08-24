import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Property, NotificationItem } from './src/types';
import { MOCK_NOTIFICATIONS, PROPERTIES } from './src/data/mockData';
import { COLORS } from './src/constants/theme';

import { HomeScreen } from './src/screens/HomeScreen';
import { SearchScreen } from './src/screens/SearchScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { MessagesScreen } from './src/screens/MessagesScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';

import { BottomTabBar, TabType } from './src/components/BottomTabBar';
import { DateRangeModal } from './src/components/DateRangeModal';
import { NotificationsModal } from './src/components/NotificationsModal';
import { PropertyDetailModal } from './src/components/PropertyDetailModal';
import { AddPropertyModal } from './src/components/AddPropertyModal';

export default function App() {
  // Preload icon fonts for web & mobile
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  });

  // Global App State
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [properties, setProperties] = useState<Property[]>(PROPERTIES);
  const [selectedCity, setSelectedCity] = useState<string>('All Cities');
  const [checkInDate, setCheckInDate] = useState<string>('Oct 01, 2025');
  const [checkOutDate, setCheckOutDate] = useState<string>('Oct 31, 2025');
  const [budgetRange, setBudgetRange] = useState<string>('all');
  const [rentalPeriod, setRentalPeriod] = useState<'month' | 'night'>('month');

  // Favorites & Notifications State
  const [favorites, setFavorites] = useState<string[]>(['prop-1', 'prop-2']);
  const [notifications, setNotifications] = useState<NotificationItem[]>(MOCK_NOTIFICATIONS);

  // Modals state
  const [selectedPropertyDetail, setSelectedPropertyDetail] = useState<Property | null>(null);
  const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showAddProperty, setShowAddProperty] = useState<boolean>(false);

  if (!fontsLoaded) {
    return null;
  }

  const handleToggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleAddProperty = (newProperty: Property) => {
    setProperties((prev) => [newProperty, ...prev]);

    // Create notification alert for newly added property
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: lang === 'ar' ? 'تمت إضافة العقار بنجاح! 🏠' : 'Property Listed Successfully! 🏠',
      message:
        lang === 'ar'
          ? `عقارك "${newProperty.titleAr}" في ${newProperty.cityAr} أصبح معروضاً الآن للجمهور.`
          : `Your property "${newProperty.title}" in ${newProperty.city} is now live on Karrini.`,
      time: 'Just now',
      isRead: false,
      type: 'system',
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  const handlePerformSearch = () => {
    setActiveTab('search');
  };

  const handleStartChatFromDetail = (property: Property) => {
    setSelectedPropertyDetail(null);
    setActiveTab('messages');
  };

  return (
    <View style={styles.appContainer}>
      <StatusBar style="dark" />

      {/* Main Tab Screens */}
      {activeTab === 'home' && (
        <HomeScreen
          properties={properties}
          lang={lang}
          onToggleLang={handleToggleLanguage}
          selectedCity={selectedCity}
          onSelectCity={setSelectedCity}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          onOpenDatePicker={() => setShowDatePicker(true)}
          budgetRange={budgetRange}
          onSelectBudget={setBudgetRange}
          rentalPeriod={rentalPeriod}
          onTogglePeriod={setRentalPeriod}
          onPerformSearch={handlePerformSearch}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onViewDetails={(prop) => setSelectedPropertyDetail(prop)}
          onOpenNotifications={() => setShowNotifications(true)}
          onOpenAddProperty={() => setShowAddProperty(true)}
          unreadNotificationsCount={unreadNotifCount}
          onNavigateToTab={(tab) => setActiveTab(tab)}
        />
      )}

      {activeTab === 'search' && (
        <SearchScreen
          properties={properties}
          lang={lang}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onViewDetails={(prop) => setSelectedPropertyDetail(prop)}
        />
      )}

      {activeTab === 'favorites' && (
        <FavoritesScreen
          lang={lang}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onViewDetails={(prop) => setSelectedPropertyDetail(prop)}
          onNavigateHome={() => setActiveTab('home')}
        />
      )}

      {activeTab === 'messages' && <MessagesScreen lang={lang} />}

      {activeTab === 'profile' && (
        <ProfileScreen
          lang={lang}
          onToggleLang={handleToggleLanguage}
          onOpenNotifications={() => setShowNotifications(true)}
          onOpenAddProperty={() => setShowAddProperty(true)}
        />
      )}

      {/* Global Modals */}
      <DateRangeModal
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        lang={lang}
        currentCheckIn={checkInDate}
        currentCheckOut={checkOutDate}
        onSelectDates={(inDate, outDate) => {
          setCheckInDate(inDate);
          setCheckOutDate(outDate);
        }}
      />

      <NotificationsModal
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
        lang={lang}
        notifications={notifications}
        onMarkAllRead={handleMarkNotificationsRead}
      />

      <PropertyDetailModal
        visible={!!selectedPropertyDetail}
        property={selectedPropertyDetail}
        onClose={() => setSelectedPropertyDetail(null)}
        lang={lang}
        isFavorite={
          selectedPropertyDetail ? favorites.includes(selectedPropertyDetail.id) : false
        }
        onToggleFavorite={handleToggleFavorite}
        onStartChat={handleStartChatFromDetail}
      />

      <AddPropertyModal
        visible={showAddProperty}
        onClose={() => setShowAddProperty(false)}
        lang={lang}
        onAddProperty={handleAddProperty}
      />

      {/* Global Bottom Navigation Bar */}
      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        lang={lang}
        favoritesCount={favorites.length}
        unreadMessagesCount={1}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
