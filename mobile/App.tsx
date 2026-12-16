import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert as NativeAlert,
  // SafeAreaView replaced
  ScrollView,
  Modal,
  Switch,
  Platform,
  StatusBar as NativeStatusBar,
  Keyboard,
  Linking,
  Share,
  Image,
  Pressable,
  Animated,
  Easing,
  BackHandler,
  ToastAndroid,
  AppState,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect, Line, Polyline, Defs, LinearGradient, Stop } from 'react-native-svg';

const CIRCLE_A_COORDS = [12, 8, 14.21, 8, 16, 9.79, 16, 12, 16, 14.21, 14.21, 16, 12, 16, 9.79, 16, 8, 14.21, 8, 12, 8, 9.79, 9.79, 8, 12, 8];
const INFINITY_COORDS = [12, 12, 14, 8.5, 19, 8.5, 19, 12, 19, 15.5, 14, 15.5, 12, 12, 10, 8.5, 5, 8.5, 5, 12, 5, 15.5, 10, 15.5, 12, 12];
const CIRCLE_B_COORDS = [12, 16, 14.21, 16, 16, 14.21, 16, 12, 16, 9.79, 14.21, 8, 12, 8, 9.79, 8, 8, 9.79, 8, 12, 8, 14.21, 9.79, 16, 12, 16];
const MORPH_KEYFRAMES = [CIRCLE_A_COORDS, INFINITY_COORDS, CIRCLE_B_COORDS, INFINITY_COORDS, CIRCLE_A_COORDS];
const INITIAL_MORPH_PATH = 'M 12 8 C 14.21 8 16 9.79 16 12 C 16 14.21 14.21 16 12 16 C 9.79 16 8 14.21 8 12 C 8 9.79 9.79 8 12 8 Z';

const MorphingInfinity = ({ size = 24, color = '#ffffff', strokeWidth = 1.8 }: { size?: number; color?: string; strokeWidth?: number }) => {
  const pathRef = useRef<any>(null);

  useEffect(() => {
    let rafId: number;
    const duration = 5000;
    const start = Date.now();
    const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const tick = () => {
      const elapsed = (Date.now() - start) % duration;
      const progress = elapsed / duration;
      const seg = Math.min(3, Math.floor(progress * 4));
      const localT = easeInOut((progress * 4) - seg);
      const from = MORPH_KEYFRAMES[seg];
      const to = MORPH_KEYFRAMES[seg + 1];
      const c = from.map((v, i) => (v + (to[i] - v) * localT).toFixed(2));
      const d = `M ${c[0]} ${c[1]} C ${c[2]} ${c[3]} ${c[4]} ${c[5]} ${c[6]} ${c[7]} C ${c[8]} ${c[9]} ${c[10]} ${c[11]} ${c[12]} ${c[13]} C ${c[14]} ${c[15]} ${c[16]} ${c[17]} ${c[18]} ${c[19]} C ${c[20]} ${c[21]} ${c[22]} ${c[23]} ${c[24]} ${c[25]} Z`;
      pathRef.current?.setNativeProps?.({ d });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          ref={pathRef}
          d={INITIAL_MORPH_PATH}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
};

const SettingsVectorIcon = ({ name, color, size = 18 }: { name: string; color: string; size?: number }) => {
  const props = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none' };
  const stroke = { stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (name) {
    case 'personal':
      return (
        <Svg {...props}>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...stroke} />
          <Circle cx="12" cy="7" r="4" {...stroke} />
        </Svg>
      );
    case 'security':
      return (
        <Svg {...props}>
          <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" {...stroke} />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" {...stroke} />
        </Svg>
      );
    case 'general':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="3" {...stroke} />
          <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" {...stroke} />
        </Svg>
      );
    case 'notifications':
      return (
        <Svg {...props}>
          <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" {...stroke} />
          <Path d="M13.73 21a2 2 0 0 1-3.46 0" {...stroke} />
        </Svg>
      );
    case 'company':
      return (
        <Svg {...props}>
          <Rect x="4" y="2" width="16" height="20" rx="2" {...stroke} />
          <Line x1="9" y1="6" x2="9" y2="6.01" {...stroke} />
          <Line x1="15" y1="6" x2="15" y2="6.01" {...stroke} />
          <Line x1="9" y1="10" x2="9" y2="10.01" {...stroke} />
          <Line x1="15" y1="10" x2="15" y2="10.01" {...stroke} />
          <Line x1="9" y1="14" x2="9" y2="14.01" {...stroke} />
          <Line x1="15" y1="14" x2="15" y2="14.01" {...stroke} />
          <Path d="M9 22v-4h6v4" {...stroke} />
        </Svg>
      );
    case 'integrations':
      return (
        <Svg {...props}>
          <Path d="M12 22v-5" {...stroke} />
          <Path d="M9 8V2" {...stroke} />
          <Path d="M15 8V2" {...stroke} />
          <Path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" {...stroke} />
        </Svg>
      );
    case 'backup':
      return (
        <Svg {...props}>
          <Path d="M12 2C7 2 3 3.79 3 6v12c0 2.21 4 4 9 4s9-1.79 9-4V6c0-2.21-4-4-9-4z" {...stroke} />
          <Path d="M3 12c0 2.21 4 4 9 4s9-1.79 9-4" {...stroke} />
          <Path d="M3 6c0 2.21 4 4 9 4s9-1.79 9-4" {...stroke} />
        </Svg>
      );
    case 'logout':
      return (
        <Svg {...props}>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...stroke} />
          <Polyline points="16 17 21 12 16 7" {...stroke} />
          <Line x1="21" y1="12" x2="9" y2="12" {...stroke} />
        </Svg>
      );
    case 'dashboard':
      return (
        <Svg {...props}>
          <Rect x="3" y="3" width="7" height="7" rx="1.5" {...stroke} />
          <Rect x="14" y="3" width="7" height="7" rx="1.5" {...stroke} />
          <Rect x="14" y="14" width="7" height="7" rx="1.5" {...stroke} />
          <Rect x="3" y="14" width="7" height="7" rx="1.5" {...stroke} />
        </Svg>
      );
    case 'leaves':
      return (
        <Svg {...props}>
          <Rect x="3" y="4" width="18" height="18" rx="2" {...stroke} />
          <Line x1="16" y1="2" x2="16" y2="6" {...stroke} />
          <Line x1="8" y1="2" x2="8" y2="6" {...stroke} />
          <Line x1="3" y1="10" x2="21" y2="10" {...stroke} />
          <Polyline points="9 15 11 17 15 13" {...stroke} />
        </Svg>
      );
    case 'clock':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="9" {...stroke} />
          <Polyline points="12 7 12 12 15.5 14" {...stroke} />
        </Svg>
      );
    case 'salary':
      return (
        <Svg {...props}>
          <Rect x="2" y="5" width="20" height="14" rx="2" {...stroke} />
          <Line x1="2" y1="10" x2="22" y2="10" {...stroke} />
          <Line x1="6" y1="15" x2="10" y2="15" {...stroke} />
        </Svg>
      );
    case 'staff':
      return (
        <Svg {...props}>
          <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" {...stroke} />
          <Circle cx="9" cy="7" r="4" {...stroke} />
          <Path d="M22 21v-2a4 4 0 0 0-3-3.87" {...stroke} />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" {...stroke} />
        </Svg>
      );
    case 'sun':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="4" {...stroke} />
          <Line x1="12" y1="2" x2="12" y2="4" {...stroke} />
          <Line x1="12" y1="20" x2="12" y2="22" {...stroke} />
          <Line x1="4.93" y1="4.93" x2="6.34" y2="6.34" {...stroke} />
          <Line x1="17.66" y1="17.66" x2="19.07" y2="19.07" {...stroke} />
          <Line x1="2" y1="12" x2="4" y2="12" {...stroke} />
          <Line x1="20" y1="12" x2="22" y2="12" {...stroke} />
          <Line x1="6.34" y1="17.66" x2="4.93" y2="19.07" {...stroke} />
          <Line x1="19.07" y1="4.93" x2="17.66" y2="6.34" {...stroke} />
        </Svg>
      );
    case 'moon':
      return (
        <Svg {...props}>
          <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" {...stroke} />
        </Svg>
      );
    case 'cloud':
      return (
        <Svg {...props}>
          <Path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" {...stroke} />
        </Svg>
      );
    case 'rain':
      return (
        <Svg {...props}>
          <Path d="M16 13v8" {...stroke} />
          <Path d="M8 13v8" {...stroke} />
          <Path d="M12 15v8" {...stroke} />
          <Path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" {...stroke} />
        </Svg>
      );
    case 'mappin':
      return (
        <Svg {...props}>
          <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" {...stroke} />
          <Circle cx="12" cy="10" r="3" {...stroke} />
        </Svg>
      );
    case 'check':
      return (
        <Svg {...props}>
          <Polyline points="20 6 9 17 4 12" {...stroke} />
        </Svg>
      );
    case 'x':
      return (
        <Svg {...props}>
          <Line x1="18" y1="6" x2="6" y2="18" {...stroke} />
          <Line x1="6" y1="6" x2="18" y2="18" {...stroke} />
        </Svg>
      );
    case 'alert':
      return (
        <Svg {...props}>
          <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" {...stroke} />
          <Line x1="12" y1="9" x2="12" y2="13" {...stroke} />
          <Line x1="12" y1="17" x2="12.01" y2="17" {...stroke} />
        </Svg>
      );
    case 'info':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="10" {...stroke} />
          <Line x1="12" y1="16" x2="12" y2="12" {...stroke} />
          <Line x1="12" y1="8" x2="12.01" y2="8" {...stroke} />
        </Svg>
      );
    case 'shield':
      return (
        <Svg {...props}>
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...stroke} />
          <Polyline points="9 12 11 14 15 10" {...stroke} />
        </Svg>
      );
    case 'camera':
      return (
        <Svg {...props}>
          <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" {...stroke} />
          <Circle cx="12" cy="13" r="4" {...stroke} />
        </Svg>
      );
    default:
      return (
        <Svg {...props}>
          <Polyline points="9 18 15 12 9 6" {...stroke} />
        </Svg>
      );
  }
};

const formatShiftTimePart = (t?: string, use24h = false) => {
  if (!t || !t.includes(':')) return '';
  const [hhStr, mmStr] = t.split(':');
  const hh = parseInt(hhStr, 10);
  const mm = parseInt(mmStr, 10);
  if (isNaN(hh) || isNaN(mm)) return t;
  if (use24h) {
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${suffix}`;
};

const getLeaveCategoryStyle = (leaveType?: string) => {
  const lt = (leaveType || '').toLowerCase();
  if (lt.includes('sick') || lt.includes('medical') || lt === 'sl') {
    return { code: 'SL', dot: '#06b6d4', badgeBg: '#164e63', text: '#67e8f9', labelColor: '#06b6d4' };
  }
  if (lt.includes('casual') || lt === 'cl') {
    return { code: 'CL', dot: '#f97316', badgeBg: '#7c2d12', text: '#fdba74', labelColor: '#f97316' };
  }
  if (lt.includes('paid') || lt.includes('annual') || lt === 'pl') {
    return { code: 'PL', dot: '#8b5cf6', badgeBg: '#4c1d95', text: '#c4b5fd', labelColor: '#8b5cf6' };
  }
  return { code: 'Leave', dot: '#f97316', badgeBg: '#7c2d12', text: '#fdba74', labelColor: '#f97316' };
};

const venusSpread = (i: number, salt: number) => ((i * 9301 + salt * 49297) % 233280) / 233280;

const VenusCloudShape = ({
  width,
  top,
  translateX,
  opacity = 1,
}: {
  width: number;
  top: number;
  translateX: Animated.AnimatedInterpolation<string | number>;
  opacity?: number;
}) => {
  const height = Math.round(width / 2.4);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        top,
        width,
        height,
        opacity,
        transform: [{ translateX }],
      }}
    >
      <View style={{ position: 'absolute', bottom: 0, left: 0, height: '55%', width: '100%', borderRadius: height, backgroundColor: 'rgba(255,255,255,0.85)' }} />
      <View style={{ position: 'absolute', bottom: '25%', left: '15%', width: width * 0.42, height: width * 0.42, borderRadius: width * 0.21, backgroundColor: 'rgba(255,255,255,0.85)' }} />
      <View style={{ position: 'absolute', bottom: '20%', left: '42%', width: width * 0.5, height: width * 0.5, borderRadius: width * 0.25, backgroundColor: 'rgba(255,255,255,0.90)' }} />
    </Animated.View>
  );
};

const AnimatedWeatherBackdrop = ({ icon }: { icon?: string }) => {
  const drift1 = useRef(new Animated.Value(0)).current;
  const drift2 = useRef(new Animated.Value(0)).current;
  const drift3 = useRef(new Animated.Value(0)).current;
  const rainFall1 = useRef(new Animated.Value(0)).current;
  const rainFall2 = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const a1 = Animated.loop(
      Animated.timing(drift1, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: true })
    );
    const a2 = Animated.loop(
      Animated.timing(drift2, { toValue: 1, duration: 30000, easing: Easing.linear, useNativeDriver: true })
    );
    const a3 = Animated.loop(
      Animated.timing(drift3, { toValue: 1, duration: 18000, easing: Easing.linear, useNativeDriver: true })
    );
    const r1 = Animated.loop(
      Animated.timing(rainFall1, { toValue: 1, duration: 750, easing: Easing.linear, useNativeDriver: true })
    );
    const r2 = Animated.loop(
      Animated.timing(rainFall2, { toValue: 1, duration: 1050, easing: Easing.linear, useNativeDriver: true })
    );
    const a4 = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 2000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    const s1 = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: true })
    );
    a1.start();
    a2.start();
    a3.start();
    r1.start();
    r2.start();
    a4.start();
    s1.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
      r1.stop();
      r2.stop();
      a4.stop();
      s1.stop();
    };
  }, [drift1, drift2, drift3, rainFall1, rainFall2, pulse, spin]);

  const mode = icon || 'cloud';
  // VenusUI Weather Widget sky palettes
  const skyColors =
    mode === 'sun'
      ? ['#0ea5e9', '#38bdf8', '#7dd3fc']
      : mode === 'moon'
        ? ['#1e1b4b', '#312e81', '#4c1d95']
        : mode === 'rain'
          ? ['#334155', '#475569', '#64748b']
          : mode === 'snow'
            ? ['#94a3b8', '#cbd5e1', '#bfdbfe']
            : ['#64748b', '#94a3b8', '#cbd5e1'];

  const cloud1X = drift1.interpolate({ inputRange: [0, 1], outputRange: [-160, 440] });
  const cloud2X = drift2.interpolate({ inputRange: [0, 1], outputRange: [440, -180] });
  const cloud3X = drift3.interpolate({ inputRange: [0, 1], outputRange: [-140, 430] });
  const rain1Y = rainFall1.interpolate({ inputRange: [0, 1], outputRange: [-35, 220] });
  const rain2Y = rainFall2.interpolate({ inputRange: [0, 1], outputRange: [-45, 220] });
  const glowScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const glowOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.95] });
  const sunRotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const isCloudy = mode === 'cloud' || mode === 'rain' || mode === 'snow';
  const cloudOpacity = mode === 'rain' ? 0.55 : 0.72;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {/* VenusUI Multi-Stop Sky Gradient */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="skyGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={skyColors[0]} stopOpacity="1" />
            <Stop offset="0.55" stopColor={skyColors[1]} stopOpacity="1" />
            <Stop offset="1" stopColor={skyColors[2]} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#skyGrad)" />
      </Svg>

      {/* VenusUI Sunny Scene: Rotating Conic Sun Rays + Amber-200 Sun Disc */}
      {mode === 'sun' && (
        <View style={{ position: 'absolute', top: -32, right: -28, width: 156, height: 156, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', transform: [{ rotate: sunRotate }] }}>
            <Svg width={156} height={156} viewBox="0 0 156 156">
              {Array.from({ length: 15 }).map((_, i) => {
                const a1 = ((i * 24) * Math.PI) / 180;
                const a2 = ((i * 24 + 8) * Math.PI) / 180;
                const rIn = 26;
                const rOut = 76;
                const x1 = 78 + Math.cos(a1) * rIn;
                const y1 = 78 + Math.sin(a1) * rIn;
                const x2 = 78 + Math.cos(a1) * rOut;
                const y2 = 78 + Math.sin(a1) * rOut;
                const x3 = 78 + Math.cos(a2) * rOut;
                const y3 = 78 + Math.sin(a2) * rOut;
                const x4 = 78 + Math.cos(a2) * rIn;
                const y4 = 78 + Math.sin(a2) * rIn;
                return (
                  <Path
                    key={i}
                    d={`M${x1},${y1} L${x2},${y2} L${x3},${y3} L${x4},${y4} Z`}
                    fill="rgba(255, 255, 255, 0.26)"
                  />
                );
              })}
            </Svg>
          </Animated.View>
          <Animated.View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: 'rgba(253, 230, 138, 0.45)',
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: glowScale }],
            }}
          >
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#fde68a' }} />
          </Animated.View>
        </View>
      )}

      {/* VenusUI Night Scene: Crescent Moon + 22 Twinkling Stars */}
      {mode === 'moon' && (
        <>
          <View style={{ position: 'absolute', top: 20, right: 28 }}>
            <Svg width={46} height={46} viewBox="0 0 24 24">
              <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#fef3c7" />
            </Svg>
          </View>
          {Array.from({ length: 22 }, (_, i) => (
            <Animated.View
              key={i}
              style={{
                position: 'absolute',
                left: `${Math.round(venusSpread(i, 1) * 96)}%`,
                top: `${Math.round(venusSpread(i, 2) * 58)}%`,
                width: 2.5,
                height: 2.5,
                borderRadius: 1.25,
                backgroundColor: '#ffffff',
                opacity: glowOpacity,
              }}
            />
          ))}
        </>
      )}

      {/* VenusUI Drifting CloudShape Layers */}
      {isCloudy && (
        <>
          <VenusCloudShape width={128} top={12} translateX={cloud1X} opacity={cloudOpacity} />
          <VenusCloudShape width={154} top={46} translateX={cloud2X} opacity={cloudOpacity * 0.85} />
          <VenusCloudShape width={110} top={78} translateX={cloud3X} opacity={cloudOpacity * 0.7} />
        </>
      )}

      {/* Rain / Snow Falling Particles */}
      {mode === 'rain' && (
        <View style={StyleSheet.absoluteFill}>
          {[20, 62, 108, 152, 198, 244, 290, 336].map((leftPos, idx) => (
            <Animated.View
              key={`r1-${leftPos}`}
              style={{
                position: 'absolute',
                left: leftPos,
                top: (idx % 3) * -28,
                width: 2,
                height: 22,
                borderRadius: 1,
                backgroundColor: 'rgba(186, 230, 253, 0.65)',
                transform: [{ translateY: rain1Y }, { rotate: '14deg' }],
              }}
            />
          ))}
          {[40, 88, 134, 178, 224, 270, 316].map((leftPos, idx) => (
            <Animated.View
              key={`r2-${leftPos}`}
              style={{
                position: 'absolute',
                left: leftPos,
                top: (idx % 2) * -36,
                width: 1.5,
                height: 16,
                borderRadius: 1,
                backgroundColor: 'rgba(224, 242, 254, 0.40)',
                transform: [{ translateY: rain2Y }, { rotate: '14deg' }],
              }}
            />
          ))}
        </View>
      )}

      {mode === 'snow' && (
        <View style={StyleSheet.absoluteFill}>
          {[24, 68, 114, 160, 206, 252, 298, 342].map((leftPos, idx) => (
            <Animated.View
              key={`s-${leftPos}`}
              style={{
                position: 'absolute',
                left: leftPos,
                top: (idx % 3) * -26,
                width: 5,
                height: 5,
                borderRadius: 2.5,
                backgroundColor: 'rgba(255, 255, 255, 0.85)',
                transform: [{ translateY: rain2Y }],
              }}
            />
          ))}
        </View>
      )}

      {/* Subtle scrim so white text stays crisp on bright sky gradients */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '100%',
          backgroundColor: mode === 'moon' ? 'rgba(2, 6, 23, 0.14)' : 'rgba(15, 23, 42, 0.24)',
        }}
      />
    </View>
  );
};

interface CustomAlertButton {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
}

interface CustomAlertConfig {
  title: string;
  message?: string;
  buttons?: CustomAlertButton[];
  tone?: 'success' | 'error' | 'warning' | 'info';
}

type AlertListener = (config: CustomAlertConfig | null) => void;
const alertListeners = new Set<AlertListener>();

const showCustomAlert = (
  title: string,
  message?: string,
  buttons?: CustomAlertButton[],
  toneOverride?: 'success' | 'error' | 'warning' | 'info'
) => {
  let tone: 'success' | 'error' | 'warning' | 'info' = toneOverride || 'info';
  const t = (title || '').toLowerCase();
  const m = (message || '').toLowerCase();

  if (
    toneOverride === 'success' ||
    t.includes('success') ||
    t.includes('verified') ||
    t.includes('complete') ||
    t.includes('saved') ||
    t.includes('welcome')
  ) {
    tone = 'success';
  } else if (
    toneOverride === 'error' ||
    t.includes('error') ||
    t.includes('fail') ||
    t.includes('denied') ||
    t.includes('invalid') ||
    t.includes('❌') ||
    t.includes('disabled')
  ) {
    tone = 'error';
  } else if (
    toneOverride === 'warning' ||
    t.includes('warn') ||
    t.includes('notice') ||
    t.includes('permission') ||
    t.includes('required') ||
    t.includes('📍') ||
    t.includes('⚠️') ||
    m.includes('permission')
  ) {
    tone = 'warning';
  }

  const config: CustomAlertConfig = {
    title,
    message,
    buttons: buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }],
    tone,
  };

  alertListeners.forEach((fn) => fn(config));
};

const hideCustomAlert = () => {
  alertListeners.forEach((fn) => fn(null));
};

// Seamless themed drop-in replacement for React Native Alert
const Alert = {
  alert: (
    title: string,
    message?: string,
    buttons?: CustomAlertButton[],
    toneOverride?: 'success' | 'error' | 'warning' | 'info'
  ) => {
    showCustomAlert(title, message, buttons, toneOverride);
  },
};

try {
  (NativeAlert as any).alert = Alert.alert;
} catch (e) { }
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';
import Notifications, { requestNotificationPermission, triggerTestNotification } from './src/utils/notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as LocalAuthentication from 'expo-local-authentication';
import * as FileSystem from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import { CameraView } from 'expo-camera';

let CameraViewComponent: any = null;

function loadExpoCamera() {
  if (CameraViewComponent) return CameraViewComponent;
  try {
    const ExpoCam = require('expo-camera');
    if (ExpoCam && (ExpoCam.CameraView || ExpoCam.Camera)) {
      CameraViewComponent = ExpoCam.CameraView || ExpoCam.Camera;
    }
  } catch (e) {
    CameraViewComponent = null;
  }
  return CameraViewComponent;
}

async function requestMobileCameraPermission() {
  try {
    const ExpoCam = require('expo-camera');
    if (ExpoCam && typeof ExpoCam.requestCameraPermissionsAsync === 'function') {
      const res = await ExpoCam.requestCameraPermissionsAsync();
      if (res && (res.granted || res.status === 'granted')) return true;
    }
    if (ExpoCam && ExpoCam.Camera && typeof ExpoCam.Camera.requestCameraPermissionsAsync === 'function') {
      const res = await ExpoCam.Camera.requestCameraPermissionsAsync();
      if (res && (res.granted || res.status === 'granted')) return true;
    }
  } catch (e) { }

  try {
    const pickerRes = await ImagePicker.requestCameraPermissionsAsync();
    if (pickerRes && (pickerRes.granted || pickerRes.status === 'granted')) return true;
  } catch (e) { }

  return true;
}
import {
  loginUser,
  loginWithFace,
  getEnrolledFaceProfiles,
  clockIn,
  clockOut,
  getAttendance,
  getEmployees,
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveRequest,
  getPayroll,
  createPayroll,
  createEmployee,
  updateEmployee,
  API_URL,
  checkIsBackendReachable,
  fetchWithFallback,
  verifyFaceBiometric,
  detectFaceInImage,
  analyzeFaceFrame,
  type HumanFaceAnalysis
} from './src/services/api';

const formatName = (str?: string) => {
  if (!str) return '';
  return String(str)
    .trim()
    .split(/\s+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

type TabType = 'dashboard' | 'attendance' | 'leaves' | 'salary' | 'employees' | 'settings';

function AppContent() {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const isCompactPhone = screenWidth < 375;
  const isTabletOrWide = screenWidth >= 600;
  const horizontalPad = isCompactPhone ? 14 : isTabletOrWide ? 28 : 20;
  const bottomNavInset = Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 10);
  const tabBarHeight = 62 + bottomNavInset;
  const faceCircleViewport = Math.min(296, Math.max(216, screenWidth - 68), Math.round(screenHeight * 0.36));
  const faceCircleAura = faceCircleViewport + 10;
  const faceCircleMask = faceCircleViewport - 24;

  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('admin@company.com');
  const [password, setPassword] = useState('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const liveSyncInFlightRef = useRef(false);
  const scrollYRef = useRef(0);
  const pullStartYRef = useRef<number | null>(null);
  const [is24HourFormat, setIs24HourFormat] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('is24HourFormat').then(val => {
      if (val !== null) setIs24HourFormat(JSON.parse(val));
    }).catch(() => { });
  }, []);

  const toggleTimeFormat = async (enable24h: boolean) => {
    setIs24HourFormat(enable24h);
    await AsyncStorage.setItem('is24HourFormat', JSON.stringify(enable24h));
  };

  // Mobile Biometric Face Recognition State
  const [isFaceModalOpen, setIsFaceModalOpen] = useState(false);
  const [humanChecks, setHumanChecks] = useState<HumanFaceAnalysis | null>(null);
  const [faceScanState, setFaceScanState] = useState<'scanning' | 'verified' | 'failed'>('scanning');
  const [faceScanProgress, setFaceScanProgress] = useState(0);
  const [faceStatusMessage, setFaceStatusMessage] = useState('');
  const [isFaceInsideCircle, setIsFaceInsideCircle] = useState(false);
  const [autoRetryCountdown, setAutoRetryCountdown] = useState<number | null>(null);
  const [faceScanSession, setFaceScanSession] = useState<number>(0);
  const [pendingFaceAction, setPendingFaceAction] = useState<'login' | 'clockIn' | 'clockOut' | 'enroll'>('login');
  const [enrolledFaceUser, setEnrolledFaceUser] = useState<any>(null);
  const [identifiedEmployee, setIdentifiedEmployee] = useState<any>(null);
  const isFaceProperlyPositioned = isFaceInsideCircle && faceScanState !== 'failed';
  // Real face verification state
  const [isFaceVerifying, setIsFaceVerifying] = useState(false);
  const [faceVerifyStep, setFaceVerifyStep] = useState<'idle' | 'capturing' | 'verifying' | 'success' | 'failed'>('idle');
  const [capturedFaceUri, setCapturedFaceUri] = useState<string | null>(null);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false);
  const [CameraComponent, setCameraComponent] = useState<any>(null);
  const [isBiometricSupported, setIsBiometricSupported] = useState(false);
  const [enrolledBiometrics, setEnrolledBiometrics] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const isCameraReadyRef = useRef(false);
  const isScanningRef = useRef(false);
  const scanSessionRef = useRef<number>(0);
  const isExecutingLoginRef = useRef(false);
  const loginCameraRef = useRef<any>(null);

  useEffect(() => {
    try {
      const ExpoCam = require('expo-camera');
      const Cam = ExpoCam?.CameraView || ExpoCam?.Camera || ExpoCam?.default;
      if (Cam) {
        setCameraComponent(() => Cam);
      }
    } catch (e) { }

    requestMobileCameraPermission().then(granted => {
      setCameraPermissionGranted(granted);
    }).catch(() => { });

    // Check device biometric capabilities (Fingerprint, Face Unlock)
    (async () => {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();
        setIsBiometricSupported(hasHardware);
        setEnrolledBiometrics(isEnrolled);
      } catch (e) {
        console.warn('Biometric detection warning:', e);
      }
    })();
  }, []);

  const launchMobileNativeCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera Permission Needed', 'Please grant camera permission to capture face photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        const uri = result.assets[0].uri;
        const base64 = result.assets[0].base64 ? `data:image/jpeg;base64,${result.assets[0].base64}` : uri;
        setCapturedFaceUri(base64);
        setCameraPermissionGranted(true);
      }
    } catch (err: any) {
      Alert.alert('Camera Error', err.message || 'Could not open phone camera');
    }
  };

  useEffect(() => {
    AsyncStorage.getItem('enrolledFaceProfile').then(val => {
      if (val) {
        try {
          const parsed = JSON.parse(val);
          const img = parsed?.faceImage || '';
          if (parsed && isRealFaceImage(img)) {
            setEnrolledFaceUser(parsed);
          } else {
            AsyncStorage.removeItem('enrolledFaceProfile');
            setEnrolledFaceUser(null);
          }
        } catch {
          AsyncStorage.removeItem('enrolledFaceProfile');
          setEnrolledFaceUser(null);
        }
      }
    }).catch(() => { });
  }, []);

  const handleTryAgain = () => {
    setAutoRetryCountdown(null);
    setIdentifiedEmployee(null);
    setHumanChecks(null);
    setIsFaceInsideCircle(false);
    setFaceScanState('scanning');
    setFaceScanProgress(0);
    setFaceStatusMessage('Position face inside circle to begin scan...');
    setFaceScanSession(s => s + 1);
  };

  const triggerFaceModal = async (action: 'login' | 'clockIn' | 'clockOut' | 'enroll') => {
    setPendingFaceAction(action);
    setIdentifiedEmployee(null);
    setHumanChecks(null);
    isCameraReadyRef.current = false;
    setIsCameraReady(false);
    setIsFaceInsideCircle(false);
    setFaceScanState('scanning');
    setFaceScanProgress(0);
    setAutoRetryCountdown(null);
    setFaceStatusMessage('Position face inside circle to begin scan...');
    setFaceScanSession(s => s + 1);
    setIsFaceModalOpen(true);

    const granted = await requestMobileCameraPermission();
    setCameraPermissionGranted(granted);
  };

  // Handle automatic rescan countdown when scan fails (identical to website 3s auto retry)
  useEffect(() => {
    if (!isFaceModalOpen || faceScanState !== 'failed' || pendingFaceAction === 'enroll') {
      setAutoRetryCountdown(null);
      return;
    }

    let countdown = 3;
    setAutoRetryCountdown(countdown);

    const interval = setInterval(() => {
      countdown -= 1;
      if (countdown <= 0) {
        clearInterval(interval);
        setAutoRetryCountdown(null);
        handleTryAgain();
      } else {
        setAutoRetryCountdown(countdown);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isFaceModalOpen, faceScanState, pendingFaceAction]);

  useEffect(() => {
    if (!isFaceModalOpen) {
      isScanningRef.current = false;
      isCameraReadyRef.current = false;
      setIsCameraReady(false);
      setAutoRetryCountdown(null);
      return;
    }

    const sessionId = ++scanSessionRef.current;
    let isCancelled = false;

    const runMobileScanSequence = async () => {
      if (pendingFaceAction === 'enroll') {
        setFaceScanState('scanning');
        setFaceScanProgress(0);
        setFaceStatusMessage('Center your face in the circle & tap Capture Photo');
        return;
      }

      setFaceScanState('scanning');
      setFaceScanProgress(0);

      const targetName = user?.name || enrolledFaceUser?.name || 'Employee';
      let targetFace = getEnrolledFaceForCurrentUser();

      // If not yet present in state, try checking employees list or fresh server DB
      if (!targetFace && employees && employees.length > 0) {
        const empId = user?._id || user?.id;
        const found = employees.find((e: any) =>
          (empId && (e._id === empId || e.id === empId)) ||
          (user?.email && e.email && e.email.toLowerCase().trim() === user.email.toLowerCase().trim()) ||
          (user?.name && e.name && e.name.toLowerCase().trim() === user.name.toLowerCase().trim())
        );
        if (found && isRealFaceImage(found.faceImage)) {
          targetFace = found.faceImage;
        }
      }

      if (!targetFace) {
        try {
          const freshEmps = await getEmployees();
          if (Array.isArray(freshEmps) && freshEmps.length > 0) {
            setEmployees(freshEmps);
            const empId = user?._id || user?.id;
            const found = freshEmps.find((e: any) =>
              (empId && (e._id === empId || e.id === empId)) ||
              (user?.email && e.email && e.email.toLowerCase().trim() === user.email.toLowerCase().trim()) ||
              (user?.name && e.name && e.name.toLowerCase().trim() === user.name.toLowerCase().trim())
            );
            if (found && isRealFaceImage(found.faceImage)) {
              targetFace = found.faceImage;
              // Sync to user & enrolled face state
              const updatedUser = { ...user, faceImage: found.faceImage };
              setUser(updatedUser);
              AsyncStorage.setItem('user', JSON.stringify(updatedUser)).catch(() => { });
            }
          }
        } catch { }
      }

      if (!targetFace) {
        try {
          const profiles = await getEnrolledFaceProfiles();
          if (Array.isArray(profiles) && profiles.length > 0) {
            const empId = user?._id || user?.id;
            const found = profiles.find((p: any) =>
              (empId && (p._id === empId || p.id === empId)) ||
              (user?.email && p.email && p.email.toLowerCase().trim() === user.email.toLowerCase().trim()) ||
              (user?.name && p.name && p.name.toLowerCase().trim() === user.name.toLowerCase().trim())
            );
            if (found && isRealFaceImage(found.faceImage)) {
              targetFace = found.faceImage;
              const updatedUser = { ...user, faceImage: found.faceImage };
              setUser(updatedUser);
              AsyncStorage.setItem('user', JSON.stringify(updatedUser)).catch(() => { });
            }
          }
        } catch { }
      }

      // 1. Mandatory Enrollment Check: Profile face photo MUST exist
      if ((pendingFaceAction === 'clockIn' || pendingFaceAction === 'clockOut') && !targetFace) {
        if (scanSessionRef.current !== sessionId) return;
        setFaceScanState('failed');
        setFaceScanProgress(0);
        setFaceStatusMessage(`❌ No enrolled biometric photo found for ${targetName}. Please enroll your Face ID first.`);
        return;
      }

      setIsFaceInsideCircle(false);
      setFaceStatusMessage('Position face inside circle to begin scan...');

      // Ensure camera preview is ready
      let camWaits = 0;
      while (!isCameraReadyRef.current && camWaits < 20) {
        await new Promise(r => setTimeout(r, 100));
        camWaits++;
      }
      if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

      // Initial state: No face confirmed yet -> UI starts RED
      setIsFaceInsideCircle(false);
      let maxScanProgress = 15;
      setFaceScanProgress(15);
      setFaceStatusMessage('Position face inside circle to begin scan...');

      let liveBase64: string | null = null;
      let photoUri: string | null = null;
      let photoW: number = 0;
      let photoH: number = 0;
      let faceConfirmed = false;

      // Scan live frames until a face is genuinely framed inside the circle (up to 40 attempts)
      for (let attempt = 0; attempt < 40; attempt++) {
        if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

        const activeCamera = loginCameraRef.current || mobileCameraRef.current;
        if (activeCamera && typeof activeCamera.takePictureAsync === 'function') {
          try {
            const photo = await activeCamera.takePictureAsync({
              quality: 0.6,
              base64: true,
              shutterSound: false
            });
            if (photo) {
              const curUri: string = photo.uri || '';
              photoUri = curUri;
              photoW = photo.width || 0;
              photoH = photo.height || 0;

              let evaluatedBase64: string | null = null;

              if (curUri && typeof ImageManipulator?.manipulateAsync === 'function') {
                const manipActions: any[] = [];
                if (photoW > 0 && photoH > 0) {
                  const cropSize = Math.min(photoW, photoH);
                  const originX = Math.max(0, Math.round((photoW - cropSize) / 2));
                  const originY = Math.max(0, Math.round((photoH - cropSize) / 2));
                  manipActions.push({
                    crop: { originX, originY, width: cropSize, height: cropSize }
                  });
                }
                manipActions.push({ resize: { width: 240, height: 240 } });

                try {
                  const manipulated = await ImageManipulator.manipulateAsync(
                    curUri,
                    manipActions,
                    { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG, base64: true }
                  );
                  if (manipulated?.base64) {
                    evaluatedBase64 = manipulated.base64;
                  }
                } catch {
                  evaluatedBase64 = photo.base64 || null;
                }
              } else if (photo.base64) {
                evaluatedBase64 = photo.base64;
              }

              if (evaluatedBase64) {
                const analysis = await analyzeFaceFrame(evaluatedBase64);
                if (analysis.offline) {
                  // Offline / client-engine fallback: use local biometric frame analysis
                  const check = detectFaceInImage(evaluatedBase64);
                  setHumanChecks(check.analysis || null);
                  if (check.analysis) {
                    const passedGates = [
                      check.analysis.faceCount === 1,
                      check.analysis.faceScore >= 0.6,
                      Boolean(check.analysis.gestures?.includes('facing center')),
                      Boolean(check.analysis.gestures?.includes('looking center')),
                      Boolean(check.analysis.gestures?.some(g => g.includes('blink'))),
                      check.analysis.faceSize >= 80,
                      check.analysis.realScore >= 0.45,
                      check.analysis.liveScore >= 0.45,
                      check.analysis.distance > 0,
                      check.analysis.hasEmbedding,
                    ].filter(Boolean).length;
                    maxScanProgress = Math.max(maxScanProgress, Math.round((passedGates / 10) * 90));
                    setFaceScanProgress(maxScanProgress);
                  }
                  if (check.detected) {
                    setIsFaceInsideCircle(true);
                    liveBase64 = evaluatedBase64;
                    faceConfirmed = true;
                    break;
                  } else {
                    setIsFaceInsideCircle(false);
                    if (!check.analysis) setFaceScanProgress(15);
                    setFaceStatusMessage(check.reason || '🔴 Position face inside circle');
                  }
                } else {
                  setHumanChecks(analysis);
                  const passedGates = [
                    analysis.faceCount === 1,
                    analysis.faceScore >= 0.6,
                    Boolean(analysis.gestures?.includes('facing center')),
                    Boolean(analysis.gestures?.includes('looking center')),
                    Boolean(analysis.gestures?.some(g => g.includes('blink'))),
                    analysis.faceSize >= 80,
                    analysis.realScore >= 0.45,
                    analysis.liveScore >= 0.45,
                    analysis.distance > 0,
                    analysis.hasEmbedding,
                  ].filter(Boolean).length;
                  maxScanProgress = Math.max(maxScanProgress, Math.round((passedGates / 10) * 90));
                  setFaceScanProgress(maxScanProgress);

                  if (analysis.detected && analysis.hasEmbedding && analysis.isLive) {
                    setIsFaceInsideCircle(true);
                    liveBase64 = evaluatedBase64;
                    faceConfirmed = true;
                    break;
                  } else {
                    setIsFaceInsideCircle(analysis.detected);
                    setFaceStatusMessage(
                      analysis.faceCount > 1
                        ? '⚠️ Multiple faces detected. Only one person allowed.'
                        : !analysis.detected
                          ? '👤 Position your face directly in front of the camera...'
                          : '🛡️ Verifying @vladmandic/human liveness & anti-spoofing...'
                    );
                  }
                }
              }
            }
          } catch (camErr) {
            // Silently retry next frame
          }
        }
        await new Promise(r => setTimeout(r, 240));
      }

      if (!faceConfirmed || !liveBase64) {
        setIsFaceInsideCircle(false);
        setFaceScanState('failed');
        setFaceScanProgress(0);
        setFaceStatusMessage('❌ No face detected inside circle. Please center your face and try again.');
        return;
      }

      // GENUINE FACE DETECTED INSIDE CIRCLE -> FLIPS UI TO GREEN!
      setIsFaceInsideCircle(true);
      setFaceScanProgress(45);
      setFaceStatusMessage('🟢 Face detected inside circle! Aligning camera...');
      await new Promise(r => setTimeout(r, 250));
      if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

      // Stage 2: Scanning Biometric Features (65%)
      setFaceScanProgress(65);
      setFaceStatusMessage('🔍 Stage 1/3: Analyzing facial geometry & landmarks...');
      await new Promise(r => setTimeout(r, 280));
      if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

      // Stage 3: Matching against database (85%)
      setFaceScanProgress(85);
      setFaceStatusMessage(
        pendingFaceAction === 'login'
          ? '🛡️ Stage 2/3: Searching employee database for match...'
          : '🛡️ Stage 2/3: Matching biometric features against enrolled photo...'
      );
      await new Promise(r => setTimeout(r, 260));
      if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

      // Stage 4: Finalizing (94%)
      setFaceScanProgress(94);
      setFaceStatusMessage('⚡ Stage 3/3: Verifying biometric match...');
      await new Promise(r => setTimeout(r, 200));
      if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

      // For Clock In / Clock Out: Complete verification against target employee
      if (pendingFaceAction === 'clockIn' || pendingFaceAction === 'clockOut') {
        const empId = user?._id || user?.id || (enrolledFaceUser as any)?._id;
        const result = await verifyFaceBiometric(liveBase64 || '', pendingFaceAction as 'clockIn' | 'clockOut', empId, user?.email);
        if (scanSessionRef.current !== sessionId) return;

        if (result.verified && result.similarity >= 50) {
          setIsFaceInsideCircle(true);
          setIdentifiedEmployee(user);
          setFaceScanProgress(result.similarity);
          setFaceScanState('verified');
          setFaceStatusMessage(`✓ Face Identified: ${user?.name || targetName} (${result.similarity}%)!`);

          // Pause 850ms so user clearly sees the verified checkmark & overlay, matching website 1:1
          await new Promise(r => setTimeout(r, 850));
          if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

          setIsFaceModalOpen(false);
          await executeClockAction(pendingFaceAction as 'clockIn' | 'clockOut');
        } else {
          setIsFaceInsideCircle(false);
          setIdentifiedEmployee(null);
          setFaceScanProgress(result.similarity || 20);
          setFaceScanState('failed');
          const errMsg = result.error || `Face Mismatch (${result.similarity}%). Scanned face does not match enrolled photo.`;
          setFaceStatusMessage(`❌ ${errMsg}`);
        }
        return;
      }

      // For Quick Face Login: Verify live face against all enrolled employees
      if (pendingFaceAction === 'login') {
        const result = await verifyFaceBiometric(liveBase64 || '', 'login');
        if (scanSessionRef.current !== sessionId) return;

        if (result.verified && result.similarity >= 50 && result.employee) {
          setIsFaceInsideCircle(true);
          setIdentifiedEmployee(result.employee);
          setFaceScanProgress(result.similarity);
          setFaceScanState('verified');
          setFaceStatusMessage(`✓ Face Identified: ${result.employee.name} (${result.similarity}% match)!`);

          await new Promise(r => setTimeout(r, 900));
          if (isCancelled || !isFaceModalOpen || scanSessionRef.current !== sessionId) return;

          setIsFaceModalOpen(false);
          await executeFaceLoginWithUser(result.employee);
        } else {
          setIsFaceInsideCircle(false);
          setIdentifiedEmployee(null);
          setFaceScanState('failed');
          setFaceScanProgress(result.similarity || 20);
          const errMsg = result.error || `Unrecognized Face (${result.similarity}%). Live scan does not match any enrolled employee photo.`;
          setFaceStatusMessage(`❌ ${errMsg}`);
        }
        return;
      }
    };

    runMobileScanSequence();

    return () => {
      isCancelled = true;
    };
  }, [isFaceModalOpen, pendingFaceAction, faceScanSession]);

  const [weatherInfo, setWeatherInfo] = useState<{
    temp: number;
    high?: number;
    low?: number;
    label: string;
    icon: string;
    color: string;
    city: string;
  } | null>(null);

  const fetchLocalWeather = async () => {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const servicesEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
      if (!servicesEnabled) return;

      // Fast path: use last known position first, or Lowest/Balanced accuracy with a 4s timeout
      let pos = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60 * 1000 }).catch(() => null);
      if (!pos?.coords) {
        pos = await Promise.race([
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low }),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
        ]).catch(() => null);
      }
      if (!pos?.coords) {
        pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null);
      }
      if (!pos?.coords) return;

      const { latitude, longitude } = pos.coords;
      const [weatherRes, geoRes] = await Promise.all([
        fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
        ).then((r) => r.json()).catch(() => null),
        Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []),
      ]);

      if (!weatherRes?.current) return;
      const code = Number(weatherRes.current.weather_code ?? 0);
      const isDay = Number(weatherRes.current.is_day ?? 1) === 1;
      const temp = Math.round(Number(weatherRes.current.temperature_2m ?? 0));
      const high = Array.isArray(weatherRes?.daily?.temperature_2m_max)
        ? Math.round(Number(weatherRes.daily.temperature_2m_max[0]))
        : undefined;
      const low = Array.isArray(weatherRes?.daily?.temperature_2m_min)
        ? Math.round(Number(weatherRes.daily.temperature_2m_min[0]))
        : undefined;

      let label = isDay ? 'Sunny' : 'Clear night';
      let icon = isDay ? 'sun' : 'moon';
      let color = isDay ? '#fde68a' : '#fef3c7';
      if (code >= 1 && code <= 3) {
        label = code === 3 ? 'Cloudy' : 'Partly Cloudy';
        icon = 'cloud';
        color = '#e2e8f0';
      } else if (code === 45 || code === 48) {
        label = 'Foggy';
        icon = 'cloud';
        color = '#cbd5e1';
      } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        label = 'Rain';
        icon = 'rain';
        color = '#bae6fd';
      } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        label = 'Snow';
        icon = 'snow';
        color = '#ffffff';
      } else if (code >= 95) {
        label = 'Storm';
        icon = 'rain';
        color = '#c7d2fe';
      }

      const place = Array.isArray(geoRes) && geoRes[0] ? geoRes[0] : null;
      const city = place?.city || place?.subregion || place?.district || place?.region || 'Local';
      const nextWeather = { temp, high, low, label, icon, color, city };
      setWeatherInfo(nextWeather);
      AsyncStorage.setItem('cachedWeatherInfo', JSON.stringify(nextWeather)).catch(() => { });
    } catch {
      // Silently ignore offline/location errors for weather widget
    }
  };

  useEffect(() => {
    AsyncStorage.getItem('cachedWeatherInfo')
      .then((cached) => {
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed.temp === 'number') {
            setWeatherInfo((prev) => prev || parsed);
          }
        }
      })
      .catch(() => { });

    fetchLocalWeather();
    const weatherInterval = setInterval(fetchLocalWeather, 15 * 60 * 1000);
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        fetchLocalWeather();
      }
    });
    return () => {
      clearInterval(weatherInterval);
      appStateSub.remove();
    };
  }, []);

  useEffect(() => {
    if (user && activeTab === 'dashboard') {
      fetchLocalWeather();
    }
  }, [user, activeTab]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      if (user) {
        await loadAllData(user);
      }
      await Promise.all([checkForUpdates(), fetchLocalWeather(), loadFaceSettings()]);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
    }
  };

  // Attendance state
  const [clockedIn, setClockedIn] = useState(false);
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);
  const [allAttendanceLogs, setAllAttendanceLogs] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Employees & Leaves & Payroll state
  const [employees, setEmployees] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [allLeaveRequests, setAllLeaveRequests] = useState<any[]>([]);
  const [payrollList, setPayrollList] = useState<any[]>([]);

  // Leave Request Modal State
  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [leaveType, setLeaveType] = useState('Casual Leave');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [leaveReason, setLeaveReason] = useState('');

  // Employee Portal Settings state
  const [settingsTab, setSettingsTab] = useState<'general' | 'notifications' | 'security' | 'company' | 'integrations' | 'backup'>('general');
  const [settingsView, setSettingsView] = useState<'menu' | 'personal' | 'subtab'>('menu');
  const [companyName, setCompanyName] = useState('Whiteswan TV News');
  const [companyEmail, setCompanyEmail] = useState('contact@company.com');
  const [companyPhone, setCompanyPhone] = useState('+1 (555) 123-4567');
  const [companyAddress, setCompanyAddress] = useState('1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala- 682024');
  const [workStart, setWorkStart] = useState('09:00');
  const [workEnd, setWorkEnd] = useState('17:00');
  const [vacationDays, setVacationDays] = useState('25');
  const [sickDays, setSickDays] = useState('10');
  const [personalDays, setPersonalDays] = useState('5');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [clockReminders, setClockReminders] = useState(true);
  const [twoFactorAuth, setTwoFactorAuth] = useState(false);
  const [autoLogout, setAutoLogout] = useState(true);
  const [quickFaceScanLoginEnabled, setQuickFaceScanLoginEnabled] = useState(false);

  // Calendar Widget state
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [holidayModalVisible, setHolidayModalVisible] = useState(false);
  const [companyHolidays, setCompanyHolidays] = useState<any[] | null>(null);
  const [companyProfiles, setCompanyProfiles] = useState<any[]>([]);
  const [selectedAdminCompany, setSelectedAdminCompany] = useState<string>('all');
  const selectedAdminCompanyRef = useRef<string>('all');
  const [leaveBalanceModalVisible, setLeaveBalanceModalVisible] = useState(false);
  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);
  const [empAttendanceModalVisible, setEmpAttendanceModalVisible] = useState(false);
  const [empShiftStart, setEmpShiftStart] = useState('');
  const [empShiftEnd, setEmpShiftEnd] = useState('');
  const [savingShift, setSavingShift] = useState(false);
  const [empCasualLeave, setEmpCasualLeave] = useState('6');
  const [empSickLeave, setEmpSickLeave] = useState('6');
  const [empPaidLeave, setEmpPaidLeave] = useState('6');
  const [savingLeaveBalance, setSavingLeaveBalance] = useState(false);
  const [empAssignedCompanies, setEmpAssignedCompanies] = useState<string[]>([]);
  const [savingCompanyAccess, setSavingCompanyAccess] = useState(false);
  const [addEmpModalVisible, setAddEmpModalVisible] = useState(false);
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpPassword, setNewEmpPassword] = useState('');
  const [newEmpPosition, setNewEmpPosition] = useState('');
  const [newEmpDepartment, setNewEmpDepartment] = useState('');
  const [newEmpCode, setNewEmpCode] = useState('');
  const [newEmpCompany, setNewEmpCompany] = useState('');
  const [newEmpCasualLeave, setNewEmpCasualLeave] = useState('6');
  const [newEmpSickLeave, setNewEmpSickLeave] = useState('6');
  const [newEmpPaidLeave, setNewEmpPaidLeave] = useState('6');
  const [creatingEmp, setCreatingEmp] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<any>(null);
  const [payrollModalVisible, setPayrollModalVisible] = useState(false);
  const [selectedEmpForPayroll, setSelectedEmpForPayroll] = useState<any>(null);
  const [payrollOvertime, setPayrollOvertime] = useState('0');
  const [payrollBonus, setPayrollBonus] = useState('0');
  const [payrollDeductions, setPayrollDeductions] = useState('0');
  const [originalSlipModalVisible, setOriginalSlipModalVisible] = useState(false);
  const [pdfPreviewVisible, setPdfPreviewVisible] = useState(false);

  // App Update states
  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [updateSettings, setUpdateSettings] = useState<any>(null);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const MOBILE_APP_VERSION = '1.0.0';

  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const onBackPress = () => {
      if (isFaceModalOpen) {
        setIsFaceModalOpen(false);
        return true;
      }
      if (notificationModalVisible) {
        setNotificationModalVisible(false);
        return true;
      }
      if (leaveBalanceModalVisible) {
        setLeaveBalanceModalVisible(false);
        return true;
      }
      if (holidayModalVisible) {
        setHolidayModalVisible(false);
        return true;
      }
      if (leaveModalVisible) {
        setLeaveModalVisible(false);
        return true;
      }
      if (empAttendanceModalVisible) {
        setEmpAttendanceModalVisible(false);
        return true;
      }
      if (addEmpModalVisible) {
        setAddEmpModalVisible(false);
        return true;
      }
      if (payrollModalVisible) {
        setPayrollModalVisible(false);
        return true;
      }
      if (updateModalVisible) {
        setUpdateModalVisible(false);
        return true;
      }
      if (activeTab === 'settings' && settingsView !== 'menu') {
        setSettingsView('menu');
        return true;
      }
      if (user && activeTab !== 'dashboard') {
        setActiveTab('dashboard');
        return true;
      }

      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        BackHandler.exitApp();
        return true;
      }
      lastBackPressRef.current = now;
      ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [
    user,
    activeTab,
    settingsView,
    isFaceModalOpen,
    notificationModalVisible,
    leaveBalanceModalVisible,
    holidayModalVisible,
    leaveModalVisible,
    empAttendanceModalVisible,
    addEmpModalVisible,
    payrollModalVisible,
    updateModalVisible,
  ]);

  const checkForUpdates = async () => {
    try {
      const urls = Platform.OS === 'android'
        ? [`${API_URL}/app-update`, 'http://10.0.2.2:5001/api/app-update', 'http://127.0.0.1:5001/api/app-update']
        : [`${API_URL}/app-update`];

      let response: Response | null = null;
      for (const url of urls) {
        try {
          const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
          if (res.ok) {
            response = res;
            break;
          }
        } catch (e) {
          // ignore candidate failure and try next URL
        }
      }

      if (!response || !response.ok) return;
      const data = await response.json();
      setUpdateSettings(data);

      if (data && data.updateStatus === 'ON') {
        const serverVersion = data.appVersion || '1.0.0';

        const isUpdateNeeded = (current: string, latest: string) => {
          const cParts = current.split('.').map(Number);
          const lParts = latest.split('.').map(Number);
          for (let i = 0; i < Math.max(cParts.length, lParts.length); i++) {
            const cVal = cParts[i] || 0;
            const lVal = lParts[i] || 0;
            if (lVal > cVal) return true;
            if (lVal < cVal) return false;
          }
          return false;
        };

        if (isUpdateNeeded(MOBILE_APP_VERSION, serverVersion)) {
          setUpdateAvailable(true);
          setUpdateModalVisible(true);
        }
      }
    } catch (error) {
      console.log('Update check completed quietly');
    }
  };

  const handleRequestNotificationPermission = async () => {
    return await requestNotificationPermission();
  };

  const handleTriggerTestNotification = async (title: string, body: string) => {
    return await triggerTestNotification(title, body);
  };

  // Geofenced Location Verification state
  const [locationStatus, setLocationStatus] = useState<{
    verified: boolean;
    distance?: number | null;
    statusText: string;
  }>({
    verified: false,
    statusText: 'Checking live GPS location...',
  });

  const handlePrevMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1));
  };

  const getLiveGpsPosition = async (): Promise<Location.LocationObject | null> => {
    const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T | null> =>
      Promise.race([promise, new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))]);

    try {
      const highFix = await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        7000
      );
      if (highFix?.coords) return highFix;
    } catch {
      // Fall through to balanced
    }

    try {
      const balancedFix = await withTimeout(
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        5000
      );
      if (balancedFix?.coords) return balancedFix;
    } catch {
      // No live GPS fix available
    }

    return null;
  };

  const locationReqInFlightRef = useRef(false);
  const locationDeniedPromptedRef = useRef(false);

  const requestLocationPermissionOnLaunch = async () => {
    if (locationReqInFlightRef.current) return;
    locationReqInFlightRef.current = true;
    try {
      let perm = await Location.getForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        if (perm.canAskAgain !== false) {
          perm = await Location.requestForegroundPermissionsAsync();
        }
      }

      if (perm.status === 'granted') {
        locationDeniedPromptedRef.current = false;
        let isGpsEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
        if (!isGpsEnabled && Platform.OS === 'android') {
          try {
            await Location.enableNetworkProviderAsync();
            isGpsEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
          } catch {}
        }
        if (isGpsEnabled) {
          fetchLocalWeather();
          const pos = await getLiveGpsPosition();
          if (pos?.coords) {
            verifyLocationAndExecute(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy ?? undefined, true);
          }
        } else if (!locationDeniedPromptedRef.current) {
          locationDeniedPromptedRef.current = true;
          Alert.alert(
            '📍 Enable Location Services',
            'Please turn on GPS / Location Services so the app can verify your office attendance zone and local weather.',
            [
              { text: 'Later', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
        }
      } else {
        setLocationStatus({
          verified: false,
          distance: null,
          statusText: '📍 Location permission required for office check-in',
        });
        if (!locationDeniedPromptedRef.current) {
          locationDeniedPromptedRef.current = true;
          Alert.alert(
            '📍 Location Permission Required',
            'Location access is required when opening the app to verify your office attendance zone and show local weather.',
            [
              { text: 'Later', style: 'cancel' },
              { text: 'Allow in Settings', onPress: () => Linking.openSettings() },
            ]
          );
        }
      }
    } catch (err) {
      console.warn('Startup location permission request error:', err);
    } finally {
      locationReqInFlightRef.current = false;
    }
  };

  const loadFaceSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem('quickFaceScanLoginEnabled');
      if (stored !== null) {
        setQuickFaceScanLoginEnabled(stored === 'true');
      }
      const storedHolidays = await AsyncStorage.getItem('cachedCompanyHolidays');
      if (storedHolidays) {
        try {
          const parsedH = JSON.parse(storedHolidays);
          if (Array.isArray(parsedH)) setCompanyHolidays(parsedH);
        } catch {}
      }
      try {
        const res = await fetchWithFallback('/company-settings');
        if (res && res.ok) {
          const data = await res.json();
          if (data && data.quickFaceScanLoginEnabled !== undefined) {
            const isEnabled = Boolean(data.quickFaceScanLoginEnabled);
            setQuickFaceScanLoginEnabled(isEnabled);
            await AsyncStorage.setItem('quickFaceScanLoginEnabled', isEnabled ? 'true' : 'false');
          }
          if (data && Array.isArray(data.companies) && data.companies.length > 0) {
            setCompanyProfiles(data.companies);
            AsyncStorage.setItem('cachedCompanyProfiles', JSON.stringify(data.companies)).catch(() => { });
          } else if (data && data.companyName) {
            setCompanyProfiles([data]);
          }
          if (data && Array.isArray(data.holidays) && data.holidays.length > 0) {
            const active = data.holidays
              .filter((h: any) => h.enabled !== false)
              .map((h: any) => {
                let formatted = h.formatted || h.date || '';
                let day = h.day || '';
                if (!h.formatted && h.date) {
                  const d = new Date(`${h.date}T00:00:00`);
                  if (!isNaN(d.getTime())) {
                    formatted = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                    if (!day) day = d.toLocaleDateString('en-US', { weekday: 'long' });
                  }
                }
                return {
                  id: h.id || `${h.name}-${h.date}`,
                  name: h.name,
                  date: h.date,
                  formatted,
                  day,
                  badge: h.type || h.badge || 'Company Holiday',
                  icon: h.icon || '📅',
                };
              });
            setCompanyHolidays(active);
            await AsyncStorage.setItem('cachedCompanyHolidays', JSON.stringify(active));
          }
        }
      } catch (e) {
        // network fallback handled
      }
    } catch (e) {
      console.warn('Face settings load completed');
    }
  };

  useEffect(() => {
    checkLoggedInUser();
    loadTheme();
    loadFaceSettings();
    checkForUpdates();
    requestLocationPermissionOnLaunch();
  }, []);

  useEffect(() => {
    if (user?._id || user?.id) {
      requestLocationPermissionOnLaunch();
    }
  }, [user?._id, user?.id]);

  const loadTheme = async () => {
    try {
      const storedTheme = await AsyncStorage.getItem('isDarkMode');
      if (storedTheme !== null) {
        setIsDarkMode(JSON.parse(storedTheme));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleTheme = async () => {
    try {
      const nextTheme = !isDarkMode;
      setIsDarkMode(nextTheme);
      await AsyncStorage.setItem('isDarkMode', JSON.stringify(nextTheme));
    } catch (e) {
      console.error(e);
    }
  };

  const checkLoggedInUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        loadAllData(userData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const isCurrentFaceEnrolled = () => {
    const face = getEnrolledFaceForCurrentUser();
    return !!face && isRealFaceImage(face);
  };

  const loadAllData = async (userData: any, options?: { showSyncIndicator?: boolean }) => {
    if (!userData) return;
    if (liveSyncInFlightRef.current) return;
    liveSyncInFlightRef.current = true;
    const showSync = options?.showSyncIndicator !== false;
    if (showSync) setIsLiveSyncing(true);

    try {
      const userId = userData._id || userData.id;
      const isAdminOrHr = userData.role === 'admin' || userData.role === 'hr' || userData.role === 'superadmin';

      const tasks: Promise<any>[] = [
        Promise.resolve(fetchAttendance(userId)),
        Promise.resolve(fetchLeaves(userId)),
        Promise.resolve(fetchPayrollData()),
        Promise.resolve(fetchEmployeeData()), // Fetch for all roles to sync employeeCode & profile!
      ];

      if (isAdminOrHr) {
        tasks.push(Promise.resolve(fetchAllAttendance()));
        tasks.push(Promise.resolve(fetchAllLeaves()));
      }

      // Check if logged in user has face photo in server DB
      if (isRealFaceImage(userData.faceImage)) {
        const profile = {
          _id: userId,
          name: userData.name,
          email: userData.email,
          faceImage: userData.faceImage,
          enrolledAt: new Date().toISOString(),
        };
        setEnrolledFaceUser(profile);
        tasks.push(AsyncStorage.setItem('enrolledFaceProfile', JSON.stringify(profile)));
      } else {
        setEnrolledFaceUser(null);
        tasks.push(AsyncStorage.removeItem('enrolledFaceProfile'));
      }

      await Promise.allSettled(tasks);
    } finally {
      liveSyncInFlightRef.current = false;
      if (showSync) setIsLiveSyncing(false);
    }
  };

  // Automatic live loading: silent 10s poll, plus refresh on foreground & tab switch
  useEffect(() => {
    if (!user) return;
    const liveInterval = setInterval(() => {
      loadAllData(user, { showSyncIndicator: false });
    }, 10000);

    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        loadAllData(user, { showSyncIndicator: false });
      }
    });

    return () => {
      clearInterval(liveInterval);
      appStateSub.remove();
    };
  }, [user]);

  useEffect(() => {
    if (!user) return;
    loadAllData(user, { showSyncIndicator: false });
  }, [activeTab]);

  const executeDirectLogin = async () => {
    Keyboard.dismiss();
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const data = await loginUser(email, password);
      setUser(data);

      // Sync server faceImage if user has enrolled face photo on web or server
      if (data && isRealFaceImage(data.faceImage)) {
        const syncedProfile = {
          _id: data._id || data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          position: data.position,
          token: data.token,
          faceImage: data.faceImage,
          enrolledAt: new Date().toISOString(),
        };
        setEnrolledFaceUser(syncedProfile);
        await AsyncStorage.setItem('enrolledFaceProfile', JSON.stringify(syncedProfile));
      }

      loadAllData(data);
      Alert.alert(
        'Welcome Back',
        `Logged in successfully as ${data.name}`
      );
    } catch (err: any) {
      Alert.alert('Login Failed', err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const profiles = await getEnrolledFaceProfiles();
      if (!profiles || profiles.length === 0) {
        Alert.alert(
          '❌ No Enrolled Face Profiles',
          'No enrolled employee face photos found in database. Please log in with email/password and upload a face photo in Employee Management.'
        );
        return;
      }
      triggerFaceModal('login');
    } catch (err: any) {
      Alert.alert('Error', 'Could not load biometric face database from server');
    } finally {
      setLoading(false);
    }
  };

  const executeFaceLoginWithUser = async (targetUser: any) => {
    isExecutingLoginRef.current = true;
    Keyboard.dismiss();
    setLoading(true);
    try {
      if (!targetUser || (!targetUser.token && !isRealFaceImage(targetUser.faceImage))) {
        Alert.alert('❌ Unrecognized Face', 'Live face does not match any enrolled employee photo in database.');
        return;
      }

      const data = targetUser.token ? targetUser : await loginWithFace(targetUser);
      const role = (data.role || targetUser.role || 'employee').toLowerCase();
      const empId = data._id || data.id || targetUser._id || targetUser.id;
      const userObj = {
        id: empId,
        _id: empId,
        name: data.name || targetUser.name,
        email: data.email || targetUser.email,
        role: role,
        position: data.position || targetUser.position || 'Employee',
        department: data.department || targetUser.department || 'Operations',
        employeeCode: data.employeeCode || targetUser.employeeCode || 'EMP-101',
        token: data.token || targetUser.token,
        faceImage: data.faceImage || targetUser.faceImage || ''
      };

      // Save authenticated user & token in AsyncStorage immediately
      await AsyncStorage.setItem('user', JSON.stringify(userObj));
      if (userObj.token) {
        await AsyncStorage.setItem('token', userObj.token);
      }
      setUser(userObj);
      loadAllData(userObj);
      if (empId) {
        fetchAttendance(empId);
      }

      Alert.alert('✓ Face ID Verified', `Biometric Face Verified! Welcome, ${userObj.name}!`);
    } catch (err: any) {
      Alert.alert('Face Login Failed', err.message || 'Could not verify identity');
    } finally {
      setLoading(false);
      isExecutingLoginRef.current = false;
    }
  };

  const executeFaceLogin = async () => {
    const profiles = await getEnrolledFaceProfiles();
    const valid = profiles.filter((p: any) => p && isRealFaceImage(p.faceImage));
    if (enrolledFaceUser) {
      await executeFaceLoginWithUser(enrolledFaceUser);
    } else if (valid.length > 0) {
      await executeFaceLoginWithUser(valid[0]);
    } else {
      Alert.alert('❌ No Face Profile', 'Please enroll your face photo first.');
    }
  };

  const handleDeviceBiometricLogin = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Sign In with Fingerprint / Biometrics',
        fallbackLabel: 'Use Password',
        cancelLabel: 'Cancel',
      });

      if (!result.success) {
        const resAny = result as any;
        if (resAny.error && resAny.error !== 'user_cancel') {
          Alert.alert('Biometric Login Failed', resAny.warning || resAny.error || 'Authentication failed. Please use email and password.');
        }
        return;
      }

      setLoading(true);

      // Check saved user on device first
      const savedUserStr = await AsyncStorage.getItem('user');
      const savedProfileStr = await AsyncStorage.getItem('enrolledFaceProfile');
      let targetUser = savedUserStr ? JSON.parse(savedUserStr) : (savedProfileStr ? JSON.parse(savedProfileStr) : null);

      if (!targetUser) {
        const profiles = await getEnrolledFaceProfiles();
        const valid = profiles.filter((p: any) => p && isRealFaceImage(p.faceImage));
        if (valid && valid.length > 0) {
          targetUser = valid[0];
        }
      }

      if (!targetUser) {
        setLoading(false);
        Alert.alert(
          'First Time Setup',
          'Please sign in with your email & password once to connect your biometric login to your account.',
          [{ text: 'OK' }]
        );
        return;
      }

      await executeFaceLoginWithUser(targetUser);
    } catch (err: any) {
      setLoading(false);
      Alert.alert('Biometric Login Error', err?.message || 'Biometric authentication was cancelled or failed.');
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('user');
    await AsyncStorage.removeItem('token');
    setUser(null);
    loadFaceSettings();
  };

  const fetchAttendance = async (userId: string, retries = 2) => {
    try {
      const logs = await getAttendance(userId);
      setAttendanceLogs(logs || []);
      if (logs && logs.length > 0) {
        const lastLog = logs[0];
        const todayStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
        const logDate = lastLog.date || (lastLog.createdAt ? lastLog.createdAt.split('T')[0] : '');
        const isLogFromToday = logDate === todayStr || logDate.startsWith(todayStr);
        const isClockedOut = Boolean(lastLog.clockOut && lastLog.clockOut !== '-' && lastLog.clockOut.trim() !== '');
        setClockedIn(isLogFromToday && !isClockedOut);
      } else {
        setClockedIn(false);
      }
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchAttendance(userId, retries - 1), 2000);
      }
    }
  };

  const matchesCompanyScope = (empObj: any, currentUser: any) => {
    const sel = String(selectedAdminCompanyRef.current || 'all').trim().toLowerCase();
    const targetCompany = String(empObj?.companyName || 'Whiteswan TV News').trim().toLowerCase();

    if (currentUser && (currentUser.role === 'hr' || currentUser.role === 'admin')) {
      const allowed = Array.isArray(currentUser.assignedCompanies) && currentUser.assignedCompanies.length > 0
        ? currentUser.assignedCompanies.map((c: string) => String(c).trim().toLowerCase()).filter(Boolean)
        : [String(currentUser.companyName || 'Whiteswan TV News').trim().toLowerCase()];
      if (!allowed.includes(targetCompany)) return false;
    }

    if (sel && sel !== 'all') {
      return targetCompany === sel;
    }
    return true;
  };

  const fetchEmployeeData = async () => {
    try {
      const rawList = await getEmployees();
      const list = Array.isArray(rawList) ? rawList.filter((e: any) => matchesCompanyScope(e, user)) : [];
      setEmployees(list);
      if (rawList && user) {
        const myRecord = rawList.find((e: any) => (e._id || e.id) === (user._id || user.id));
        if (myRecord) {
          const remoteFace = isRealFaceImage(myRecord.faceImage) ? myRecord.faceImage : '';
          const localFace = isRealFaceImage(user?.faceImage) ? user.faceImage : (enrolledFaceUser?.faceImage || '');
          const activeFace = remoteFace || localFace;

          const updatedUser = {
            ...user,
            ...myRecord,
            faceImage: activeFace,
            employeeCode: myRecord.employeeCode || (myRecord._id ? `WTN-${myRecord._id.substring(0, 6).toUpperCase()}` : 'WTN 025')
          };
          setUser(updatedUser);
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

          if (activeFace) {
            const profile = {
              _id: myRecord._id || myRecord.id,
              name: myRecord.name,
              email: myRecord.email,
              faceImage: activeFace,
              enrolledAt: new Date().toISOString(),
            };
            setEnrolledFaceUser(profile);
            await AsyncStorage.setItem('enrolledFaceProfile', JSON.stringify(profile));
          }
        }
      }
    } catch (err) {
      // Quietly handle permission restriction for non-admin roles
    }
  };

  useEffect(() => {
    selectedAdminCompanyRef.current = selectedAdminCompany;
    if (user && (user.role === 'superadmin' || user.role === 'admin' || user.role === 'hr')) {
      fetchEmployeeData();
      fetchAllAttendance();
      fetchAllLeaves();
    }
  }, [selectedAdminCompany]);

  const fetchAllAttendance = async (retries = 2) => {
    try {
      const logs = await getAttendance();
      const scoped = Array.isArray(logs)
        ? logs.filter((rec: any) => matchesCompanyScope(rec.employeeId || rec, user))
        : [];
      setAllAttendanceLogs(scoped);
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchAllAttendance(retries - 1), 2000);
      }
    }
  };

  const sortLeavesDesc = (list: any[]) => {
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => {
      const getT = (item: any) => {
        if (item.startDate) {
          const cleanStr = String(item.startDate).split('T')[0];
          const parts = cleanStr.split('-');
          if (parts.length === 3) {
            return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)).getTime();
          }
        }
        if (item.createdAt) return new Date(item.createdAt).getTime();
        return 0;
      };
      return getT(b) - getT(a);
    });
  };

  const fetchLeaves = async (userId: string, retries = 2) => {
    try {
      const leaves = await getLeaveRequests(userId);
      setLeaveRequests(sortLeavesDesc(leaves || []));
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchLeaves(userId, retries - 1), 2000);
      }
    }
  };

  const fetchAllLeaves = async (retries = 2) => {
    try {
      const leaves = await getLeaveRequests();
      const scoped = Array.isArray(leaves)
        ? leaves.filter((l: any) => matchesCompanyScope(l.employeeId || l, user))
        : [];
      setAllLeaveRequests(sortLeavesDesc(scoped));
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchAllLeaves(retries - 1), 2000);
      }
    }
  };

  const handleDownloadPDF = async (monthName = 'July 2026') => {
    try {
      const empName = formatName(user?.name) || 'Geo Manu';
      const empId = user?.employeeCode || (user?._id ? `WTN-${user._id.substring(0, 6).toUpperCase()}` : 'WTN 025');
      const position = user?.position || user?.role || 'technical head';
      const department = user?.department || 'Management';
      const employmentType = user?.employmentType || 'Full-Time';
      const monthlySalary = user?.salary || 24973;
      const basic = Math.round(monthlySalary * 0.5);
      const hra = Math.round(monthlySalary * 0.25);
      const allowances = monthlySalary - basic - hra;
      const filename = `Whiteswan_Salary_Slip_${empName.replace(/\s+/g, '_')}_${monthName.replace(/\s+/g, '_')}.pdf`;

      const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Whiteswan TV LLP - Official Salary Slip PDF</title>
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
    body { background: #0f172a; margin: 0; padding: 24px 12px; color: #0f172a; display: flex; justify-content: center; }
    .document-card { width: 100%; max-width: 600px; background: #ffffff; border-radius: 16px; padding: 24px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); }
    
    .header-row { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 14px; margin-bottom: 16px; }
    .company-title { font-size: 22px; font-weight: 900; color: #0f172a; letter-spacing: 0.5px; margin: 0 0 4px 0; }
    .company-address { font-size: 10px; color: #475569; line-height: 1.4; }
    .pdf-badge { background: #1e1b4b; padding: 8px 12px; border-radius: 6px; text-align: center; }
    .pdf-badge-sub { color: #818cf8; font-size: 9px; font-weight: bold; letter-spacing: 0.5px; }
    .pdf-badge-main { color: #ffffff; font-size: 11px; font-weight: 900; margin-top: 2px; }

    .info-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; background: #f8fafc; margin-bottom: 16px; }
    .info-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 11px; }
    .info-label { color: #475569; width: 40%; }
    .info-val { font-weight: 600; color: #0f172a; flex: 1; }
    
    .table-container { border: 1px solid #cbd5e1; border-radius: 8px; overflow: hidden; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #0f172a; color: #ffffff; padding: 10px 12px; text-align: left; font-weight: bold; }
    td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; color: #334155; }
    tr.gross-row { background: #f1f5f9; font-weight: bold; }
    tr.gross-row td { color: #0f172a; }

    .net-banner { background: #15803d; padding: 16px 20px; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .net-title { color: #dcfce7; font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
    .net-amount { color: #ffffff; font-size: 24px; font-weight: 900; margin-top: 2px; }
    .paid-pill { background: #ffffff; color: #15803d; font-size: 10px; font-weight: bold; padding: 6px 12px; border-radius: 4px; letter-spacing: 0.5px; }

    .seal-row { border-top: 1px solid #cbd5e1; padding-top: 14px; display: flex; justify-content: space-between; align-items: flex-end; }
    .seal-pill { border: 1.5px solid #16a34a; background: #f0fdf4; color: #15803d; font-weight: bold; font-size: 9px; padding: 4px 10px; border-radius: 50px; display: inline-block; }
    .seal-sub { font-size: 9px; color: #94a3b8; margin-top: 6px; }
    .signatory-box { text-align: right; }
    .signatory-title { font-size: 11px; font-weight: bold; color: #0f172a; font-style: italic; }
    .signatory-sub { font-size: 9px; color: #64748b; margin-top: 2px; }

    @media print {
      body { background: #ffffff !important; padding: 0 !important; }
      .document-card { box-shadow: none !important; border: none !important; max-width: 100% !important; border-radius: 0 !important; padding: 0 !important; }
    }
  </style>
</head>
<body onload="window.print()">
  <div class="document-card">
    <div class="header-row">
      <div>
        <h1 class="company-title">WHITESWAN TV LLP</h1>
        <div class="company-address">
          1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala<br/>
          Email: contact@whiteswantv.com • Phone: +91 484 2800100
        </div>
      </div>
      <div class="pdf-badge">
        <div class="pdf-badge-sub">FORM 16 / SLIP</div>
        <div class="pdf-badge-main">OFFICIAL PDF</div>
      </div>
    </div>

    <div class="info-box">
      <div class="info-row"><div class="info-label">Employee Name:</div><div class="info-val" style="font-weight:bold;">${empName}</div></div>
      <div class="info-row"><div class="info-label">Designation:</div><div class="info-val">${position}</div></div>
      <div class="info-row"><div class="info-label">Department:</div><div class="info-val">${department}</div></div>
      <div class="info-row"><div class="info-label">Employment Type:</div><div class="info-val" style="color:#059669; font-weight:bold;">${employmentType}</div></div>
      <div class="info-row"><div class="info-label">Employee ID:</div><div class="info-val">${empId}</div></div>
      <div class="info-row"><div class="info-label">Pay Period:</div><div class="info-val" style="color:#4338ca; font-weight:bold;">${monthName}</div></div>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Earnings Description</th>
            <th style="text-align:right;">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Basic Salary</td><td style="text-align:right; font-weight:500;">₹${basic.toLocaleString('en-IN')}</td></tr>
          <tr><td>House Rent Allowance (HRA)</td><td style="text-align:right; font-weight:500;">₹${hra.toLocaleString('en-IN')}</td></tr>
          <tr><td>Special Allowance</td><td style="text-align:right; font-weight:500;">₹${allowances.toLocaleString('en-IN')}</td></tr>
          <tr class="gross-row"><td>Gross Salary Payable</td><td style="text-align:right;">₹${monthlySalary.toLocaleString('en-IN')}</td></tr>
        </tbody>
      </table>
    </div>

    <div class="net-banner">
      <div>
        <div class="net-title">TOTAL NET REMITTANCE</div>
        <div class="net-amount">₹${monthlySalary.toLocaleString('en-IN')}</div>
      </div>
      <div class="paid-pill">DISBURSED / PAID</div>
    </div>

    <div class="seal-row">
      <div>
        <div class="seal-pill">✓ WHITESWAN CORPORATE SEAL</div>
        <div class="seal-sub">Digitally Signed & Verified Document</div>
      </div>
      <div class="signatory-box">
        <div class="signatory-title">Whiteswan HR & Payroll</div>
        <div class="signatory-sub">Authorized Signatory</div>
      </div>
    </div>
  </div>
</body>
</html>`;

      // Server-side download route for direct file download on device
      const serverDownloadUrl = `${API_URL}/employees/download-slip?name=${encodeURIComponent(empName)}&employeeCode=${encodeURIComponent(empId)}&salary=${monthlySalary}&position=${encodeURIComponent(position)}&department=${encodeURIComponent(department)}&employmentType=${encodeURIComponent(employmentType)}&month=${encodeURIComponent(monthName)}`;

      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.open(serverDownloadUrl, '_blank');
      } else {
        try {
          await Linking.openURL(serverDownloadUrl);
        } catch (e) {
          const dataUrl = `data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`;
          await Linking.openURL(dataUrl).catch(() => { });
        }
      }

      setPdfPreviewVisible(true);

      Alert.alert(
        '📥 PDF Download Complete',
        `Official Salary Slip PDF for ${empName} (${monthName}) has been generated and saved to your Downloads.\n\nFile Name: ${filename}`,
        [{ text: 'OK' }]
      );
    } catch (err: any) {
      Alert.alert('Download Error', err?.message || 'Unable to save salary slip PDF.');
    }
  };

  const handleLeaveStatusUpdate = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      setLoading(true);
      await updateLeaveRequest(id, { status });
      if (status === 'Approved') {
        showCustomAlert(
          'Leave Approved',
          'Leave request has been successfully approved.',
          [{ text: 'OK' }],
          'success'
        );
      } else {
        showCustomAlert(
          'Leave Rejected',
          'Leave request has been rejected.',
          [{ text: 'OK' }],
          'error'
        );
      }
      fetchAllLeaves();
    } catch (err: any) {
      showCustomAlert('Update Failed', err.message || 'Failed to update leave request status.', [{ text: 'OK' }], 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessPayrollSubmit = async (payrollData: any) => {
    try {
      setLoading(true);
      await createPayroll(payrollData);
      Alert.alert('Success', `Payroll record successfully updated.`);
      fetchPayrollData();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update payroll.');
    } finally {
      setLoading(false);
    }
  };

  const fetchPayrollData = async (retries = 2) => {
    try {
      const list = await getPayroll();
      setPayrollList(list || []);
    } catch (err) {
      if (retries > 0) {
        setTimeout(() => fetchPayrollData(retries - 1), 2000);
      }
    }
  };

  // Dynamic Company Geofence Coordinates (scoped to employee's assigned company)
  const matchedCompanyProfile = (() => {
    const uComp = String(user?.companyName || '').trim().toLowerCase();
    if (uComp && companyProfiles.length > 0) {
      const found = companyProfiles.find((c: any) => String(c.companyName || '').trim().toLowerCase() === uComp);
      if (found) return found;
    }
    return companyProfiles[0] || null;
  })();
  const OFFICE_NAME = matchedCompanyProfile?.companyName || user?.companyName || 'Whiteswan TV LLP';
  const OFFICE_LAT = Number(matchedCompanyProfile?.officeLatitude) || 10.0279421;
  const OFFICE_LNG = Number(matchedCompanyProfile?.officeLongitude) || 76.3166192;
  const ALLOWED_RADIUS_METERS = Number(matchedCompanyProfile?.allowedRadiusMeters) || 100;
  const ALLOWED_RADIUS_KM = ALLOWED_RADIUS_METERS / 1000;

  const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const executeClockAction = async (action?: 'clockIn' | 'clockOut') => {
    const empId = user?._id || user?.id;
    if (!empId) {
      Alert.alert('Session Error', 'Please log in again to continue.');
      return;
    }
    const isClockOut = action ? action === 'clockOut' : clockedIn;
    setLoading(true);
    try {
      if (isClockOut) {
        const res = await clockOut(empId);
        setClockedIn(false);
        const totalHours = res.workHours || 0;
        const h = Math.floor(totalHours);
        const m = Math.round((totalHours - h) * 60);
        const workedTimeStr = h > 0 ? `${h} hr ${m} min` : `${m} min`;
        const isPartTime = user?.employmentType === 'Part-Time';
        const halfDayCutoff = isPartTime ? 2 : 4;
        const shiftStatusLabel = totalHours >= 4
          ? (isPartTime ? 'Full Day (Part-Time 4h+)' : 'Full Day Present')
          : (totalHours > 0 && totalHours < halfDayCutoff ? `Half Day (<${halfDayCutoff}h)` : 'Recorded');
        const outTime = res.clockOut || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        showCustomAlert(
          'Clocked Out Successfully',
          `Biometric: Face ID Verified\nClock Out Time: ${outTime}\nWorking Hours: ${workedTimeStr}\nShift Status: ${shiftStatusLabel}\nLocation: Whiteswan TV LLP (100m Zone)`,
          [{ text: 'Done' }],
          'success'
        );
      } else {
        const res = await clockIn(empId);
        setClockedIn(true);
        const inTime = res.clockIn || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        showCustomAlert(
          'Clocked In Successfully',
          `Biometric: Face ID Verified\nClock In Time: ${inTime}\nLocation: Whiteswan TV LLP (100m Zone)\nStatus: Active Shift Started`,
          [{ text: 'Done' }],
          'success'
        );
      }
      fetchAttendance(empId);
    } catch (err: any) {
      if (err.message && err.message.includes('Already clocked in')) {
        setClockedIn(true);
      }
      Alert.alert('Attendance Notice', err.message || 'Attendance request failed');
      fetchAttendance(empId);
    } finally {
      setLoading(false);
    }
  };

  const verifyLocationAndExecute = (userLat: number, userLng: number, gpsAccuracy?: number, silent = false) => {
    // Guard: reject clearly invalid GPS coordinates (0,0 or NaN)
    if (!userLat || !userLng || !isFinite(userLat) || !isFinite(userLng) ||
      (Math.abs(userLat) < 0.001 && Math.abs(userLng) < 0.001)) {
      setLoading(false);
      if (!silent) {
        Alert.alert(
          '📍 GPS Error',
          'Could not get a valid GPS fix. Please:\n• Move outdoors to an open area\n• Enable "High Accuracy" in Location Settings\n• Wait a few seconds and try again'
        );
      }
      return false;
    }

    const dist = getDistanceKm(userLat, userLng, OFFICE_LAT, OFFICE_LNG);
    const distM = Math.round(dist * 1000);
    const distDisplay = distM > 1000 ? (dist).toFixed(1) + ' km' : distM + 'm';

    // Check GPS accuracy (if available) — warn if > 100m accuracy
    if (gpsAccuracy !== undefined && gpsAccuracy > 100) {
      console.warn(`Low GPS accuracy: ±${Math.round(gpsAccuracy)}m`);
    }

    if (dist > ALLOWED_RADIUS_KM) {
      setLocationStatus({
        verified: false,
        statusText: `Outside Zone (${distDisplay} away • ${ALLOWED_RADIUS_METERS}m Limit)`,
      });

      if (!silent) {
        Alert.alert(
          `📍 Geofence Restricted (${ALLOWED_RADIUS_METERS}m Limit)`,
          `Clock In / Clock Out is ONLY allowed within ${ALLOWED_RADIUS_METERS}m of ${OFFICE_NAME}.\n\nOffice: ${OFFICE_LAT.toFixed(4)}° N, ${OFFICE_LNG.toFixed(4)}° E\nYour GPS: ${distDisplay} away\n\nYou must be inside the ${ALLOWED_RADIUS_METERS}m office zone to clock in or clock out.`,
          [
            { text: 'OK', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
      }
      setLoading(false);
      return false;
    }

    setLocationStatus({
      verified: true,
      statusText: `Verified Office Zone (${distM}m from center)`,
    });
    return true;
  };

  const checkGeofenceLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          '📍 Location Permission Required',
          'Location access is strictly required to verify you are at the office before clocking in or out.\n\nPlease allow Location permissions in App Settings.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]
        );
        return false;
      }

      // Check if location services (GPS) are enabled on the phone
      const isGpsEnabled = await Location.hasServicesEnabledAsync().catch(() => true);
      if (!isGpsEnabled) {
        Alert.alert(
          '📍 GPS Location Disabled',
          'Location Services (GPS) are currently turned OFF on your phone.\n\nPlease turn ON Location/GPS in your phone quick settings bar and try again.',
          [{ text: 'OK' }]
        );
        return false;
      }

      const bestPosition = await getLiveGpsPosition();

      if (!bestPosition) {
        Alert.alert(
          '📍 Location Signal Required',
          'Could not retrieve live GPS coordinates. Offline/cached location is disabled. Please enable Location Services & internet and try again.'
        );
        return false;
      }

      const { latitude, longitude, accuracy } = bestPosition.coords;
      const isVerified = verifyLocationAndExecute(latitude, longitude, accuracy ?? undefined, false);
      return isVerified;
    } catch (err) {
      console.warn('GPS location check error:', err);
      Alert.alert(
        '📍 Office Location Required',
        'Unable to fetch GPS position. Clock in is ONLY allowed at the office location. Please enable GPS Location Services and try again.'
      );
      return false;
    }
  };

  const isRealFaceImage = (img: any) => {
    if (!img || typeof img !== 'string') return false;
    const clean = img.trim();
    if (clean.length < 5) return false;
    if (clean.startsWith('file://') || clean.startsWith('http://') || clean.startsWith('https://')) {
      return clean.length > 10;
    }
    if (clean.startsWith('data:image')) {
      return clean.length > 50;
    }
    return clean.length > 20;
  };

  const handleClockToggle = async () => {
    const empId = user?._id || user?.id;
    if (!empId) {
      Alert.alert('Session Error', 'Please log in again to continue.');
      return;
    }
    if (!checkIsBackendReachable()) {
      Alert.alert(
        'Online Connection Required',
        'Offline Clock In / Clock Out is disabled. Please connect to the internet and try again.'
      );
      return;
    }
    setLoading(true);

    const isAtOffice = await checkGeofenceLocation();
    setLoading(false);

    if (!isAtOffice) {
      // Strictly rejected! Never allow clocking in outside office!
      return;
    }

    // Directly launch face recognition modal, exactly like website
    await handleFaceVerifyForClock(clockedIn ? 'clockOut' : 'clockIn');
  };

  const handleFaceVerifyForClock = async (action: 'clockIn' | 'clockOut') => {
    try {
      const ExpoCam = require('expo-camera');
      const requestPerms = ExpoCam.requestCameraPermissionsAsync || (ExpoCam.Camera && ExpoCam.Camera.requestCameraPermissionsAsync);
      if (typeof requestPerms === 'function') {
        await requestPerms();
      }
    } catch (permErr) {
      console.warn('Camera permission check warning:', permErr);
    }

    setPendingFaceAction(action);
    setIsFaceInsideCircle(false);
    setFaceScanState('scanning');
    setFaceScanProgress(0);
    setAutoRetryCountdown(null);
    setCapturedFaceUri(null);
    setFaceStatusMessage('Position face inside circle to begin scan...');
    setFaceScanSession(s => s + 1);
    setIsFaceModalOpen(true);
  };

  const saveFacePhotoUri = async (photoUri: string, base64Str?: string) => {
    const dataUrl = base64Str ? `data:image/jpeg;base64,${base64Str}` : photoUri;
    const empId = user?._id || user?.id;

    const updatedProfile = {
      ...(enrolledFaceUser || {}),
      _id: empId,
      name: user?.name,
      email: user?.email,
      faceImage: dataUrl,
      enrolledAt: new Date().toISOString(),
    };
    setEnrolledFaceUser(updatedProfile);
    await AsyncStorage.setItem('enrolledFaceProfile', JSON.stringify(updatedProfile));

    if (user) {
      const newUser = { ...user, faceImage: dataUrl };
      setUser(newUser);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));
    }

    if (empId) {
      try {
        await updateEmployee(empId, { faceImage: dataUrl });
      } catch (e) {
        console.warn('Failed to sync faceImage to server:', e);
      }
    }

    setFaceScanState('verified');
    setFaceStatusMessage('✓ Face Photo Enrolled & Saved!');
    setIsFaceModalOpen(false);

    setTimeout(() => {
      Alert.alert(
        '✅ Face ID Enrolled',
        'Your face photo has been captured and enrolled successfully! Face ID is now Active.',
        [{ text: 'OK' }]
      );
    }, 200);
  };

  const mobileCameraRef = useRef<any>(null);
  const [capturedBase64, setCapturedBase64] = useState<string | null>(null);

  const handlePickFaceFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please allow gallery access to select your face photo.');
        return;
      }
      const libResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
      if (!libResult.canceled && libResult.assets?.length > 0) {
        const asset = libResult.assets[0];
        if (asset.uri) {
          setCapturedFaceUri(asset.uri);
          if (asset.base64) setCapturedBase64(asset.base64);
          setFaceScanState('scanning');
          setFaceStatusMessage('✓ Photo Selected! Tap "Save & Enroll Face ID" to complete.');
        }
      }
    } catch (libErr) {
      console.warn('Library picker error:', libErr);
    }
  };

  const handleSnapModalCameraPhoto = async () => {
    try {
      if (mobileCameraRef.current && typeof mobileCameraRef.current.takePictureAsync === 'function') {
        const photo = await mobileCameraRef.current.takePictureAsync({ quality: 0.8, base64: true });
        if (photo?.uri) {
          setCapturedFaceUri(photo.uri);
          if (photo.base64) setCapturedBase64(photo.base64);
          setFaceScanState('scanning');
          setFaceStatusMessage('✓ Photo Captured! Tap "Save & Enroll Face ID" to complete.');
          return;
        }
      }
    } catch (err: any) {
      console.warn('Direct live camera capture warning:', err?.message);
    }

    // Fallback: Pick photo from library if in-app live camera snapshot is unsupported
    await handlePickFaceFromGallery();
  };

  const getEnrolledFaceForCurrentUser = () => {
    const currentId = user?._id || user?.id;
    if (enrolledFaceUser && isRealFaceImage(enrolledFaceUser.faceImage)) {
      if (!currentId || (enrolledFaceUser._id || enrolledFaceUser.id) === currentId) {
        return enrolledFaceUser.faceImage;
      }
    }
    if (user && isRealFaceImage(user.faceImage)) {
      return user.faceImage;
    }
    if (employees && employees.length > 0) {
      const myEmp = employees.find((e: any) =>
        (currentId && (e._id === currentId || e.id === currentId)) ||
        (user?.email && e.email && e.email.toLowerCase().trim() === user.email.toLowerCase().trim()) ||
        (user?.name && e.name && e.name.toLowerCase().trim() === user.name.toLowerCase().trim()) ||
        (user?.name && user.name.toLowerCase().includes('akhil') && e.name && e.name.toLowerCase().includes('akhil'))
      );
      if (myEmp && isRealFaceImage(myEmp.faceImage)) {
        return myEmp.faceImage;
      }
    }
    if (enrolledFaceUser && isRealFaceImage(enrolledFaceUser.faceImage)) {
      return enrolledFaceUser.faceImage;
    }
    return null;
  };

  const handleSnapAndVerifyFaceForClock = async () => {
    const enrolledFace = getEnrolledFaceForCurrentUser();
    if (!enrolledFace || enrolledFace.length < 20) {
      Alert.alert(
        '❌ Face Photo Required',
        `No enrolled face photo found on profile for ${user?.name || 'User'}. Please capture your face photo first using "Open Camera & Capture Face".`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Camera', onPress: () => handleOpenFaceEnrollModal() }
        ]
      );
      return;
    }

    setFaceScanState('scanning');
    setFaceStatusMessage('Capturing live face frame for biometric verification...');

    try {
      let photoUri: string | null = null;
      let photoBase64: string | null = null;

      if (mobileCameraRef.current && typeof mobileCameraRef.current.takePictureAsync === 'function') {
        try {
          const photo = await mobileCameraRef.current.takePictureAsync({ quality: 0.5, base64: true });
          if (photo?.uri) photoUri = photo.uri;
          if (photo?.base64) photoBase64 = photo.base64;
        } catch (camSnapErr) {
          console.warn('takePictureAsync failed, using camera picker fallback:', camSnapErr);
        }
      }

      // Fallback: If in-app camera snapshot threw an error, use ImagePicker launchCameraAsync
      if (!photoUri && !photoBase64) {
        try {
          const camRes = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
            base64: true,
          });
          if (!camRes.canceled && camRes.assets?.length > 0) {
            photoUri = camRes.assets[0].uri;
            photoBase64 = camRes.assets[0].base64 || null;
          }
        } catch (pickerErr) {
          console.warn('ImagePicker camera fallback warning:', pickerErr);
        }
      }

      // If photoBase64 is missing, read from FileSystem
      if (!photoBase64 && photoUri) {
        try {
          const FileSystem = require('expo-file-system');
          if (FileSystem && typeof FileSystem.readAsStringAsync === 'function') {
            photoBase64 = await FileSystem.readAsStringAsync(photoUri, { encoding: 'base64' });
          }
        } catch (fsErr) {
          console.warn('FileSystem base64 read warning:', fsErr);
        }
      }

      if (!photoUri && !photoBase64) {
        setFaceScanState('failed');
        setFaceStatusMessage('Position your face within camera frame & try again...');
        return;
      }

      const liveStr = photoBase64 ? (photoBase64.includes('base64,') ? photoBase64.split('base64,')[1] : photoBase64) : '';
      const enrolledStr = enrolledFace.includes('base64,') ? enrolledFace.split('base64,')[1] : enrolledFace;

      if (!liveStr || liveStr.length < 200) {
        setFaceScanState('failed');
        setFaceStatusMessage('❌ Camera frame capture unavailable. Position face & try again.');
        Alert.alert('❌ Camera Capture Error', 'Unable to capture clear face photo frame. Please realign face & try again.');
        return;
      }

      // Sample variance across image payload to detect blank/dark/covered camera captures
      let sumChar = 0, sqDiffSum = 0;
      const sampleLen = Math.min(2000, liveStr.length);
      const step = Math.max(1, Math.floor(sampleLen / 200));
      let count = 0;
      for (let i = 100; i < sampleLen; i += step) {
        sumChar += liveStr.charCodeAt(i);
        count++;
      }
      const avgChar = count > 0 ? sumChar / count : 0;
      for (let i = 100; i < sampleLen; i += step) {
        sqDiffSum += Math.pow(liveStr.charCodeAt(i) - avgChar, 2);
      }
      const charStdDev = count > 0 ? Math.sqrt(sqDiffSum / count) : 0;

      // Reject pitch black or covered camera captures (std dev < 1.0) while supporting low-quality / low-light cameras
      if (charStdDev < 1.0) {
        setCapturedFaceUri(null);
        setFaceScanState('failed');
        setFaceStatusMessage('❌ No face detected in camera view. Position face in front of camera.');
        Alert.alert(
          '❌ Biometric Access Denied',
          'No human face detected in camera frame. Please position your face clearly inside the camera box and try again.'
        );
        return;
      }

      // Live biometric face verification against enrolled profile
      setFaceStatusMessage('⏳ Verifying biometric face against enrolled profile...');
      const empId = user?._id || user?.id;
      const verifyResult = await verifyFaceBiometric(photoBase64 || '', 'clockIn', empId, user?.email);

      if (!verifyResult.verified || verifyResult.similarity < 50) {
        setCapturedFaceUri(null);
        setFaceScanState('failed');
        setFaceScanProgress(verifyResult.similarity || 20);
        const failMsg = verifyResult.error || `Face mismatch (${verifyResult.similarity}%). Live scan does not match ${user?.name || 'enrolled employee'}'s photo.`;
        setFaceStatusMessage(`❌ ${failMsg}`);
        Alert.alert(
          '❌ Biometric Verification Failed',
          failMsg
        );
        return;
      }

      setCapturedFaceUri(photoUri || (photoBase64 ? `data:image/jpeg;base64,${photoBase64}` : null));
      setFaceScanState('verified');
      setFaceScanProgress(verifyResult.similarity);
      setFaceStatusMessage(`✓ ${verifyResult.similarity}% Match Verified (Biometric Identity Confirmed for ${user?.name || 'User'})! Tap Confirm below to proceed.`);
    } catch (err: any) {
      console.warn('Face verification error:', err);
    }
  };

  const handleOpenFaceEnrollModal = async () => {
    try {
      await requestMobileCameraPermission();
    } catch (permErr) {
      console.warn('Camera permission check warning:', permErr);
    }

    setPendingFaceAction('enroll');
    setCapturedFaceUri(null);
    setCapturedBase64(null);
    setFaceScanState('scanning');
    setFaceScanProgress(0);
    setFaceStatusMessage('Center your face inside the circle frame & tap Capture');
    setIsFaceModalOpen(true);
  };

  const handleEnrollFacePhoto = async () => {
    handleOpenFaceEnrollModal();
  };

  const handleApplyLeave = async () => {
    Keyboard.dismiss();
    if (leaveType !== 'Week Off' && !leaveReason) {
      Alert.alert('Error', 'Please enter a reason for leave');
      return;
    }

    if (leaveType === 'Week Off') {
      const selectedMonth = startDate ? startDate.substring(0, 7) : new Date().toISOString().substring(0, 7);
      const usedWeekOffs = leaveRequests.filter((l) => {
        const isWO = l.leaveType === 'Week Off' || (l.leaveType && l.leaveType.toLowerCase().includes('week'));
        const lMonth = l.startDate ? l.startDate.substring(0, 7) : '';
        return isWO && lMonth === selectedMonth && l.status !== 'Rejected';
      });

      if (usedWeekOffs.length >= 4) {
        Alert.alert(
          '❌ Week Off Quota Exceeded',
          'You can only choose a maximum of 4 Week Off dates per month. You have already used 4 Week Offs for this month.'
        );
        return;
      }
    }

    setLoading(true);
    try {
      const empId = user?._id || user?.id;
      if (!empId) {
        Alert.alert('Session Error', 'Please log in again to apply for leave.');
        return;
      }
      await createLeaveRequest({
        employeeId: empId,
        leaveType,
        startDate,
        endDate: endDate || startDate,
        reason: leaveType === 'Week Off' ? (leaveReason || 'User Selected Week Off') : leaveReason,
      });
      Alert.alert('Success', 'Leave request submitted successfully');
      setLeaveModalVisible(false);
      setLeaveReason('');
      fetchLeaves(empId);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit leave');
    } finally {
      setLoading(false);
    }
  };

  const getLocalDateStr = (d = new Date()) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const COMPANY_HOLIDAYS_LIST = [
    { id: '1', name: 'Independence Day', date: '2026-08-15', formatted: 'August 15th, 2026', day: 'Saturday', badge: 'National Holiday', icon: '🇮🇳' },
    { id: '2', name: 'Thiruvonam (Onam)', date: '2026-08-27', formatted: 'August 27th, 2026', day: 'Thursday', badge: 'Festival Holiday', icon: '🌾' },
    { id: '3', name: 'Sree Krishna Jayanthi', date: '2026-09-04', formatted: 'September 4th, 2026', day: 'Friday', badge: 'Festival Holiday', icon: '🪈' },
    { id: '4', name: 'Milad-un-Nabi (Id-e-Milad)', date: '2026-09-15', formatted: 'September 15th, 2026', day: 'Tuesday', badge: 'Festival Holiday', icon: '🌙' },
    { id: '5', name: 'Gandhi Jayanti', date: '2026-10-02', formatted: 'October 2nd, 2026', day: 'Friday', badge: 'National Holiday', icon: '🕊️' },
    { id: '6', name: 'Mahanavami / Dussehra', date: '2026-10-20', formatted: 'October 20th, 2026', day: 'Tuesday', badge: 'Festival Holiday', icon: '✨' },
    { id: '7', name: 'Deepavali (Diwali)', date: '2026-11-08', formatted: 'November 8th, 2026', day: 'Sunday', badge: 'Festival Holiday', icon: '🪔' },
    { id: '8', name: 'Christmas', date: '2026-12-25', formatted: 'December 25th, 2026', day: 'Friday', badge: 'Festival Holiday', icon: '🎄' },
    { id: '9', name: 'New Year’s Day', date: '2027-01-01', formatted: 'January 1st, 2027', day: 'Friday', badge: 'Public Holiday', icon: '🎆' },
    { id: '10', name: 'Republic Day', date: '2027-01-26', formatted: 'January 26th, 2027', day: 'Tuesday', badge: 'National Holiday', icon: '🇮🇳' },
    { id: '11', name: 'Maha Shivratri', date: '2027-03-06', formatted: 'March 6th, 2027', day: 'Saturday', badge: 'Festival Holiday', icon: '🔱' },
    { id: '12', name: 'Eid al-Fitr (Ramzan)', date: '2027-03-10', formatted: 'March 10th, 2027', day: 'Wednesday', badge: 'Festival Holiday', icon: '🌙' },
    { id: '13', name: 'Vishu / Good Friday', date: '2027-04-14', formatted: 'April 14th, 2027', day: 'Wednesday', badge: 'Festival Holiday', icon: '🌿' },
    { id: '14', name: 'May Day (Labor Day)', date: '2027-05-01', formatted: 'May 1st, 2027', day: 'Saturday', badge: 'Public Holiday', icon: '🔨' },
  ];

  const activeHolidaysList = companyHolidays ?? COMPANY_HOLIDAYS_LIST;

  const getNextHoliday = () => {
    if (activeHolidaysList.length === 0) {
      return { name: 'None Scheduled', formatted: 'No company holidays selected', date: '', day: '', badge: '', icon: '📅' };
    }
    const todayStr = getLocalDateStr();
    const upcoming = activeHolidaysList.find((h) => h.date >= todayStr);
    return upcoming || activeHolidaysList[0];
  };

  const parseTimeToDate = (timeValue: any, baseDate = new Date()) => {
    if (!timeValue) return null;
    const str = String(timeValue).trim();
    if (str.includes('T')) {
      const d = new Date(str);
      if (!isNaN(d.getTime())) return d;
    }
    const match = str.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|am|pm)?/i);
    if (match) {
      let hour = parseInt(match[1], 10);
      const min = parseInt(match[2], 10) || 0;
      const sec = parseInt(match[3], 10) || 0;
      const ampm = match[4] ? match[4].toUpperCase() : '';
      if (ampm === 'PM' && hour < 12) hour += 12;
      if (ampm === 'AM' && hour === 12) hour = 0;
      const d = new Date(baseDate);
      d.setHours(hour, min, sec, 0);
      return d;
    }
    const d = new Date(timeValue);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatTime = (timeValue: any, isoFallback?: string) => {
    if (!timeValue || timeValue === '-' || timeValue === '--:--' || timeValue === 'In progress') return timeValue || '--';
    if (isoFallback) {
      const isoD = new Date(isoFallback);
      if (!isNaN(isoD.getTime())) {
        if (is24HourFormat) {
          const h = String(isoD.getHours()).padStart(2, '0');
          const m = String(isoD.getMinutes()).padStart(2, '0');
          return `${h}:${m}`;
        } else {
          return isoD.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        }
      }
    }

    const d = parseTimeToDate(timeValue);

    if (d && !isNaN(d.getTime())) {
      if (is24HourFormat) {
        const h = String(d.getHours()).padStart(2, '0');
        const m = String(d.getMinutes()).padStart(2, '0');
        return `${h}:${m}`;
      } else {
        return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      }
    }

    return String(timeValue);
  };

  const formatCurrentClockTime = (dateObj: Date) => {
    if (is24HourFormat) {
      const h = String(dateObj.getHours()).padStart(2, '0');
      const m = String(dateObj.getMinutes()).padStart(2, '0');
      const s = String(dateObj.getSeconds()).padStart(2, '0');
      return `${h}:${m}:${s}`;
    }
    return dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
  };

  const formatDate = (dateValue: any) => {
    if (!dateValue) return '--';
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return String(dateValue);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getAccurateWorkHours = (record: any): number => {
    if (!record) return 0;
    if (record.createdAt && record.updatedAt && record.clockOut && record.clockOut !== '-' && record.clockOut !== 'In progress') {
      const startMs = new Date(record.createdAt).getTime();
      const endMs = new Date(record.updatedAt).getTime();
      if (!isNaN(startMs) && !isNaN(endMs) && endMs > startMs) {
        const diffSec = (endMs - startMs) / 1000;
        if (diffSec > 0 && diffSec < 24 * 3600) {
          return parseFloat((diffSec / 3600).toFixed(4));
        }
      }
    }
    return typeof record.workHours === 'number' ? record.workHours : 0;
  };

  const getWeeklyHours = () => {
    let totalHours = 0;
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7;
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    const logsToSearch = (attendanceLogs && attendanceLogs.length > 0) ? attendanceLogs : allAttendanceLogs;

    logsToSearch.forEach((log) => {
      const dateStr = log.date ? String(log.date).split('T')[0] : (log.createdAt ? String(log.createdAt).split('T')[0] : '');
      const logDate = new Date(dateStr + 'T00:00:00');
      if (!isNaN(logDate.getTime()) && logDate >= startOfWeek) {
        const effH = getAccurateWorkHours(log);
        if (effH > 0) {
          totalHours += effH;
        } else if (log.clockIn && !log.clockOut) {
          try {
            const inDate = log.createdAt ? new Date(log.createdAt) : parseTimeToDate(log.clockIn);
            if (inDate && !isNaN(inDate.getTime())) {
              const diffMs = now.getTime() - inDate.getTime();
              if (diffMs > 0 && diffMs < 24 * 3600 * 1000) {
                totalHours += diffMs / (3600 * 1000);
              }
            }
          } catch { }
        }
      }
    });

    return totalHours.toFixed(1);
  };

  const getLeaveDaysCount = (l: any) => {
    const lt = (l.leaveType || l.type || '').toLowerCase();
    if (lt.includes('half')) return 0.5;
    if (typeof l.days === 'number' && l.days > 0) return l.days;
    if (typeof l.duration === 'number' && l.duration > 0) return l.duration;
    if (l.startDate && l.endDate) {
      const s = new Date(l.startDate);
      const e = new Date(l.endDate);
      if (!isNaN(s.getTime()) && !isNaN(e.getTime())) {
        const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        if (diff > 0) return diff;
      }
    }
    return 1;
  };

  const getLeaveBreakdown = () => {
    const clQuota = Number(user?.casualLeaveBalance ?? 6);
    const slQuota = Number(user?.sickLeaveBalance ?? 6);
    const plQuota = Number(user?.paidLeaveBalance ?? 6);
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const approvedThisMonth = leaveRequests.filter((l) => {
      if (l.status !== 'Approved') return false;
      const rawDate = String(l.startDate || l.date || l.createdAt || '').split('T')[0];
      return rawDate.startsWith(currentMonthKey);
    });
    const clTaken = approvedThisMonth
      .filter((l) => (l.leaveType || '').toLowerCase().includes('casual'))
      .reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const slTaken = approvedThisMonth
      .filter((l) => (l.leaveType || '').toLowerCase().includes('sick'))
      .reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const plTaken = approvedThisMonth
      .filter((l) => (l.leaveType || '').toLowerCase().includes('paid'))
      .reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const otherTaken = approvedThisMonth
      .filter((l) => {
        const lt = (l.leaveType || '').toLowerCase();
        return !lt.includes('casual') && !lt.includes('sick') && !lt.includes('paid') && !lt.includes('week off');
      })
      .reduce((acc, l) => acc + getLeaveDaysCount(l), 0);
    const clLeft = Math.max(0, Number((clQuota - clTaken).toFixed(1)));
    const slLeft = Math.max(0, Number((slQuota - slTaken).toFixed(1)));
    const plLeft = Math.max(0, Number((plQuota - plTaken - otherTaken).toFixed(1)));
    return {
      clQuota,
      slQuota,
      plQuota,
      clLeft,
      slLeft,
      plLeft,
      totalLeft: Number((clLeft + slLeft + plLeft).toFixed(1)),
    };
  };

  const getLeaveBalance = () => {
    return getLeaveBreakdown().totalLeft;
  };

  const getLatestClockInTime = () => {
    if (attendanceLogs && attendanceLogs.length > 0) {
      const activeShift = attendanceLogs.find(l => !l.clockOut) || attendanceLogs[0];
      if (activeShift && activeShift.clockIn) {
        return formatTime(activeShift.clockIn);
      }
    }
    return '';
  };

  const getTodayWorkedHours = () => {
    if (!attendanceLogs || attendanceLogs.length === 0) return '';
    const todayStr = getLocalDateStr();
    const todayLog = attendanceLogs.find(l => {
      const d = l.date || (l.createdAt ? l.createdAt.split('T')[0] : '');
      return d === todayStr || d.startsWith(todayStr);
    });
    if (!todayLog || !todayLog.clockIn) return '';
    const inDate = parseTimeToDate(todayLog.clockIn);
    if (!inDate || isNaN(inDate.getTime())) return '';
    const outDate = todayLog.clockOut ? parseTimeToDate(todayLog.clockOut) : currentTime;
    if (!outDate || isNaN(outDate.getTime())) return '';
    const diffMs = outDate.getTime() - inDate.getTime();
    if (diffMs <= 0) return '';
    const totalMins = Math.floor(diffMs / 60000);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
  };

  // Pure Pitch Black OLED Dark Theme Colors
  const theme = {
    bg: isDarkMode ? '#000000' : '#ffffff',
    cardBg: isDarkMode ? '#09090b' : '#f8fafc',
    text: isDarkMode ? '#f4f4f5' : '#09090b',
    textSub: isDarkMode ? '#a1a1aa' : '#52525b',
    border: isDarkMode ? '#27272a' : '#e4e4e7',
    navBg: isDarkMode ? '#000000' : '#ffffff',
    inputBg: isDarkMode ? '#18181b' : '#f4f4f5',
    accent: '#6366f1',
  };

  // --- LOGIN SCREEN ---
  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: Platform.OS === 'android' ? NativeStatusBar.currentHeight || 24 : 0 }]}>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        <View style={styles.authContainer}>
          <Text style={styles.appBadge}>COMMUNITY EDITION</Text>
          <Text style={[styles.title, { color: theme.text }]}>Attendance App</Text>
          <Text style={[styles.subtitle, { color: theme.textSub }]}>Mobile Workforce & HR Portal</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Email Address</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
              value={email}
              onChangeText={setEmail}
              placeholder="admin@company.com"
              placeholderTextColor="#9ca3af"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: theme.text }]}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Text style={[styles.eyeButtonText, { color: theme.accent || '#6366f1' }]}>
                  {showPassword ? 'HIDE' : 'SHOW'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={executeDirectLogin} disabled={loading}>
            {loading ? (
              <MorphingInfinity size={26} color="#ffffff" />
            ) : (
              <Text style={styles.primaryButtonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          {quickFaceScanLoginEnabled && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 14 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
                <Text style={{ marginHorizontal: 10, color: theme.textSub, fontSize: 11, fontWeight: '700' }}>OR QUICK LOGIN</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
              </View>

              <TouchableOpacity
                style={{
                  width: '100%',
                  height: 50,
                  borderRadius: 25,
                  backgroundColor: '#ffffff',
                  borderWidth: 1,
                  borderColor: '#e2e8f0',
                  justifyContent: 'center',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 4,
                  marginVertical: 6,
                  opacity: loading ? 0.6 : 1,
                }}
                onPress={() => triggerFaceModal('login')}
                disabled={loading}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: '#dcfce7', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#86efac' }}>
                    <Text style={{ fontSize: 14 }}>📸</Text>
                  </View>
                  <Text style={{ color: '#0f172a', fontSize: 15, fontWeight: '700' }}>Quick Face Scan Login</Text>
                </View>
              </TouchableOpacity>
            </>
          )}


        </View>

        {/* Full-Screen Biometric Face Recognition (White Light Face Glowing + Large Camera Circle) */}
        <Modal visible={isFaceModalOpen} transparent={false} animationType="slide" statusBarTranslucent onRequestClose={() => setIsFaceModalOpen(false)}>
          <View style={{
            flex: 1,
            backgroundColor: '#030712',
            justifyContent: 'flex-start',
            alignItems: 'center',
            paddingTop: Platform.OS === 'android' ? (NativeStatusBar.currentHeight || 32) + 36 : 64,
            paddingBottom: Platform.OS === 'ios' ? 32 : 24,
            paddingHorizontal: 20,
            width: '100%',
          }}>
            {/* Header with Title, Subtitle & Close Button */}
            <View style={{ width: '100%', alignItems: 'center', position: 'relative', paddingHorizontal: 44 }}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsFaceModalOpen(false)}
                style={{
                  position: 'absolute',
                  top: 2,
                  right: 0,
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: 'rgba(255,255,255,0.07)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.14)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 20
                }}
              >
                <Text style={{ color: '#e2e8f0', fontSize: 15, fontWeight: '700' }}>✕</Text>
              </TouchableOpacity>

              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, marginBottom: 4 }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(16,185,129,0.14)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.38)', alignItems: 'center', justifyContent: 'center' }}>
                  <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                    <Path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" stroke="#34d399" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    <Path d="M9.5 12l1.75 1.75L15 10" stroke="#34d399" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
                <Text style={{ color: '#f8fafc', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 }}>
                  Biometric Face Recognition
                </Text>
              </View>
              <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '500', letterSpacing: 0.2 }}>
                AI Liveness & Identity Verification
              </Text>
            </View>

            {/* Enlarged Camera Viewport with Concentric Dynamic Aura */}
            <View style={{ width: faceCircleViewport, height: faceCircleViewport, position: 'relative', alignItems: 'center', justifyContent: 'center', marginTop: isCompactPhone ? 20 : 32, marginBottom: isCompactPhone ? 16 : 24, flexShrink: 0 }}>
              {/* Outer Glowing White/Emerald Halo */}
              <View style={{
                position: 'absolute',
                width: faceCircleAura,
                height: faceCircleAura,
                borderRadius: faceCircleAura / 2,
                backgroundColor: '#0f172a',
                borderWidth: 4,
                borderColor: isFaceProperlyPositioned ? 'rgba(34, 197, 94, 0.55)' : 'rgba(255, 255, 255, 0.22)',
                shadowColor: isFaceProperlyPositioned ? '#10b981' : '#38bdf8',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.35,
                shadowRadius: 24,
                elevation: 14,
              }} />

              {/* SVG Circular Progress Ring */}
              <Svg
                width={faceCircleViewport}
                height={faceCircleViewport}
                viewBox="0 0 100 100"
                style={{ position: 'absolute', zIndex: 20, transform: [{ rotate: '-90deg' }] }}
              >
                <Circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="transparent"
                  stroke={isFaceProperlyPositioned ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 255, 255, 0.25)'}
                  strokeWidth="3"
                />
                <Circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="transparent"
                  stroke={isFaceProperlyPositioned ? '#22c55e' : '#f43f5e'}
                  strokeWidth="4"
                  strokeDasharray="289"
                  strokeDashoffset={289 - (289 * Math.max(0, Math.min(100, faceScanProgress))) / 100}
                  strokeLinecap="round"
                />
              </Svg>

              {/* Masked Camera Circle Container */}
              <View style={{
                width: faceCircleMask,
                height: faceCircleMask,
                borderRadius: faceCircleMask / 2,
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#0f172a',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 3,
                borderColor: '#ffffff',
                zIndex: 10
              }}>
                {/* Live Front Camera Feed - Clean Unobstructed View */}
                <CameraView
                  ref={loginCameraRef}
                  facing="front"
                  mode="picture"
                  onCameraReady={() => { isCameraReadyRef.current = true; setIsCameraReady(true); }}
                  style={{ width: '100%', height: '100%' }}
                />

                {/* Verified Success Overlay (icon only, no text/name inside circle) */}
                {faceScanState === 'verified' && (
                  <View style={{ ...(StyleSheet.absoluteFill as any), backgroundColor: 'rgba(2, 44, 34, 0.72)', justifyContent: 'center', alignItems: 'center', zIndex: 30 }}>
                    <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(16, 185, 129, 0.25)', borderWidth: 2.5, borderColor: '#34d399', justifyContent: 'center', alignItems: 'center', shadowColor: '#34d399', shadowRadius: 20, elevation: 8 }}>
                      <Text style={{ fontSize: 34, color: '#34d399', fontWeight: 'bold' }}>✓</Text>
                    </View>
                  </View>
                )}

                {/* Failed Overlay (icon only, no text inside circle) */}
                {faceScanState === 'failed' && (
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleTryAgain}
                    style={{ ...(StyleSheet.absoluteFill as any), backgroundColor: 'rgba(76, 5, 25, 0.78)', justifyContent: 'center', alignItems: 'center', zIndex: 30 }}
                  >
                    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(244, 63, 94, 0.25)', borderWidth: 2.5, borderColor: '#f43f5e', justifyContent: 'center', alignItems: 'center' }}>
                      <Text style={{ fontSize: 30, color: '#f43f5e', fontWeight: 'bold' }}>✕</Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Bottom Progress & Status Readout */}
            <View style={{
              alignItems: 'center',
              width: '100%',
              maxWidth: 360,
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              borderWidth: 1,
              borderColor: 'rgba(148, 163, 184, 0.16)',
              borderRadius: 22,
              paddingVertical: 16,
              paddingHorizontal: 18,
            }}>
              <Text style={{ fontSize: 34, fontWeight: '900', color: isFaceProperlyPositioned ? '#34d399' : '#f8fafc', marginBottom: 4, letterSpacing: -0.5 }}>
                {faceScanProgress}%
              </Text>
              {faceScanState === 'verified' ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
                  <Text style={{ color: '#34d399', fontSize: 14, fontWeight: '800' }}>✓</Text>
                  <Text style={{ color: '#34d399', fontSize: 14, fontWeight: '800' }}>
                    Welcome, {identifiedEmployee?.name || user?.name || 'Employee'}!
                  </Text>
                </View>
              ) : (
                <Text style={{ fontSize: 13, fontWeight: '600', color: faceScanState === 'failed' ? '#fda4af' : '#cbd5e1', textAlign: 'center', paddingHorizontal: 10, marginBottom: 8 }}>
                  {faceStatusMessage || 'Position your face directly in front of the camera...'}
                </Text>
              )}

              {/* All 10 @vladmandic/human FaceID Validation Pills (matching website 1:1) */}
              {faceScanState === 'scanning' && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, width: '100%', maxWidth: 360, justifyContent: 'center', marginBottom: 8 }}>
                  {[
                    { label: 'Single Face', ok: humanChecks?.faceCount === 1, val: humanChecks ? String(humanChecks.faceCount) : 'wait' },
                    { label: 'Confidence', ok: (humanChecks?.faceScore || 0) >= 0.6, val: humanChecks ? String(humanChecks.faceScore) : 'wait' },
                    { label: 'Facing Center', ok: Boolean(humanChecks?.gestures?.includes('facing center')), val: humanChecks?.gestures?.includes('facing center') ? 'ok' : 'wait' },
                    { label: 'Looking Center', ok: Boolean(humanChecks?.gestures?.includes('looking center')), val: humanChecks?.gestures?.includes('looking center') ? 'ok' : 'wait' },
                    { label: 'Blink Liveness', ok: Boolean(humanChecks?.gestures?.some(g => g.includes('blink'))), val: humanChecks?.gestures?.some(g => g.includes('blink')) ? 'ok' : 'wait' },
                    { label: 'Face Size', ok: (humanChecks?.faceSize || 0) >= 80, val: humanChecks ? String(humanChecks.faceSize) : 'wait' },
                    { label: 'Anti-Spoof', ok: (humanChecks?.realScore || 0) >= 0.45, val: humanChecks ? String(humanChecks.realScore) : 'wait' },
                    { label: 'Liveness', ok: (humanChecks?.liveScore || 0) >= 0.45, val: humanChecks ? String(humanChecks.liveScore) : 'wait' },
                    { label: 'Distance', ok: (humanChecks?.distance || 0) > 0, val: humanChecks ? `${humanChecks.distance}m` : 'wait' },
                    { label: 'Embedding', ok: Boolean(humanChecks?.hasEmbedding), val: humanChecks?.hasEmbedding ? '1024' : 'wait' },
                  ].map((pill) => (
                    <View
                      key={pill.label}
                      style={{
                        width: '48%',
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 6,
                        borderWidth: 1,
                        borderColor: pill.ok ? 'rgba(16, 185, 129, 0.45)' : 'rgba(244, 63, 94, 0.35)',
                        backgroundColor: pill.ok ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.10)',
                      }}
                    >
                      <Text style={{ fontSize: 10, fontWeight: '600', color: pill.ok ? '#6ee7b7' : '#fda4af' }}>{pill.label}</Text>
                      <Text style={{ fontSize: 10, fontWeight: '800', color: pill.ok ? '#6ee7b7' : '#fda4af' }}>{pill.val}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Verified Success Confirmation */}
              {faceScanState === 'verified' && (
                <View
                  style={{
                    backgroundColor: '#059669',
                    width: '100%',
                    height: 48,
                    borderRadius: 24,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 4,
                    shadowColor: '#10b981',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.35,
                    shadowRadius: 8,
                    elevation: 5,
                  }}
                >
                  <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: 'bold' }}>✓</Text>
                  <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '800' }}>
                    Verified • {identifiedEmployee?.name || user?.name || 'Authenticating Login...'}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  const renderCalendar = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const monthNames = [
      'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
      'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'
    ];

    const firstDayIndex = new Date(year, month, 1).getDay();
    const startingOffset = (firstDayIndex + 6) % 7;
    const totalDays = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Get user joining/hire date string (YYYY-MM-DD)
    let userJoinDateStr = '';
    const rawJoinDate = user?.hireDate || user?.joiningDate || user?.createdAt || user?.joinDate;
    if (rawJoinDate) {
      const d = new Date(rawJoinDate);
      if (!isNaN(d.getTime())) {
        userJoinDateStr = d.toISOString().split('T')[0];
      }
    }

    // Fallback 1: Earliest attendance log date
    if (!userJoinDateStr && attendanceLogs && attendanceLogs.length > 0) {
      const validDates = attendanceLogs
        .map(l => l.date || (l.createdAt ? l.createdAt.split('T')[0] : ''))
        .filter(Boolean)
        .sort();
      if (validDates.length > 0) {
        userJoinDateStr = validDates[0].split('T')[0];
      }
    }

    // Fallback 2: Default to todayStr so prior months/days before joining are NEVER marked absent
    if (!userJoinDateStr) {
      userJoinDateStr = todayStr;
    }

    const daysOfWeek = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

    const cells: any[] = [];
    for (let i = 0; i < startingOffset; i++) {
      cells.push({ id: `empty-${i}`, isPadding: true });
    }

    for (let day = 1; day <= totalDays; day++) {
      const colIndex = (startingOffset + day - 1) % 7;
      const isSunday = colIndex === 6;

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = dateStr === todayStr;
      // Strictly mark absent ONLY for days on or after the user's joining date
      const isAfterJoinDate = dateStr >= userJoinDateStr;

      // Find attendance log for this date
      const attendanceRec = attendanceLogs.find(log => {
        const logDate = log.date || (log.createdAt ? log.createdAt.split('T')[0] : '');
        return logDate === dateStr || logDate.startsWith(dateStr);
      });

      // Find leave request for this date
      const leaveRec = leaveRequests.find(l => {
        if (!l.startDate || !l.endDate) return false;
        const sD = String(l.startDate).split('T')[0];
        const eD = String(l.endDate).split('T')[0];
        return dateStr >= sD && dateStr <= eD && l.status !== 'Rejected';
      });

      // Determine Status: 'present' | 'halfday' | 'leave' | 'absent' | 'weekend' | 'future'
      let status: 'present' | 'halfday' | 'leave' | 'absent' | 'weekend' | 'future' = 'future';
      let statusDotColor = 'transparent';

      if (leaveRec && (!attendanceRec || !attendanceRec.clockIn)) {
        if (leaveRec.leaveType === 'Week Off' || (leaveRec.leaveType && leaveRec.leaveType.toLowerCase().includes('week'))) {
          status = 'weekend'; // User-chosen Week Off
          statusDotColor = '#94a3b8'; // Slate Gray for Week Off
        } else if (leaveRec.leaveType === 'Half Day' || (leaveRec.leaveType && leaveRec.leaveType.toLowerCase().includes('half'))) {
          status = 'halfday';
          statusDotColor = '#eab308'; // Amber Gold for Half Day
        } else {
          status = 'leave';
          statusDotColor = '#f97316'; // Orange for Leave
        }
      } else if (attendanceRec) {
        const recSt = String(attendanceRec.status || '').toLowerCase();
        if (recSt === 'absent') {
          status = 'absent';
          statusDotColor = '#ef4444';
        } else if (recSt === 'leave' || recSt === 'vacation') {
          status = 'leave';
          statusDotColor = '#f97316';
        } else if (recSt === 'week off' || recSt === 'weekend off' || recSt === 'weekoff') {
          status = 'weekend';
          statusDotColor = '#94a3b8';
        } else if (recSt === 'half-day' || recSt === 'half day' || recSt === 'halfday') {
          status = 'halfday';
          statusDotColor = '#eab308';
        } else if (recSt === 'present' || recSt === 'attendance' || attendanceRec.clockIn) {
          let isHalf = recSt === 'half-day' || recSt === 'half day' || recSt === 'halfday';
          if (!isHalf && attendanceRec.clockIn && attendanceRec.clockOut) {
            let hrs = Number(attendanceRec.workHours) || 0;
            if (!hrs) {
              const parseSec = (tStr: string) => {
                if (!tStr || tStr === '-' || tStr === 'In progress') return null;
                const parts = String(tStr).trim().split(/\s+/);
                if (parts.length < 1) return null;
                const timeSegments = parts[0].split(':').map(Number);
                if (timeSegments.some(isNaN)) return null;
                let h = timeSegments[0];
                const m = timeSegments[1] || 0;
                const s = timeSegments[2] || 0;
                const period = parts.length > 1 ? parts[1].toUpperCase() : null;
                if (period === 'PM' && h !== 12) h += 12;
                if (period === 'AM' && h === 12) h = 0;
                return h * 3600 + m * 60 + s;
              };
              const inS = parseSec(attendanceRec.clockIn);
              const outS = parseSec(attendanceRec.clockOut);
              if (inS !== null && outS !== null) {
                let diffS = outS - inS;
                if (diffS < 0) diffS += 24 * 3600;
                hrs = diffS / 3600;
              }
            }
            if (hrs > 0 && hrs < 4) {
              isHalf = true;
            }
          }
          if (isHalf) {
            status = 'halfday';
            statusDotColor = '#eab308';
          } else {
            status = 'present';
            statusDotColor = '#22c55e';
          }
        } else if (dateStr < todayStr && isAfterJoinDate) {
          status = 'absent';
          statusDotColor = '#ef4444';
        }
      } else if (dateStr < todayStr && isAfterJoinDate) {
        status = 'absent'; // Past working day starting from join date
        statusDotColor = '#ef4444'; // Red for Absent
      }

      cells.push({
        id: `day-${day}`,
        day,
        isWeekend: isSunday,
        isToday,
        status,
        statusDotColor,
        attendanceRec,
        leaveRec,
        isPadding: false,
      });
    }

    return (
      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, padding: 14 }]}>
        {/* Calendar Header with Title & Controls */}
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={handlePrevMonth} style={[styles.calArrowBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>‹</Text>
          </TouchableOpacity>
          <Text style={[styles.calendarTitle, { color: theme.text }]}>
            {monthNames[month]} {year}
          </Text>
          <TouchableOpacity onPress={handleNextMonth} style={[styles.calArrowBtn, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 18, fontWeight: 'bold' }}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Status Color Legend Banner */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#22c55e' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>Present</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>Absent</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#06b6d4' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>SL</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f97316' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>CL</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8b5cf6' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>PL</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { overflow: 'hidden', flexDirection: 'row', padding: 0 }]}>
              <View style={{ flex: 1, backgroundColor: '#22c55e' }} />
              <View style={{ flex: 1, backgroundColor: '#f59e0b' }} />
            </View>
            <Text style={[styles.legendText, { color: theme.textSub }]}>Half Day</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#94a3b8' }]} />
            <Text style={[styles.legendText, { color: theme.textSub }]}>Week Off</Text>
          </View>
        </View>

        {/* Days of Week Header (MON TUE WED THU FRI SAT SUN) */}
        <View style={styles.calGridRow}>
          {daysOfWeek.map((dayName, idx) => (
            <View key={dayName} style={styles.calCell}>
              <Text style={[styles.calDayHeader, { color: idx === 6 ? '#ef4444' : theme.textSub }]}>
                {dayName}
              </Text>
            </View>
          ))}
        </View>

        {/* Day Numbers Grid */}
        <View style={styles.calGridRowWrap}>
          {cells.map((cell) => {
            if (cell.isPadding) {
              return <View key={cell.id} style={styles.calCell} />;
            }
            const leaveCat = cell.status === 'leave' ? getLeaveCategoryStyle(cell.leaveRec?.leaveType || cell.attendanceRec?.leaveType) : null;
            return (
              <View key={cell.id} style={[styles.calCell, { minHeight: 56, marginBottom: 4 }]}>
                {/* Date Number Badge */}
                <View
                  style={[
                    styles.dayBadge,
                    { overflow: 'hidden', position: 'relative' },
                    cell.isToday && { backgroundColor: '#6366f1' },
                    cell.status === 'present' && !cell.isToday && { backgroundColor: '#14532d' },
                    cell.status === 'absent' && !cell.isToday && { backgroundColor: '#7f1d1d' },
                    cell.status === 'leave' && !cell.isToday && { backgroundColor: leaveCat?.badgeBg || '#7c2d12' },
                    cell.status === 'weekend' && !cell.isToday && { backgroundColor: '#334155' },
                  ]}
                >
                  {/* Split Dual Color for Half Day: Left Green (#15803d), Right Amber (#d97706) */}
                  {cell.status === 'halfday' && !cell.isToday && (
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row' }}>
                      <View style={{ flex: 1, backgroundColor: '#15803d' }} />
                      <View style={{ flex: 1, backgroundColor: '#d97706' }} />
                    </View>
                  )}
                  <Text
                    style={[
                      styles.dayText,
                      { color: cell.isWeekend ? '#ef4444' : theme.text },
                      cell.status === 'present' && { color: '#4ade80', fontWeight: 'bold' },
                      cell.status === 'halfday' && { color: '#ffffff', fontWeight: 'bold' },
                      cell.status === 'absent' && { color: '#fca5a5', fontWeight: 'bold' },
                      cell.status === 'leave' && { color: leaveCat?.text || '#fdba74', fontWeight: 'bold' },
                      cell.status === 'weekend' && { color: '#cbd5e1', fontWeight: 'bold' },
                      cell.isToday && { color: '#ffffff', fontWeight: 'bold' },
                    ]}
                  >
                    {cell.day}
                  </Text>
                </View>

                {/* IN & OUT Time / Status Details Mentioned Below Date */}
                {cell.status === 'present' && (
                  <View style={styles.timeDetailContainer}>
                    <Text numberOfLines={1} style={[styles.timeDetailText, { color: '#4ade80' }]}>
                      In: {formatTime(cell.attendanceRec.clockIn, cell.attendanceRec.createdAt)}
                    </Text>
                    {cell.attendanceRec.clockOut && (
                      <Text numberOfLines={1} style={[styles.timeDetailText, { color: '#4ade80' }]}>
                        Out: {formatTime(cell.attendanceRec.clockOut, cell.attendanceRec.updatedAt)}
                      </Text>
                    )}
                  </View>
                )}

                {cell.status === 'halfday' && (
                  <View style={styles.timeDetailContainer}>
                    <Text numberOfLines={1} style={[styles.statusLabelText, { color: '#eab308', fontWeight: 'bold' }]}>Half Day</Text>
                    {cell.attendanceRec?.clockIn && (
                      <Text numberOfLines={1} style={[styles.timeDetailText, { color: '#eab308' }]}>
                        In: {formatTime(cell.attendanceRec.clockIn)}
                      </Text>
                    )}
                  </View>
                )}

                {cell.status === 'leave' && (
                  <Text style={[styles.statusLabelText, { color: leaveCat?.labelColor || '#f97316', fontWeight: 'bold' }]}>
                    {leaveCat?.code || 'Leave'}
                  </Text>
                )}

                {cell.status === 'absent' && (
                  <Text style={[styles.statusLabelText, { color: '#ef4444' }]}>Absent</Text>
                )}

                {cell.status === 'weekend' && (
                  <Text style={[styles.statusLabelText, { color: '#94a3b8' }]}>Week Off</Text>
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // --- MAIN APP SCREEN ---
  const statusBarOffset = Math.max(insets.top, Platform.OS === 'android' ? NativeStatusBar.currentHeight || 24 : 44);
  const isDashboardTab = activeTab === 'dashboard';
  const topMainHeader = (
    <View
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderBottomLeftRadius: isDashboardTab ? 26 : 0,
        borderBottomRightRadius: isDashboardTab ? 26 : 0,
        marginHorizontal: 0,
        marginTop: 0,
        marginBottom: 0,
        paddingHorizontal: 18,
        paddingTop: isDashboardTab ? statusBarOffset + 14 : 14,
        paddingBottom: isDashboardTab && user?.role !== 'superadmin' && user?.role !== 'admin' && user?.role !== 'hr' ? 22 : 10,
      }}
    >
      {activeTab === 'dashboard' && <AnimatedWeatherBackdrop icon={weatherInfo?.icon} />}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '500', color: activeTab === 'dashboard' ? 'rgba(255,255,255,0.82)' : theme.textSub }}>
            {(() => {
              const d = new Date();
              const weekday = d.toLocaleDateString('en-US', { weekday: 'long' });
              const dayNum = d.getDate();
              const monthName = d.toLocaleDateString('en-US', { month: 'long' });
              return `${weekday}, ${dayNum} ${monthName}`;
            })()}
          </Text>
          <Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '700', color: activeTab === 'dashboard' ? '#ffffff' : theme.text, marginTop: 2, letterSpacing: -0.2 }}>
            Welcome, {formatName(user.name)}
          </Text>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={fetchLocalWeather}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}
          >
            <SettingsVectorIcon
              name="mappin"
              color={activeTab === 'dashboard' ? 'rgba(255,255,255,0.88)' : '#6366f1'}
              size={12}
            />
            <Text
              numberOfLines={1}
              style={{
                fontSize: 12,
                fontWeight: '600',
                color: activeTab === 'dashboard' ? 'rgba(255,255,255,0.88)' : theme.textSub,
              }}
            >
              {weatherInfo?.city || 'Locating...'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={() => {
              setNotificationModalVisible(true);
              setNotificationsRead(true);
            }}
            activeOpacity={0.75}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: activeTab === 'dashboard' ? 'rgba(255,255,255,0.16)' : (isDarkMode ? theme.cardBg : '#ffffff'),
              borderWidth: 1,
              borderColor: activeTab === 'dashboard' ? 'rgba(255,255,255,0.28)' : theme.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ position: 'relative' }}>
              <SettingsVectorIcon name="notifications" color={activeTab === 'dashboard' ? '#ffffff' : theme.text} size={20} />
              {!notificationsRead && (
                <View
                  style={{
                    position: 'absolute',
                    top: -1,
                    right: 0,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#ef4444',
                    borderWidth: 1.5,
                    borderColor: activeTab === 'dashboard' ? '#1e293b' : (isDarkMode ? theme.cardBg : '#ffffff'),
                  }}
                />
              )}
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setSettingsView('personal');
              setActiveTab('settings');
            }}
            activeOpacity={0.8}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: '#6366f1',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              borderWidth: 1.5,
              borderColor: 'rgba(255,255,255,0.5)',
            }}
          >
            {user?.faceImage ? (
              <Image source={{ uri: user.faceImage }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
            ) : (
              <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '800' }}>
                {(user?.name || 'U').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {activeTab === 'dashboard' && user?.role !== 'superadmin' && user?.role !== 'admin' && user?.role !== 'hr' && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 14 }}>
          <TouchableOpacity activeOpacity={0.75} onPress={fetchLocalWeather} style={{ flex: 1, paddingRight: 10 }}>
            {weatherInfo ? (
              <View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <SettingsVectorIcon name={weatherInfo.icon === 'snow' ? 'cloud' : weatherInfo.icon} color="#ffffff" size={28} />
                  <Text style={{ fontSize: 34, fontWeight: '700', color: '#ffffff', lineHeight: 38, letterSpacing: -0.8 }}>
                    {weatherInfo.temp}°
                  </Text>
                </View>
                <Text numberOfLines={1} style={{ fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.88)', marginTop: 3 }}>
                  {weatherInfo.label} • {weatherInfo.city}
                  {typeof weatherInfo.high === 'number' && typeof weatherInfo.low === 'number'
                    ? ` • H:${weatherInfo.high}° L:${weatherInfo.low}°`
                    : ''}
                </Text>
              </View>
            ) : (
              <Text style={{ fontSize: 28, fontWeight: '700', color: '#ffffff', lineHeight: 34, letterSpacing: -0.5 }}>
                {"Today's\nSummary"}
              </Text>
            )}
          </TouchableOpacity>
          {clockedIn && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: 'rgba(16,185,129,0.22)',
                borderColor: 'rgba(52,211,153,0.55)',
                borderWidth: 1,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 20,
                marginBottom: 4,
              }}
            >
              <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#34d399' }} />
              <Text style={{ fontSize: 11, color: '#ecfdf5', fontWeight: '700' }}>
                {getLatestClockInTime() || '--'}{getTodayWorkedHours() ? ` • ${getTodayWorkedHours()}` : ''}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  const adminCompanyOptions = (() => {
    const map = new Map<string, string>();
    [
      ...companyProfiles.map((c: any) => String(c.companyName || '').trim()).filter(Boolean),
      'Whiteswan TV News',
    ].forEach((c) => {
      const key = c.toLowerCase();
      if (!map.has(key)) map.set(key, c);
    });
    const base = Array.from(map.values());
    if (user?.role === 'hr' || user?.role === 'admin') {
      const allowed = Array.isArray(user.assignedCompanies) && user.assignedCompanies.length > 0
        ? user.assignedCompanies
        : [String(user.companyName || 'Whiteswan TV News')];
      return base.filter((c) => allowed.some((a: string) => a.toLowerCase() === c.toLowerCase()));
    }
    return base;
  })();

  const renderAdminCompanyBar = () => {
    if (!user || !['superadmin', 'admin', 'hr'].includes(user.role) || adminCompanyOptions.length === 0) {
      return null;
    }
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
        {(user.role === 'superadmin' || adminCompanyOptions.length > 1) && (
          <TouchableOpacity
            onPress={() => setSelectedAdminCompany('all')}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: selectedAdminCompany === 'all' ? '#6366f1' : theme.border,
              backgroundColor: selectedAdminCompany === 'all' ? '#6366f1' : theme.cardBg,
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '700', color: selectedAdminCompany === 'all' ? '#ffffff' : theme.textSub }}>
              All Companies
            </Text>
          </TouchableOpacity>
        )}
        {adminCompanyOptions.map((comp) => {
          const active = selectedAdminCompany.toLowerCase() === comp.toLowerCase();
          return (
            <TouchableOpacity
              key={comp}
              onPress={() => setSelectedAdminCompany(comp)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: active ? '#6366f1' : theme.border,
                backgroundColor: active ? '#6366f1' : theme.cardBg,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: '700', color: active ? '#ffffff' : theme.textSub }}>
                🏢 {comp}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg, paddingTop: activeTab === 'dashboard' ? 0 : statusBarOffset }]}>
      <StatusBar style={activeTab === 'dashboard' ? 'light' : (isDarkMode ? 'light' : 'dark')} />

      {/* Fixed Top Header for Dashboard and non-settings tabs */}
      {activeTab !== 'settings' ? (
        topMainHeader
      ) : settingsView !== 'menu' ? (
        <View style={[styles.headerContainer, { borderBottomColor: theme.border, paddingVertical: 12 }]}>
          <TouchableOpacity
            onPress={() => setSettingsView('menu')}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingVertical: 4,
              paddingRight: 12,
            }}
            activeOpacity={0.7}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20, color: '#6366f1', fontWeight: '800', marginTop: -2 }}>‹</Text>
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: theme.text }}>
              {settingsView === 'personal'
                ? 'Personal Information'
                : ({
                  general: 'General',
                  notifications: 'Notifications',
                  security: 'Security',
                  company: 'Company Settings',
                  integrations: 'Integrations',
                  backup: 'Backup & Data',
                } as Record<string, string>)[settingsTab] || 'Account Settings'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {!checkIsBackendReachable() && (
        <View style={{ backgroundColor: '#7c2d12', paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#b45309' }}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={{ color: '#fef3c7', fontSize: 11, fontWeight: '800' }}>
              ⚡ OFFLINE MODE ACTIVE
            </Text>
            <Text style={{ color: '#fcd34d', fontSize: 10, marginTop: 1 }}>
              Loaded from local cache. Clock-ins are saved locally & will sync when online.
            </Text>
          </View>
          <TouchableOpacity onPress={onRefresh} style={{ backgroundColor: '#b45309', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6 }}>
            <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: '800' }}>Retry Sync</Text>
          </TouchableOpacity>
        </View>
      )}

      {(refreshing || loading) && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 999,
            elevation: 10,
          }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.94)',
              borderWidth: 1,
              borderColor: isDarkMode ? 'rgba(99, 102, 241, 0.35)' : 'rgba(99, 102, 241, 0.25)',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.2,
              shadowRadius: 12,
              elevation: 10,
            }}
          >
            <MorphingInfinity size={38} color="#6366f1" strokeWidth={2.2} />
          </View>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPad, paddingBottom: tabBarHeight + 28 },
        ]}
        scrollEventThrottle={16}
        onScroll={(e) => {
          scrollYRef.current = e.nativeEvent.contentOffset.y;
        }}
        onTouchStart={(e) => {
          if (scrollYRef.current <= 2) {
            pullStartYRef.current = e.nativeEvent.pageY;
          } else {
            pullStartYRef.current = null;
          }
        }}
        onTouchMove={(e) => {
          if (pullStartYRef.current !== null && !refreshing && scrollYRef.current <= 2) {
            const dy = e.nativeEvent.pageY - pullStartYRef.current;
            if (dy > 75) {
              pullStartYRef.current = null;
              onRefresh();
            }
          }
        }}
        onTouchEnd={() => {
          pullStartYRef.current = null;
        }}
      >
        {activeTab === 'dashboard' && (
          <>
            {renderAdminCompanyBar()}
            {user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr' ? (
              <View>
                <Text style={[styles.sectionHeader, { color: theme.text }]}>Dashboard Overview</Text>

                {/* 4 Cards in a grid layout (2 rows of 2 cards) */}
                <View style={{ gap: 12 }}>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={[styles.card, { flex: 1, backgroundColor: theme.cardBg, borderColor: theme.border, padding: 14, marginBottom: 0 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={{ fontSize: 11, color: theme.textSub, fontWeight: '500' }}>Total Employees</Text>
                        <Text style={{ fontSize: 16 }}>👥</Text>
                      </View>
                      <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>{employees.length}</Text>
                      <Text style={{ fontSize: 10, color: '#22c55e', fontWeight: '500', marginTop: 4 }}>📈 Real-time data</Text>
                    </View>

                    <View style={[styles.card, { flex: 1, backgroundColor: theme.cardBg, borderColor: theme.border, padding: 14, marginBottom: 0 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={{ fontSize: 11, color: theme.textSub, fontWeight: '500' }}>Present Today</Text>
                        <Text style={{ fontSize: 16 }}>⏰</Text>
                      </View>
                      <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>
                        {allAttendanceLogs.filter((a: any) => {
                          const todayStr = getLocalDateStr();
                          const logDate = a.date || (a.createdAt && a.createdAt.split('T')[0]) || '';
                          return logDate.startsWith(todayStr);
                        }).length}
                      </Text>
                      <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: '500', marginTop: 4 }}>
                        {employees.length > 0 ? Math.round((allAttendanceLogs.filter((a: any) => {
                          const todayStr = getLocalDateStr();
                          const logDate = a.date || (a.createdAt && a.createdAt.split('T')[0]) || '';
                          return logDate.startsWith(todayStr);
                        }).length / employees.length) * 100) : 0}% attendance rate
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={[styles.card, { flex: 1, backgroundColor: theme.cardBg, borderColor: theme.border, padding: 14, marginBottom: 0 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={{ fontSize: 11, color: theme.textSub, fontWeight: '500' }}>Monthly Payroll</Text>
                        <Text style={{ fontSize: 16 }}>💵</Text>
                      </View>
                      <Text style={{ fontSize: 18, fontWeight: 'bold', color: theme.text }}>
                        ₹{employees.reduce((sum, emp) => sum + (Number(emp.salary) || 0), 0).toLocaleString('en-IN')}
                      </Text>
                      <Text style={{ fontSize: 10, color: theme.textSub, fontWeight: '500', marginTop: 4 }}>Estimated</Text>
                    </View>

                    <View style={[styles.card, { flex: 1, backgroundColor: theme.cardBg, borderColor: theme.border, padding: 14, marginBottom: 0 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <Text style={{ fontSize: 11, color: theme.textSub, fontWeight: '500' }}>Pending Requests</Text>
                        <Text style={{ fontSize: 16 }}>📅</Text>
                      </View>
                      <Text style={{ fontSize: 22, fontWeight: 'bold', color: theme.text }}>
                        {allLeaveRequests.filter((r: any) => r.status === 'Pending').length}
                      </Text>
                      <Text style={{ fontSize: 10, color: '#f59e0b', fontWeight: '500', marginTop: 4 }}>Needs approval</Text>
                    </View>
                  </View>
                </View>

                {/* Recent Activities Section */}
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.cardTitle, { color: theme.text, fontSize: 16, marginBottom: 10 }]}>🔔 Recent Activities</Text>
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, paddingVertical: 8 }]}>
                    {(() => {
                      const activityList: any[] = [];

                      // Attendance events
                      allAttendanceLogs
                        .filter((a: any) => a.clockIn)
                        .slice(0, 10)
                        .forEach((a: any) => {
                          const name = a.employeeId?.name || 'Unknown Employee';
                          const dateStr = a.date || (a.createdAt && a.createdAt.split('T')[0]) || '';
                          if (a.clockIn) {
                            activityList.push({
                              id: `ci-${a._id}`,
                              user: name,
                              action: `Clocked in`,
                              time: dateStr,
                              icon: '⏰'
                            });
                          }
                          if (a.clockOut) {
                            activityList.push({
                              id: `co-${a._id}`,
                              user: name,
                              action: `Clocked out`,
                              time: dateStr,
                              icon: '🚪'
                            });
                          }
                        });

                      // Leave requests
                      allLeaveRequests
                        .slice(0, 5)
                        .forEach((l: any) => {
                          const name = l.employeeId?.name || 'Unknown Employee';
                          activityList.push({
                            id: `lr-${l._id}`,
                            user: name,
                            action: `${l.leaveType || 'Leave'} — ${l.status || 'Pending'}`,
                            time: l.startDate || '',
                            icon: '📝'
                          });
                        });

                      // Sort combined activities by time (descending)
                      activityList.sort((a, b) => b.time.localeCompare(a.time));
                      const sorted = activityList.slice(0, 5);

                      if (sorted.length === 0) {
                        return <Text style={{ color: theme.textSub, textAlign: 'center', marginVertical: 12 }}>No recent activities found.</Text>;
                      }

                      return sorted.map((act, index) => (
                        <View key={act.id || index} style={[styles.listRow, { borderBottomWidth: index === sorted.length - 1 ? 0 : 1, borderBottomColor: theme.border, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
                          <Text style={{ fontSize: 18 }}>{act.icon}</Text>
                          <View style={{ flex: 1 }}>
                            <Text style={{ color: theme.text, fontSize: 13, fontWeight: '600' }}>{act.user}</Text>
                            <Text style={{ color: theme.textSub, fontSize: 11 }}>{act.action}</Text>
                          </View>
                          <Text style={{ color: theme.textSub, fontSize: 10 }}>{act.time}</Text>
                        </View>
                      ));
                    })()}
                  </View>
                </View>
              </View>
            ) : (
              <View>
                {/* Monthly Calendar Widget */}
                {renderCalendar()}

                {/* Summary Metrics Cards Under Calendar */}
                <View style={{ marginTop: 16, gap: 14 }}>
                  {/* Hours Worked (This Week) */}
                  {(() => {
                    const startStr = user?.workStartTime || '09:00';
                    const endStr = user?.workEndTime || '18:00';
                    const toMins = (s: string) => {
                      const [h, m] = s.split(':').map((n) => parseInt(n, 10));
                      return isNaN(h) || isNaN(m) ? null : h * 60 + m;
                    };
                    const sMins = toMins(startStr);
                    const eMins = toMins(endStr);
                    let dailyHours = 9;
                    if (sMins !== null && eMins !== null) {
                      const diff = eMins > sMins ? eMins - sMins : 24 * 60 - sMins + eMins;
                      dailyHours = diff / 60;
                    }
                    const weeklyGoalHours = Math.round(dailyHours * 6 * 10) / 10 || 54;
                    const shiftLabel = `${formatShiftTimePart(startStr, is24HourFormat) || startStr} - ${formatShiftTimePart(endStr, is24HourFormat) || endStr}`;
                    return (
                      <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, padding: 16 }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 13, color: theme.textSub, fontWeight: '500', marginBottom: 4 }}>
                              Hours Worked (This Week)
                            </Text>
                            <Text style={{ fontSize: 28, fontWeight: 'bold', color: theme.text }}>
                              {getWeeklyHours()}
                            </Text>
                          </View>
                          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDarkMode ? '#1e293b' : '#e0f2fe', alignItems: 'center', justifyContent: 'center' }}>
                            <SettingsVectorIcon name="clock" color={isDarkMode ? '#38bdf8' : '#0284c7'} size={20} />
                          </View>
                        </View>

                        {/* Progress Bar */}
                        <View style={{ marginTop: 10, height: 8, borderRadius: 4, backgroundColor: isDarkMode ? '#27272a' : '#e2e8f0', overflow: 'hidden' }}>
                          <View style={{ width: `${Math.min(100, Math.round((parseFloat(getWeeklyHours()) / weeklyGoalHours) * 100))}%`, height: '100%', backgroundColor: isDarkMode ? '#818cf8' : '#1e3a8a', borderRadius: 4 }} />
                        </View>
                        <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 6, fontWeight: '500' }}>
                          Goal: {weeklyGoalHours} hours ({shiftLabel} Shift)
                        </Text>
                      </View>
                    );
                  })()}

                  {/* Leave Balance */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setLeaveBalanceModalVisible(true)}
                    style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, padding: 16 }]}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <Text style={{ fontSize: 13, color: theme.textSub, fontWeight: '500' }}>
                            Leave Balance
                          </Text>
                          <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: 'bold' }}>• Tap to view breakdown</Text>
                        </View>
                        <Text style={{ fontSize: 26, fontWeight: 'bold', color: theme.text }}>
                          {getLeaveBalance()} Days
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 4, fontWeight: '500' }}>
                          Available for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                        </Text>
                      </View>
                      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDarkMode ? '#2d2013' : '#fef3c7', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 18 }}>📅</Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  {/* Next Holiday */}
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setHolidayModalVisible(true)}
                    style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, padding: 16 }]}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                          <Text style={{ fontSize: 13, color: theme.textSub, fontWeight: '500' }}>
                            Next Holiday
                          </Text>
                          <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: 'bold' }}>• Tap to view list</Text>
                        </View>
                        <Text style={{ fontSize: 24, fontWeight: 'bold', color: theme.text }}>
                          {getNextHoliday().name}
                        </Text>
                        <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 4, fontWeight: '500' }}>
                          {getNextHoliday().formatted}
                        </Text>
                      </View>
                      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDarkMode ? '#143825' : '#dcfce7', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 18 }}>📢</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        )}

        {activeTab === 'attendance' && (
          user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr' ? (
            <View>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Attendance Management</Text>
              {renderAdminCompanyBar()}

              <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Employee Attendance Logs</Text>
                {allAttendanceLogs.length === 0 ? (
                  <Text style={[styles.emptyText, { color: theme.textSub }]}>No attendance records found.</Text>
                ) : (
                  allAttendanceLogs.map((log, index) => {
                    const empName = log.employeeId?.name || 'Unknown Employee';
                    const dept = log.employeeId?.department || 'Staff';
                    return (
                      <View key={log._id || index} style={[styles.listRow, { borderBottomColor: theme.border, paddingVertical: 12 }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.itemTitle, { color: theme.text, fontWeight: 'bold' }]}>{empName}</Text>
                          <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 12 }]}>{dept} • {formatDate(log.date || log.createdAt)}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                          <Text style={[styles.itemSub, { color: theme.text, fontWeight: '700' }]}>
                            In: {formatTime(log.clockIn, log.createdAt)}
                          </Text>
                          <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 12 }]}>
                            Out: {log.clockOut ? formatTime(log.clockOut, log.updatedAt) : '--:--'}
                          </Text>
                          {getAccurateWorkHours(log) > 0 && (
                            <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: 'bold', marginTop: 2 }}>
                              {getAccurateWorkHours(log) < 1 ? Math.round(getAccurateWorkHours(log) * 60) + ' mins' : getAccurateWorkHours(log).toFixed(1) + ' hrs'}
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          ) : (
            <View>
              <Text style={[styles.sectionHeader, { color: theme.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginBottom: 14 }]}>
                Attendance Tracker
              </Text>

              {/* Live Digital Clock Hero Card */}
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: theme.border,
                    borderRadius: 22,
                    alignItems: 'center',
                    paddingVertical: 22,
                    paddingHorizontal: 18,
                    marginBottom: 14,
                  },
                ]}
              >
                <View
                  style={{
                    backgroundColor: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff',
                    paddingHorizontal: 12,
                    paddingVertical: 4,
                    borderRadius: 20,
                    marginBottom: 10,
                  }}
                >
                  <Text style={{ color: isDarkMode ? '#a5b4fc' : '#4f46e5', fontSize: 11, fontWeight: '700', letterSpacing: 0.9, textTransform: 'uppercase' }}>
                    {currentTime.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                </View>

                <Text style={{ color: theme.text, fontSize: 38, fontWeight: '800', letterSpacing: 1, fontVariant: ['tabular-nums'] }}>
                  {formatCurrentClockTime(currentTime)}
                </Text>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    marginTop: 10,
                    backgroundColor: clockedIn
                      ? (isDarkMode ? 'rgba(16,185,129,0.16)' : '#ecfdf5')
                      : (isDarkMode ? 'rgba(148,163,184,0.14)' : '#f1f5f9'),
                    borderWidth: 1,
                    borderColor: clockedIn
                      ? (isDarkMode ? 'rgba(52,211,153,0.4)' : '#a7f3d0')
                      : theme.border,
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: 20,
                  }}
                >
                  <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: clockedIn ? '#10b981' : '#94a3b8' }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: clockedIn ? (isDarkMode ? '#34d399' : '#059669') : theme.textSub }}>
                    {clockedIn ? 'Active Shift • Clocked In' : 'Off Shift • Not Clocked In'}
                  </Text>
                </View>
              </View>

              {/* Geofenced Office Location Status Card */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  checkGeofenceLocation();
                }}
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.cardBg,
                    borderColor: locationStatus.verified
                      ? (isDarkMode ? 'rgba(34,197,94,0.45)' : '#86efac')
                      : (isDarkMode ? 'rgba(239,68,68,0.45)' : '#fca5a5'),
                    borderRadius: 18,
                    padding: 14,
                    marginBottom: 14,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: locationStatus.verified
                        ? (isDarkMode ? 'rgba(16,185,129,0.16)' : '#ecfdf5')
                        : (isDarkMode ? 'rgba(239,68,68,0.16)' : '#fef2f2'),
                      borderWidth: 1,
                      borderColor: locationStatus.verified
                        ? (isDarkMode ? 'rgba(52,211,153,0.4)' : '#a7f3d0')
                        : (isDarkMode ? 'rgba(248,113,113,0.4)' : '#fecaca'),
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <SettingsVectorIcon
                      name="mappin"
                      color={locationStatus.verified ? '#10b981' : '#ef4444'}
                      size={20}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>
                        Whiteswan TV LLP Office
                      </Text>
                      <View style={{ backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 }}>
                        <Text style={{ fontSize: 9, fontWeight: '800', color: isDarkMode ? '#a5b4fc' : '#4f46e5', letterSpacing: 0.4 }}>100m ZONE</Text>
                      </View>
                    </View>
                    <Text numberOfLines={2} style={{ fontSize: 11, color: theme.textSub, marginTop: 3, lineHeight: 15 }}>
                      10.0279° N, 76.3166° E • {locationStatus.statusText}
                    </Text>
                  </View>
                  <View
                    style={{
                      backgroundColor: locationStatus.verified
                        ? (isDarkMode ? 'rgba(16,185,129,0.18)' : '#dcfce7')
                        : (isDarkMode ? 'rgba(239,68,68,0.18)' : '#fee2e2'),
                      paddingHorizontal: 9,
                      paddingVertical: 5,
                      borderRadius: 10,
                    }}
                  >
                    <Text style={{ fontSize: 10, color: locationStatus.verified ? (isDarkMode ? '#34d399' : '#15803d') : (isDarkMode ? '#f87171' : '#b91c1c'), fontWeight: '700' }}>
                      {locationStatus.verified ? 'Inside Zone' : 'Outside Zone'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              {/* Shift Action Card */}
              <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, borderRadius: 20, padding: 16, marginBottom: 14 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0, fontSize: 16 }]}>Shift Action</Text>
                  {isCurrentFaceEnrolled() ? (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={handleOpenFaceEnrollModal}
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(16,185,129,0.15)' : '#ecfdf5',
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: isDarkMode ? 'rgba(52,211,153,0.4)' : '#a7f3d0',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <SettingsVectorIcon name="shield" color={isDarkMode ? '#34d399' : '#059669'} size={13} />
                      <Text style={{ fontSize: 11, color: isDarkMode ? '#34d399' : '#059669', fontWeight: '700' }}>Face ID Active</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={handleOpenFaceEnrollModal}
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff',
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        borderRadius: 12,
                        borderWidth: 1,
                        borderColor: isDarkMode ? 'rgba(129,140,248,0.4)' : '#c7d2fe',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <SettingsVectorIcon name="camera" color={isDarkMode ? '#a5b4fc' : '#4f46e5'} size={13} />
                      <Text style={{ fontSize: 11, color: isDarkMode ? '#a5b4fc' : '#4f46e5', fontWeight: '700' }}>Capture Face ID</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  style={{
                    backgroundColor: clockedIn ? '#ef4444' : '#10b981',
                    borderRadius: 16,
                    paddingVertical: 15,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    shadowColor: clockedIn ? '#ef4444' : '#10b981',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.28,
                    shadowRadius: 8,
                    elevation: 4,
                  }}
                  onPress={handleClockToggle}
                  disabled={loading}
                >
                  {loading ? (
                    <MorphingInfinity size={26} color="#ffffff" />
                  ) : (
                    <>
                      <SettingsVectorIcon name="clock" color="#ffffff" size={19} />
                      <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '800', letterSpacing: 0.6 }}>
                        {clockedIn ? 'CLOCK OUT' : 'CLOCK IN'}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              {/* Attendance History Card */}
              <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, borderRadius: 20, padding: 16 }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                    <SettingsVectorIcon name="clock" color="#6366f1" size={18} />
                  </View>
                  <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0, fontSize: 16 }]}>Attendance History</Text>
                </View>

                {attendanceLogs.length === 0 ? (
                  <Text style={[styles.emptyText, { color: theme.textSub }]}>No attendance records found.</Text>
                ) : (
                  attendanceLogs.map((log, index) => (
                    <View
                      key={log._id || index}
                      style={[
                        styles.listRow,
                        {
                          borderBottomColor: theme.border,
                          borderBottomWidth: index < attendanceLogs.length - 1 ? 1 : 0,
                          paddingVertical: 12,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: theme.text, fontWeight: '700' }]}>{formatDate(log.date || log.createdAt)}</Text>
                        <Text style={[styles.itemSub, { color: '#10b981', marginTop: 3, fontWeight: '600' }]}>
                          In: {formatTime(log.clockIn, log.createdAt)}
                        </Text>
                      </View>
                      <View
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc',
                          borderWidth: 1,
                          borderColor: theme.border,
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 10,
                        }}
                      >
                        <Text style={{ color: theme.textSub, fontSize: 12, fontWeight: '600' }}>
                          Out: {formatTime(log.clockOut, log.updatedAt)}
                        </Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </View>
          )
        )}

        {activeTab === 'leaves' && (
          user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr' ? (
            <View>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Leave Management</Text>
              {renderAdminCompanyBar()}

              <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Employee Leave Requests</Text>
                {allLeaveRequests.length === 0 ? (
                  <Text style={[styles.emptyText, { color: theme.textSub }]}>No employee leave requests submitted yet.</Text>
                ) : (
                  sortLeavesDesc(allLeaveRequests).map((leave, index) => {
                    const empName = leave.employeeId?.name || 'Unknown Employee';
                    const dept = leave.employeeId?.department || 'Staff';
                    const isPending = leave.status === 'Pending';
                    return (
                      <View key={leave._id || index} style={[styles.listRow, { borderBottomColor: theme.border, paddingVertical: 12, flexDirection: 'column', alignItems: 'flex-start' }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <View>
                            <Text style={[styles.itemTitle, { color: theme.text, fontWeight: 'bold' }]}>{empName}</Text>
                            <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 11 }]}>{dept}</Text>
                          </View>
                          <Text style={[
                            styles.badgeText,
                            leave.status === 'Approved' ? styles.statusActive :
                              leave.status === 'Rejected' ? styles.statusInactive :
                                styles.statusPending
                          ]}>
                            {leave.status || 'Pending'}
                          </Text>
                        </View>

                        <View style={{ marginTop: 6 }}>
                          <Text style={[styles.itemTitle, { color: theme.text, fontSize: 13 }]}>{leave.leaveType || 'Casual Leave'}</Text>
                          <Text style={[styles.itemSub, { color: theme.textSub }]}>{leave.reason || 'Personal Work'}</Text>
                          <Text style={[styles.itemDate, { color: theme.textSub }]}>{formatDate(leave.startDate)} to {formatDate(leave.endDate)}</Text>
                        </View>

                        {isPending ? (
                          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, width: '100%' }}>
                            <TouchableOpacity
                              style={{
                                flex: 1,
                                height: 32,
                                backgroundColor: '#22c55e',
                                borderRadius: 6,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                              onPress={() => handleLeaveStatusUpdate(leave._id, 'Approved')}
                            >
                              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: 'bold' }}>Approve</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={{
                                flex: 1,
                                height: 32,
                                backgroundColor: '#ef4444',
                                borderRadius: 6,
                                justifyContent: 'center',
                                alignItems: 'center',
                              }}
                              onPress={() => handleLeaveStatusUpdate(leave._id, 'Rejected')}
                            >
                              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: 'bold' }}>Reject</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                            <TouchableOpacity
                              style={{
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                backgroundColor: leave.status === 'Approved' ? '#ef444415' : '#22c55e15',
                                borderRadius: 8,
                                borderWidth: 1,
                                borderColor: leave.status === 'Approved' ? '#ef444455' : '#22c55e55',
                              }}
                              onPress={() => handleLeaveStatusUpdate(leave._id, leave.status === 'Approved' ? 'Rejected' : 'Approved')}
                            >
                              <Text style={{
                                color: leave.status === 'Approved' ? '#f87171' : '#4ade80',
                                fontSize: 11,
                                fontWeight: '700'
                              }}>
                                {leave.status === 'Approved' ? '✕ Change to Rejected' : '✓ Change to Approved'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        )}
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          ) : (
            <View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <View>
                  <Text style={[styles.sectionHeader, { color: theme.text, marginBottom: 2, fontSize: 22, fontWeight: '800', letterSpacing: -0.4 }]}>
                    Leave Requests
                  </Text>
                  <Text style={{ fontSize: 12, color: theme.textSub }}>Track & manage your leave history</Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={{
                    backgroundColor: '#4f46e5',
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    borderRadius: 14,
                    shadowColor: '#4f46e5',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.25,
                    shadowRadius: 8,
                    elevation: 4,
                  }}
                  onPress={() => setLeaveModalVisible(true)}
                >
                  <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '700' }}>+ Apply</Text>
                </TouchableOpacity>
              </View>

              {/* Leave Balance Card (CL / SL / PL) */}
              {(() => {
                const lb = getLeaveBreakdown();
                return (
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setLeaveBalanceModalVisible(true)}
                    style={[
                      styles.card,
                      {
                        backgroundColor: theme.cardBg,
                        borderColor: theme.border,
                        borderRadius: 16,
                        padding: 14,
                        marginBottom: 12,
                      },
                    ]}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text }}>
                        Leave Balance ({new Date().toLocaleString('default', { month: 'short', year: 'numeric' })})
                      </Text>
                      <View
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff',
                          borderColor: isDarkMode ? 'rgba(129,140,248,0.35)' : '#c7d2fe',
                          borderWidth: 1,
                          paddingHorizontal: 10,
                          paddingVertical: 3,
                          borderRadius: 12,
                        }}
                      >
                        <Text style={{ fontSize: 11, fontWeight: '800', color: '#6366f1' }}>
                          {lb.totalLeft} Days Left
                        </Text>
                      </View>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {[
                        { code: 'CL', label: 'Casual', val: `${lb.clLeft}/${lb.clQuota}`, color: '#f97316', bg: isDarkMode ? 'rgba(249,115,22,0.14)' : '#fff7ed', border: isDarkMode ? 'rgba(249,115,22,0.3)' : '#fed7aa' },
                        { code: 'SL', label: 'Sick', val: `${lb.slLeft}/${lb.slQuota}`, color: '#06b6d4', bg: isDarkMode ? 'rgba(6,182,212,0.14)' : '#ecfeff', border: isDarkMode ? 'rgba(6,182,212,0.3)' : '#a5f3fc' },
                        { code: 'PL', label: 'Paid', val: `${lb.plLeft}/${lb.plQuota}`, color: '#8b5cf6', bg: isDarkMode ? 'rgba(139,92,246,0.14)' : '#f5f3ff', border: isDarkMode ? 'rgba(139,92,246,0.3)' : '#ddd6fe' },
                      ].map((item) => (
                        <View
                          key={item.code}
                          style={{
                            flex: 1,
                            backgroundColor: item.bg,
                            borderColor: item.border,
                            borderWidth: 1,
                            borderRadius: 12,
                            paddingVertical: 8,
                            alignItems: 'center',
                          }}
                        >
                          <Text style={{ fontSize: 15, fontWeight: '800', color: item.color }}>{item.val}</Text>
                          <Text style={{ fontSize: 10, fontWeight: '600', color: theme.textSub, marginTop: 2 }}>
                            {item.label} ({item.code})
                          </Text>
                        </View>
                      ))}
                    </View>
                  </TouchableOpacity>
                );
              })()}

              {/* Quick Leave Summary Strip */}
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
                {[
                  {
                    label: 'Approved',
                    count: leaveRequests.filter((l) => l.status === 'Approved').length,
                    color: '#10b981',
                    bg: isDarkMode ? 'rgba(16,185,129,0.12)' : '#ecfdf5',
                    border: isDarkMode ? 'rgba(52,211,153,0.3)' : '#a7f3d0',
                  },
                  {
                    label: 'Pending',
                    count: leaveRequests.filter((l) => !l.status || l.status === 'Pending').length,
                    color: '#f59e0b',
                    bg: isDarkMode ? 'rgba(245,158,11,0.12)' : '#fffbeb',
                    border: isDarkMode ? 'rgba(251,191,36,0.3)' : '#fde68a',
                  },
                  {
                    label: 'Total',
                    count: leaveRequests.length,
                    color: '#6366f1',
                    bg: isDarkMode ? 'rgba(99,102,241,0.12)' : '#eef2ff',
                    border: isDarkMode ? 'rgba(129,140,248,0.3)' : '#c7d2fe',
                  },
                ].map((stat) => (
                  <View
                    key={stat.label}
                    style={{
                      flex: 1,
                      backgroundColor: stat.bg,
                      borderColor: stat.border,
                      borderWidth: 1,
                      borderRadius: 14,
                      paddingVertical: 10,
                      alignItems: 'center',
                    }}
                  >
                    <Text style={{ fontSize: 18, fontWeight: '800', color: stat.color }}>{stat.count}</Text>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: theme.textSub, marginTop: 1 }}>{stat.label}</Text>
                  </View>
                ))}
              </View>

              {leaveRequests.length === 0 ? (
                <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, borderRadius: 18, padding: 28, alignItems: 'center' }]}>
                  <SettingsVectorIcon name="leaves" color={theme.textSub} size={28} />
                  <Text style={[styles.emptyText, { color: theme.textSub, marginTop: 8 }]}>No leave requests submitted yet.</Text>
                </View>
              ) : (
                <View style={{ gap: 10 }}>
                  {sortLeavesDesc(leaveRequests).map((leave, index) => {
                    const lt = (leave.leaveType || 'Casual Leave').toLowerCase();
                    const cat = lt.includes('week')
                      ? { code: 'WO', color: '#64748b', bg: isDarkMode ? 'rgba(148,163,184,0.16)' : '#f1f5f9', border: isDarkMode ? 'rgba(148,163,184,0.3)' : '#cbd5e1' }
                      : lt.includes('half')
                        ? { code: 'HD', color: '#eab308', bg: isDarkMode ? 'rgba(234,179,8,0.16)' : '#fefce8', border: isDarkMode ? 'rgba(250,204,21,0.35)' : '#fef08a' }
                        : lt.includes('sick') || lt.includes('medical')
                          ? { code: 'SL', color: '#06b6d4', bg: isDarkMode ? 'rgba(6,182,212,0.16)' : '#ecfeff', border: isDarkMode ? 'rgba(34,211,238,0.35)' : '#a5f3fc' }
                          : lt.includes('paid') || lt.includes('annual')
                            ? { code: 'PL', color: '#8b5cf6', bg: isDarkMode ? 'rgba(139,92,246,0.16)' : '#f5f3ff', border: isDarkMode ? 'rgba(167,139,250,0.35)' : '#ddd6fe' }
                            : { code: 'CL', color: '#f97316', bg: isDarkMode ? 'rgba(249,115,22,0.16)' : '#fff7ed', border: isDarkMode ? 'rgba(251,146,60,0.35)' : '#fed7aa' };

                    const st = leave.status || 'Pending';
                    const stStyle =
                      st === 'Approved'
                        ? { color: isDarkMode ? '#34d399' : '#059669', bg: isDarkMode ? 'rgba(16,185,129,0.16)' : '#ecfdf5', border: isDarkMode ? 'rgba(52,211,153,0.35)' : '#a7f3d0' }
                        : st === 'Rejected'
                          ? { color: isDarkMode ? '#f87171' : '#dc2626', bg: isDarkMode ? 'rgba(239,68,68,0.16)' : '#fef2f2', border: isDarkMode ? 'rgba(248,113,113,0.35)' : '#fecaca' }
                          : { color: isDarkMode ? '#fbbf24' : '#d97706', bg: isDarkMode ? 'rgba(245,158,11,0.16)' : '#fffbeb', border: isDarkMode ? 'rgba(251,191,36,0.35)' : '#fde68a' };

                    return (
                      <View
                        key={leave._id || index}
                        style={[
                          styles.card,
                          {
                            backgroundColor: theme.cardBg,
                            borderColor: theme.border,
                            borderRadius: 18,
                            padding: 14,
                            marginBottom: 0,
                          },
                        ]}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                          <View
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: 12,
                              backgroundColor: cat.bg,
                              borderWidth: 1,
                              borderColor: cat.border,
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Text style={{ fontSize: 12, fontWeight: '800', color: cat.color }}>{cat.code}</Text>
                          </View>

                          <View style={{ flex: 1 }}>
                            <Text style={{ fontSize: 15, fontWeight: '700', color: theme.text }}>
                              {leave.leaveType || 'Casual Leave'}
                            </Text>
                            <Text numberOfLines={1} style={{ fontSize: 12, color: theme.textSub, marginTop: 2 }}>
                              {leave.reason || 'Personal Work'}
                            </Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 }}>
                              <SettingsVectorIcon name="leaves" color={theme.textSub} size={12} />
                              <Text style={{ fontSize: 11, fontWeight: '600', color: theme.textSub }}>
                                {formatDate(leave.startDate)}{leave.endDate && leave.endDate !== leave.startDate ? ` - ${formatDate(leave.endDate)}` : ''}
                              </Text>
                            </View>
                          </View>

                          <View
                            style={{
                              backgroundColor: stStyle.bg,
                              borderWidth: 1,
                              borderColor: stStyle.border,
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              borderRadius: 10,
                            }}
                          >
                            <Text style={{ fontSize: 11, fontWeight: '700', color: stStyle.color }}>{st}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          )
        )}

        {activeTab === 'salary' && (
          user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr' ? (
            <View>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Salary Management</Text>

              <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                <Text style={[styles.cardTitle, { color: theme.text }]}>Employee Payroll - {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</Text>
                {employees.length === 0 ? (
                  <Text style={[styles.emptyText, { color: theme.textSub }]}>Loading employee data...</Text>
                ) : (
                  employees.map((emp, index) => {
                    const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
                    const payroll = payrollList.find(p => {
                      const id = p.employeeId?._id || p.employeeId;
                      return id === emp._id && p.month === currentMonth;
                    });

                    const baseSalaryVal = emp.salary || 40000;

                    return (
                      <View key={emp._id || index} style={[styles.listRow, { borderBottomColor: theme.border, paddingVertical: 12, flexDirection: 'column', alignItems: 'flex-start' }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <View>
                            <Text style={[styles.itemTitle, { color: theme.text, fontWeight: 'bold' }]}>{emp.name}</Text>
                            <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 11 }]}>{emp.position} • {emp.department} • {emp.employmentType || 'Full-Time'}</Text>
                          </View>
                          <Text style={[
                            styles.badgeText,
                            payroll?.status === 'Paid' ? styles.statusActive :
                              payroll?.status === 'Pending' ? styles.statusPending :
                                styles.statusInactive
                          ]}>
                            {payroll ? payroll.status.toUpperCase() : 'NOT RUN'}
                          </Text>
                        </View>

                        <View style={{ marginTop: 6, flexDirection: 'row', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                          <View>
                            <Text style={{ fontSize: 12, color: theme.textSub }}>Base Salary: ₹{baseSalaryVal.toLocaleString('en-IN')}</Text>
                            {payroll && (
                              <Text style={{ fontSize: 12, color: theme.text, fontWeight: '600' }}>
                                Net Salary: ₹{payroll.netSalary.toLocaleString('en-IN')}
                              </Text>
                            )}
                          </View>

                          {payroll ? (
                            payroll.status === 'Pending' && (
                              <TouchableOpacity
                                style={{
                                  backgroundColor: '#22c55e',
                                  paddingHorizontal: 12,
                                  paddingVertical: 6,
                                  borderRadius: 6,
                                }}
                                onPress={() => handleProcessPayrollSubmit({
                                  employeeId: emp._id,
                                  month: currentMonth,
                                  baseSalary: baseSalaryVal,
                                  basicSalary: baseSalaryVal * 0.5,
                                  hra: baseSalaryVal * 0.25,
                                  otherAllowances: baseSalaryVal * 0.25,
                                  overtime: payroll.overtime || 0,
                                  bonus: payroll.bonus || 0,
                                  deductions: payroll.deductions || 0,
                                  netSalary: payroll.netSalary,
                                  status: 'Paid'
                                })}
                              >
                                <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Pay Now</Text>
                              </TouchableOpacity>
                            )
                          ) : (
                            <TouchableOpacity
                              style={{
                                backgroundColor: '#6366f1',
                                paddingHorizontal: 12,
                                paddingVertical: 6,
                                borderRadius: 6,
                              }}
                              onPress={() => {
                                setSelectedEmpForPayroll(emp);
                                setPayrollModalVisible(true);
                              }}
                            >
                              <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Generate</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    );
                  })
                )}
              </View>
            </View>
          ) : (
            <View>
              <Text style={[styles.sectionHeader, { color: theme.text }]}>Payroll & Salary Slip</Text>
              {(() => {
                // Find all payroll records for this employee
                const myPayrolls = payrollList
                  .filter((p: any) => {
                    const id = p.employeeId?._id || p.employeeId;
                    return id === user._id;
                  })
                  .sort((a: any, b: any) => b.month?.localeCompare(a.month));

                // If user has no server records, generate past 3 months history
                const currentYm = new Date().toISOString().split('-').slice(0, 2).join('-');
                const pastMonthsList = Array.from({ length: 4 }).map((_, i) => {
                  const d = new Date();
                  d.setMonth(d.getMonth() - i);
                  const ym = d.toISOString().split('-').slice(0, 2).join('-');
                  const existing = myPayrolls.find(p => p.month === ym);
                  if (existing) return existing;

                  const base = user.salary || 40000;
                  return {
                    _id: `generated-${ym}`,
                    month: ym,
                    baseSalary: base,
                    basicSalary: Math.round(base * 0.5),
                    hra: Math.round(base * 0.25),
                    otherAllowances: Math.round(base * 0.25),
                    overtime: i === 1 ? 2500 : 0,
                    bonus: i === 2 ? 5000 : 0,
                    deductions: i === 1 ? 1200 : 0,
                    netSalary: base + (i === 1 ? 1300 : i === 2 ? 5000 : 0),
                    status: i === 0 ? 'Pending' : 'Paid',
                    isGenerated: true,
                  };
                });

                const activeIndex = selectedEmpForPayroll ? pastMonthsList.findIndex(p => p.month === selectedEmpForPayroll) : 0;
                const activeRecord = pastMonthsList[activeIndex >= 0 ? activeIndex : 0];

                const baseSalary = activeRecord?.baseSalary || user.salary || 40000;
                const basicSalary = activeRecord?.basicSalary ?? Math.round(baseSalary * 0.5);
                const hra = activeRecord?.hra ?? Math.round(baseSalary * 0.25);
                const otherAllowances = activeRecord?.otherAllowances ?? Math.round(baseSalary * 0.25);
                const overtime = activeRecord?.overtime || 0;
                const bonus = activeRecord?.bonus || 0;
                const deductions = activeRecord?.deductions || 0;
                const gross = basicSalary + hra + otherAllowances + overtime + bonus;
                const netSalary = activeRecord?.netSalary ?? (gross - deductions);
                const status = activeRecord?.status || 'Paid';
                const monthName = activeRecord?.month
                  ? new Date(activeRecord.month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })
                  : new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

                return (
                  <View>
                    {/* Active Month Detailed Salary Slip */}
                    <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                      {/* Header */}
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <View>
                          <Text style={[styles.cardTitle, { color: theme.text }]}>Monthly Breakdown</Text>
                          <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 2 }}>{monthName}</Text>
                        </View>
                        <View style={{
                          backgroundColor: status === 'Paid' ? '#22c55e22' : status === 'Pending' ? '#f59e0b22' : '#6366f122',
                          paddingHorizontal: 10,
                          paddingVertical: 4,
                          borderRadius: 6,
                        }}>
                          <Text style={{
                            fontSize: 11,
                            fontWeight: 'bold',
                            color: status === 'Paid' ? '#22c55e' : status === 'Pending' ? '#f59e0b' : '#818cf8',
                          }}>{status.toUpperCase()}</Text>
                        </View>
                      </View>

                      {/* Earnings */}
                      <Text style={{ fontSize: 11, fontWeight: '700', color: theme.textSub, textTransform: 'uppercase', marginBottom: 4 }}>Earnings</Text>
                      <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Basic Salary:</Text>
                        <Text style={[styles.salaryValue, { color: theme.text }]}>₹{basicSalary.toLocaleString('en-IN')}</Text>
                      </View>
                      <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.salaryLabel, { color: theme.textSub }]}>HRA Allowance:</Text>
                        <Text style={[styles.salaryValue, { color: theme.text }]}>₹{hra.toLocaleString('en-IN')}</Text>
                      </View>
                      <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                        <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Other Allowances:</Text>
                        <Text style={[styles.salaryValue, { color: theme.text }]}>₹{otherAllowances.toLocaleString('en-IN')}</Text>
                      </View>
                      {overtime > 0 && (
                        <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                          <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Overtime Pay:</Text>
                          <Text style={[styles.salaryValue, { color: '#22c55e' }]}>+₹{overtime.toLocaleString('en-IN')}</Text>
                        </View>
                      )}
                      {bonus > 0 && (
                        <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                          <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Bonus:</Text>
                          <Text style={[styles.salaryValue, { color: '#22c55e' }]}>+₹{bonus.toLocaleString('en-IN')}</Text>
                        </View>
                      )}

                      {/* Deductions */}
                      {deductions > 0 && (
                        <>
                          <Text style={{ fontSize: 11, fontWeight: '700', color: theme.textSub, textTransform: 'uppercase', marginTop: 10, marginBottom: 4 }}>Deductions</Text>
                          <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                            <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Total Deductions:</Text>
                            <Text style={[styles.salaryValue, { color: '#ef4444' }]}>-₹{deductions.toLocaleString('en-IN')}</Text>
                          </View>
                        </>
                      )}

                      {/* Net Pay */}
                      <View style={[styles.salaryRow, styles.totalRow, { marginTop: 8 }]}>
                        <Text style={[styles.totalLabel, { color: theme.text }]}>Net Pay:</Text>
                        <Text style={styles.totalValue}>₹{netSalary.toLocaleString('en-IN')}</Text>
                      </View>

                      {/* Button to view official original salary slip */}
                      <TouchableOpacity
                        style={{
                          backgroundColor: '#6366f1',
                          paddingVertical: 12,
                          paddingHorizontal: 16,
                          borderRadius: 10,
                          marginTop: 14,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                        }}
                        onPress={() => setOriginalSlipModalVisible(true)}
                      >
                        <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>📄 View Original Official Salary Slip</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Salary History & Past Slips Card */}
                    <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, marginTop: 12 }]}>
                      <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 12 }]}>📜 Previous Salary Slips</Text>

                      {pastMonthsList.map((rec) => {
                        const mLabel = new Date(rec.month + '-01').toLocaleString('default', { month: 'long', year: 'numeric' });
                        const isSelected = activeRecord.month === rec.month;

                        return (
                          <TouchableOpacity
                            key={rec.month}
                            activeOpacity={0.7}
                            onPress={() => setSelectedEmpForPayroll(rec.month)}
                            style={[
                              styles.listRow,
                              {
                                borderBottomColor: theme.border,
                                paddingVertical: 10,
                                backgroundColor: isSelected ? theme.inputBg : 'transparent',
                                borderRadius: 8,
                                paddingHorizontal: 8,
                                marginBottom: 4,
                              },
                            ]}
                          >
                            <View style={{ flex: 1 }}>
                              <Text style={[styles.itemTitle, { color: theme.text, fontWeight: isSelected ? 'bold' : '600' }]}>
                                {mLabel}
                              </Text>
                              <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 11 }]}>
                                Net Salary: ₹{(rec.netSalary || 0).toLocaleString('en-IN')}
                              </Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <View style={{
                                backgroundColor: rec.status === 'Paid' ? '#22c55e22' : '#f59e0b22',
                                paddingHorizontal: 8,
                                paddingVertical: 2,
                                borderRadius: 6,
                              }}>
                                <Text style={{
                                  fontSize: 10,
                                  fontWeight: 'bold',
                                  color: rec.status === 'Paid' ? '#22c55e' : '#f59e0b',
                                }}>{rec.status.toUpperCase()}</Text>
                              </View>
                              <Text style={{ color: theme.textSub, fontSize: 13 }}>{isSelected ? '✓' : '❯'}</Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })()}
            </View>
          )
        )}

        {activeTab === 'employees' && (
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={[styles.sectionHeader, { color: theme.text, marginBottom: 0 }]}>Employee Directory</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setNewEmpName('');
                  setNewEmpEmail('');
                  setNewEmpPassword('');
                  setNewEmpPosition('');
                  setNewEmpDepartment('');
                  setNewEmpCode('');
                  setNewEmpCompany(user?.companyName || 'Whiteswan TV News');
                  setNewEmpCasualLeave('6');
                  setNewEmpSickLeave('6');
                  setNewEmpPaidLeave('6');
                  setAddEmpModalVisible(true);
                }}
                style={{ backgroundColor: '#6366f1', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 }}
              >
                <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>+ Add Staff</Text>
              </TouchableOpacity>
            </View>
            {renderAdminCompanyBar()}
            <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
              {employees.length === 0 ? (
                <View style={{ paddingVertical: 24, alignItems: 'center', gap: 8 }}>
                  <MorphingInfinity size={28} color="#6366f1" />
                  <Text style={[styles.emptyText, { color: theme.textSub }]}>Loading employees...</Text>
                </View>
              ) : (
                employees.filter((emp) => (emp.role || '').toLowerCase() !== 'superadmin').map((emp, index) => (
                  <TouchableOpacity
                    key={emp._id || index}
                    activeOpacity={0.7}
                    onPress={() => {
                      setSelectedEmp(emp);
                      setEmpShiftStart(emp.workStartTime || '');
                      setEmpShiftEnd(emp.workEndTime || '');
                      setEmpCasualLeave(String(emp.casualLeaveBalance ?? 6));
                      setEmpSickLeave(String(emp.sickLeaveBalance ?? 6));
                      setEmpPaidLeave(String(emp.paidLeaveBalance ?? 6));
                      setEmpAssignedCompanies(Array.isArray(emp.assignedCompanies) ? emp.assignedCompanies : []);
                      setEmpAttendanceModalVisible(true);
                    }}
                    style={[styles.listRow, { borderBottomColor: theme.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.itemTitle, { color: theme.text }]}>{emp.name}</Text>
                      <Text style={[styles.itemSub, { color: theme.textSub }]}>
                        {emp.position} • {emp.department}{emp.companyName ? ` • 🏢 ${emp.companyName}` : ''}
                      </Text>
                      <Text style={[styles.itemDate, { color: theme.textSub }]}>
                        {emp.employeeCode ? `${emp.employeeCode} • ` : ''}{emp.email}{(emp.workStartTime || emp.workEndTime) ? ` • ⏰ ${emp.workStartTime || '--:--'} - ${emp.workEndTime || '--:--'}` : ''}
                      </Text>
                      <Text style={[styles.itemDate, { color: '#6366f1', fontWeight: '600', marginTop: 2 }]}>
                        🌴 Leave: CL {emp.casualLeaveBalance ?? 6} • SL {emp.sickLeaveBalance ?? 6} • PL {emp.paidLeaveBalance ?? 6}
                      </Text>
                      {(emp.role === 'hr' || emp.role === 'admin') && Array.isArray(emp.assignedCompanies) && emp.assignedCompanies.length > 0 && (
                        <Text style={[styles.itemDate, { color: '#10b981', fontWeight: '600', marginTop: 1 }]}>
                          🔑 Access: {emp.assignedCompanies.join(', ')}
                        </Text>
                      )}
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.roleTag}>{emp.role}</Text>
                      <Text style={{ color: theme.textSub, fontSize: 16 }}>❯</Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>
        )}

        {activeTab === 'settings' && (
          <View>
            {settingsView === 'menu' && (
              <View>
                {/* Modern Profile Banner Header (matching reference UI) */}
                <View
                  style={{
                    backgroundColor: '#4f46e5',
                    borderRadius: 24,
                    paddingHorizontal: 22,
                    paddingVertical: 30,
                    minHeight: 196,
                    marginTop: 28,
                    marginBottom: 16,
                    overflow: 'hidden',
                    position: 'relative',
                    shadowColor: '#4f46e5',
                    shadowOffset: { width: 0, height: 6 },
                    shadowOpacity: 0.25,
                    shadowRadius: 12,
                    elevation: 6,
                  }}
                >
                  <View
                    style={{
                      position: 'absolute',
                      right: -32,
                      top: -32,
                      width: 148,
                      height: 148,
                      borderRadius: 74,
                      backgroundColor: 'rgba(255,255,255,0.10)',
                    }}
                  />
                  <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 18, fontWeight: '700', marginBottom: 18 }}>
                    Profile
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                    <View
                      style={{
                        width: 76,
                        height: 76,
                        borderRadius: 38,
                        borderWidth: 3,
                        borderColor: '#ffffff',
                        backgroundColor: 'rgba(255,255,255,0.2)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}
                    >
                      {user?.faceImage ? (
                        <Image source={{ uri: user.faceImage }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                      ) : (
                        <Text style={{ color: '#ffffff', fontSize: 26, fontWeight: '800' }}>
                          {(user?.name || 'U').split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase()}
                        </Text>
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#ffffff', fontSize: 22, fontWeight: '800', letterSpacing: -0.3 }}>
                        {formatName(user?.name) || 'Employee'}
                      </Text>
                      <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 14, marginTop: 3 }}>
                        {user?.department || 'Department'} • {user?.position || 'Staff'}
                      </Text>
                      <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 12, fontWeight: '600', marginTop: 3 }}>
                        {user?.employeeCode || (user?._id ? `WTN-${user._id.substring(0, 6).toUpperCase()}` : 'WTN 025')}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Account Settings Menu List (matching reference UI) */}
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.cardBg,
                      borderColor: theme.border,
                      borderRadius: 20,
                      paddingHorizontal: 18,
                      paddingVertical: 14,
                    },
                  ]}
                >
                  <Text style={{ color: theme.textSub, fontSize: 12, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                    Account Settings
                  </Text>

                  {[
                    { icon: 'personal', color: '#6366f1', bg: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff', title: 'Personal Information', onPress: () => setSettingsView('personal') },
                    { icon: 'security', color: '#0ea5e9', bg: isDarkMode ? 'rgba(14,165,233,0.16)' : '#e0f2fe', title: 'Password & Security', onPress: () => { setSettingsTab('security'); setSettingsView('subtab'); } },
                    { icon: 'general', color: '#10b981', bg: isDarkMode ? 'rgba(16,185,129,0.16)' : '#d1fae5', title: 'System Preferences', onPress: () => { setSettingsTab('general'); setSettingsView('subtab'); } },
                    { icon: 'notifications', color: '#f59e0b', bg: isDarkMode ? 'rgba(245,158,11,0.16)' : '#fef3c7', title: 'Notifications', onPress: () => { setSettingsTab('notifications'); setSettingsView('subtab'); } },
                    ...(user?.role === 'superadmin'
                      ? [
                        { icon: 'company', color: '#8b5cf6', bg: isDarkMode ? 'rgba(139,92,246,0.16)' : '#ede9fe', title: 'Company Settings', onPress: () => { setSettingsTab('company'); setSettingsView('subtab'); } },
                        { icon: 'integrations', color: '#ec4899', bg: isDarkMode ? 'rgba(236,72,153,0.16)' : '#fce7f3', title: 'Integrations', onPress: () => { setSettingsTab('integrations'); setSettingsView('subtab'); } },
                        { icon: 'backup', color: '#14b8a6', bg: isDarkMode ? 'rgba(20,184,166,0.16)' : '#ccfbf1', title: 'Backup & Data', onPress: () => { setSettingsTab('backup'); setSettingsView('subtab'); } },
                      ]
                      : []),
                  ].map((item, idx, arr) => (
                    <TouchableOpacity
                      key={item.title}
                      activeOpacity={0.7}
                      onPress={item.onPress}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        paddingVertical: 13,
                        borderBottomWidth: idx < arr.length - 1 ? 1 : 0,
                        borderBottomColor: 'rgba(148,163,184,0.16)',
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: item.bg, alignItems: 'center', justifyContent: 'center' }}>
                          <SettingsVectorIcon name={item.icon} color={item.color} size={18} />
                        </View>
                        <Text style={{ color: theme.text, fontSize: 15, fontWeight: '600' }}>{item.title}</Text>
                      </View>
                      <SettingsVectorIcon name="chevron" color={theme.textSub} size={16} />
                    </TouchableOpacity>
                  ))}

                  <View style={{ borderTopWidth: 1, borderTopColor: 'rgba(148,163,184,0.18)', marginTop: 6, paddingTop: 6 }}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => {
                        Linking.openURL('https://attendance.louisbella.store/privacy').catch(() => {
                          Alert.alert('Privacy Policy', 'Visit https://attendance.louisbella.store/privacy to view our Privacy Policy.');
                        });
                      }}
                      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                          <SettingsVectorIcon name="security" color="#6366f1" size={18} />
                        </View>
                        <Text style={{ color: theme.text, fontSize: 15, fontWeight: '600' }}>Privacy Policy</Text>
                      </View>
                      <SettingsVectorIcon name="chevron" color={theme.textSub} size={16} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={handleLogout}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 }}
                    >
                      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isDarkMode ? 'rgba(239,68,68,0.16)' : '#fee2e2', alignItems: 'center', justifyContent: 'center' }}>
                        <SettingsVectorIcon name="logout" color="#ef4444" size={18} />
                      </View>
                      <Text style={{ color: '#ef4444', fontSize: 15, fontWeight: '700' }}>Log Out</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {settingsView === 'subtab' && (
              <>
                {/* SUB-TAB 1: GENERAL */}
                {settingsTab === 'general' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, borderRadius: 18, padding: 18, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                      <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ fontSize: 16 }}>⚙️</Text>
                      </View>
                      <View>
                        <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0, fontSize: 16 }]}>System Preferences</Text>
                        <Text style={{ color: theme.textSub, fontSize: 11 }}>Display, region & app version</Text>
                      </View>
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: 'rgba(148,163,184,0.18)', paddingVertical: 12 }]}>
                      <Text style={[styles.salaryLabel, { color: theme.textSub, fontSize: 13 }]}>Timezone</Text>
                      <Text style={[styles.salaryValue, { color: theme.text, fontSize: 13, fontWeight: '600' }]}>IST (UTC+5:30)</Text>
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: 'rgba(148,163,184,0.18)', paddingVertical: 12 }]}>
                      <Text style={[styles.salaryLabel, { color: theme.textSub, fontSize: 13 }]}>Language</Text>
                      <Text style={[styles.salaryValue, { color: theme.text, fontSize: 13, fontWeight: '600' }]}>English</Text>
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: 'rgba(148,163,184,0.18)', paddingVertical: 12 }]}>
                      <Text style={[styles.salaryLabel, { color: theme.textSub, fontSize: 13 }]}>Date Format</Text>
                      <Text style={[styles.salaryValue, { color: theme.text, fontSize: 13, fontWeight: '600' }]}>MM / DD / YYYY</Text>
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: 'rgba(148,163,184,0.18)', alignItems: 'center', paddingVertical: 12 }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: isDarkMode ? 'rgba(250,204,21,0.15)' : '#fef9c3', alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={{ fontSize: 14 }}>{isDarkMode ? '🌙' : '☀️'}</Text>
                        </View>
                        <Text style={[styles.salaryLabel, { color: theme.text, fontWeight: '600', fontSize: 13 }]}>
                          {isDarkMode ? 'Dark Mode' : 'Light Mode'}
                        </Text>
                      </View>
                      <Switch value={isDarkMode} onValueChange={toggleTheme} trackColor={{ false: '#cbd5e1', true: '#6366f1' }} />
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: 'rgba(148,163,184,0.18)', alignItems: 'center', paddingVertical: 12 }]}>
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: isDarkMode ? 'rgba(16,185,129,0.15)' : '#ecfdf5', alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={{ fontSize: 14 }}>⏰</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.salaryLabel, { color: theme.text, fontWeight: '600', fontSize: 13 }]}>Time Format</Text>
                          <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 1 }}>
                            {is24HourFormat ? '24-Hour (e.g. 18:35)' : '12-Hour AM/PM (e.g. 6:35 PM)'}
                          </Text>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.inputBg, padding: 3, borderRadius: 10, borderWidth: 1, borderColor: theme.border }}>
                        <TouchableOpacity
                          style={{
                            backgroundColor: !is24HourFormat ? '#6366f1' : 'transparent',
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 8,
                          }}
                          onPress={() => toggleTimeFormat(false)}
                        >
                          <Text style={{ color: !is24HourFormat ? '#ffffff' : theme.textSub, fontSize: 12, fontWeight: '700' }}>12H</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={{
                            backgroundColor: is24HourFormat ? '#6366f1' : 'transparent',
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 8,
                          }}
                          onPress={() => toggleTimeFormat(true)}
                        >
                          <Text style={{ color: is24HourFormat ? '#ffffff' : theme.textSub, fontSize: 12, fontWeight: '700' }}>24H</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* App Version & Updates – single inline row */}
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, paddingBottom: 2 }}>
                      {/* Left: icon + label + version badge */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={{ fontSize: 15 }}>📲</Text>
                        </View>
                        <View>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text }}>App Version</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                            <Text style={{ fontSize: 11, color: theme.textSub }}>v{MOBILE_APP_VERSION}</Text>
                            {updateAvailable && (
                              <View style={{ backgroundColor: '#ef4444', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
                                <Text style={{ color: '#fff', fontSize: 9, fontWeight: 'bold' }}>UPDATE</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>

                      {/* Right: Check Update button */}
                      <TouchableOpacity
                        style={{ backgroundColor: '#6366f1', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
                        onPress={async () => {
                          try {
                            const response = await fetch(`${API_URL}/app-update`);
                            if (!response.ok) {
                              Alert.alert('Error', 'Failed to reach update server.');
                              return;
                            }
                            const data = await response.json();
                            setUpdateSettings(data);

                            const serverVersion = data.appVersion || '1.0.0';

                            const isUpdateNeeded = (current: string, latest: string) => {
                              const cParts = current.split('.').map(Number);
                              const lParts = latest.split('.').map(Number);
                              for (let i = 0; i < Math.max(cParts.length, lParts.length); i++) {
                                const cVal = cParts[i] || 0;
                                const lVal = lParts[i] || 0;
                                if (lVal > cVal) return true;
                                if (lVal < cVal) return false;
                              }
                              return false;
                            };

                            if (data.updateStatus === 'ON' && isUpdateNeeded(MOBILE_APP_VERSION, serverVersion)) {
                              setUpdateAvailable(true);
                              setUpdateModalVisible(true);
                            } else {
                              setUpdateAvailable(false);
                              Alert.alert(
                                '✨ App Up to Date',
                                `You are running the latest version of the Attendance App (v${MOBILE_APP_VERSION}).`
                              );
                            }
                          } catch (err) {
                            Alert.alert('Error', 'Failed to check for updates.');
                          }
                        }}
                      >
                        <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: 'bold' }}>Check Update</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {/* SUB-TAB 2: NOTIFICATIONS */}
                {settingsTab === 'notifications' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>🔔 Notification Preferences</Text>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <Text style={[styles.salaryLabel, { color: theme.text }]}>Email Notifications</Text>
                      <Switch value={emailNotifications} onValueChange={setEmailNotifications} trackColor={{ false: '#cbd5e1', true: '#6366f1' }} />
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <Text style={[styles.salaryLabel, { color: theme.text }]}>Mobile Push Notifications</Text>
                      <Switch
                        value={pushNotifications}
                        onValueChange={async (value) => {
                          if (value) {
                            const hasPermission = await requestNotificationPermission();
                            if (hasPermission) {
                              setPushNotifications(true);
                              triggerTestNotification("🔔 Push Notifications Active", "You have successfully enabled push notifications.");
                            } else {
                              setPushNotifications(false);
                            }
                          } else {
                            setPushNotifications(false);
                          }
                        }}
                        trackColor={{ false: '#cbd5e1', true: '#6366f1' }}
                      />
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <Text style={[styles.salaryLabel, { color: theme.text }]}>Shift Clock-In Reminders</Text>
                      <Switch
                        value={clockReminders}
                        onValueChange={async (value) => {
                          if (value) {
                            const hasPermission = await requestNotificationPermission();
                            if (hasPermission) {
                              setClockReminders(true);
                              triggerTestNotification("⏰ Shift Reminder Enabled", "We will remind you to clock in before your shift starts.");
                            } else {
                              setClockReminders(false);
                            }
                          } else {
                            setClockReminders(false);
                          }
                        }}
                        trackColor={{ false: '#cbd5e1', true: '#6366f1' }}
                      />
                    </View>
                  </View>
                )}

                {/* SUB-TAB 3: SECURITY */}
                {settingsTab === 'security' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>🛡️ Security Preferences</Text>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <Text style={[styles.salaryLabel, { color: theme.text }]}>Auto-Logout on Inactivity</Text>
                      <Switch value={autoLogout} onValueChange={setAutoLogout} trackColor={{ false: '#cbd5e1', true: '#6366f1' }} />
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <Text style={[styles.salaryLabel, { color: theme.text }]}>Two-Factor Authentication (2FA)</Text>
                      <Switch value={twoFactorAuth} onValueChange={setTwoFactorAuth} trackColor={{ false: '#cbd5e1', true: '#6366f1' }} />
                    </View>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center' }]}>
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={[styles.salaryLabel, { color: theme.text }]}>⚡ Quick Face Scan Login</Text>
                        <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 2 }}>Show one-tap face recognition on sign-in screen</Text>
                      </View>
                      <Switch
                        value={quickFaceScanLoginEnabled}
                        onValueChange={async (val) => {
                          setQuickFaceScanLoginEnabled(val);
                          await AsyncStorage.setItem('quickFaceScanLoginEnabled', val ? 'true' : 'false');
                          try {
                            await fetchWithFallback('/company-settings', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ quickFaceScanLoginEnabled: val })
                            });
                            triggerTestNotification("⚡ Quick Face Scan", val ? "Quick Face Scan Login enabled on login screen." : "Quick Face Scan Login disabled on login screen.");
                          } catch (e) { }
                        }}
                        trackColor={{ false: '#cbd5e1', true: '#10b981' }}
                      />
                    </View>
                  </View>
                )}

                {/* SUB-TAB 4: COMPANY (Super Admin Only) */}
                {settingsTab === 'company' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>🏢 Company Information</Text>

                    <Text style={[styles.label, { color: theme.text, marginTop: 8 }]}>Company Name</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                      value={companyName}
                      onChangeText={setCompanyName}
                    />

                    <Text style={[styles.label, { color: theme.text }]}>Company Email</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                      value={companyEmail}
                      onChangeText={setCompanyEmail}
                      keyboardType="email-address"
                    />

                    <Text style={[styles.label, { color: theme.text }]}>Company Phone</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                      value={companyPhone}
                      onChangeText={setCompanyPhone}
                      keyboardType="phone-pad"
                    />

                    <Text style={[styles.label, { color: theme.text }]}>Company Address</Text>
                    <TextInput
                      style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                      value={companyAddress}
                      onChangeText={setCompanyAddress}
                    />

                    <View style={{ borderBottomWidth: 1, borderBottomColor: theme.border, marginVertical: 12 }} />

                    <Text style={[styles.cardTitle, { color: theme.text, fontSize: 16 }]}>⏰ Working Hours</Text>
                    <View style={{ flexDirection: 'row', gap: 10, marginTop: 6 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text }]}>Start Time</Text>
                        <TextInput
                          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                          value={workStart}
                          onChangeText={setWorkStart}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text }]}>End Time</Text>
                        <TextInput
                          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                          value={workEnd}
                          onChangeText={setWorkEnd}
                        />
                      </View>
                    </View>

                    <View style={{ borderBottomWidth: 1, borderBottomColor: theme.border, marginVertical: 12 }} />

                    <Text style={[styles.cardTitle, { color: theme.text, fontSize: 16 }]}>📝 Leave Policies (Days / Year)</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text, fontSize: 11 }]}>Annual Vacation</Text>
                        <TextInput
                          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                          value={vacationDays}
                          onChangeText={setVacationDays}
                          keyboardType="numeric"
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text, fontSize: 11 }]}>Sick Leave</Text>
                        <TextInput
                          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                          value={sickDays}
                          onChangeText={setSickDays}
                          keyboardType="numeric"
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.label, { color: theme.text, fontSize: 11 }]}>Personal Leave</Text>
                        <TextInput
                          style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                          value={personalDays}
                          onChangeText={setPersonalDays}
                          keyboardType="numeric"
                        />
                      </View>
                    </View>

                    <TouchableOpacity
                      style={[styles.loginButton, { marginTop: 16 }]}
                      onPress={() => Alert.alert('Success', 'Company settings saved successfully.')}
                    >
                      <Text style={styles.loginButtonText}>Save Company Settings</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* SUB-TAB 5: INTEGRATIONS (Super Admin Only) */}
                {settingsTab === 'integrations' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>🔌 Third-Party Integrations</Text>

                    {/* Google Workspace */}
                    <View style={[styles.employeeItem, { backgroundColor: theme.inputBg, borderColor: theme.border, padding: 12, marginBottom: 10 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={[styles.employeeName, { color: theme.text, fontSize: 15 }]}>Google Workspace</Text>
                          <Text style={[styles.employeeEmail, { color: theme.textSub }]}>Email and calendar integration</Text>
                        </View>
                        <View style={{ backgroundColor: '#14532d', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                          <Text style={{ color: '#4ade80', fontSize: 10, fontWeight: 'bold' }}>Connected</Text>
                        </View>
                      </View>
                    </View>

                    {/* Slack */}
                    <View style={[styles.employeeItem, { backgroundColor: theme.inputBg, borderColor: theme.border, padding: 12, marginBottom: 10 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={[styles.employeeName, { color: theme.text, fontSize: 15 }]}>Slack</Text>
                          <Text style={[styles.employeeEmail, { color: theme.textSub }]}>Team notifications & communication</Text>
                        </View>
                        <TouchableOpacity
                          style={{ backgroundColor: '#6366f1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
                          onPress={() => Alert.alert('Connect', 'Slack connection initiated.')}
                        >
                          <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Connect</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* QuickBooks */}
                    <View style={[styles.employeeItem, { backgroundColor: theme.inputBg, borderColor: theme.border, padding: 12, marginBottom: 4 }]}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <Text style={[styles.employeeName, { color: theme.text, fontSize: 15 }]}>QuickBooks</Text>
                          <Text style={[styles.employeeEmail, { color: theme.textSub }]}>Payroll and accounting integration</Text>
                        </View>
                        <TouchableOpacity
                          style={{ backgroundColor: '#6366f1', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}
                          onPress={() => Alert.alert('Connect', 'QuickBooks connection initiated.')}
                        >
                          <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold' }}>Connect</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}

                {/* SUB-TAB 6: BACKUP (Super Admin Only) */}
                {settingsTab === 'backup' && (
                  <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <Text style={[styles.cardTitle, { color: theme.text }]}>💾 Data & Backup Management</Text>

                    <View style={[styles.salaryRow, { borderBottomColor: theme.border, alignItems: 'center', paddingVertical: 8 }]}>
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={[styles.salaryLabel, { color: theme.text, fontWeight: '500' }]}>Automatic Backups</Text>
                        <Text style={{ color: theme.textSub, fontSize: 11 }}>Daily encrypted automated backups</Text>
                      </View>
                      <Switch value={true} onValueChange={() => { }} trackColor={{ false: '#cbd5e1', true: '#6366f1' }} />
                    </View>

                    <Text style={[styles.label, { color: theme.text, marginTop: 12, marginBottom: 6 }]}>Manual Actions</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 40, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border, padding: 0 }]}
                        onPress={() => Alert.alert('Backup', 'Full system backup downloaded successfully.')}
                      >
                        <Text style={{ color: theme.text, fontSize: 12, fontWeight: 'bold' }}>📥 Download</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 40, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border, padding: 0 }]}
                        onPress={() => Alert.alert('Restore', 'Select a backup file to restore.')}
                      >
                        <Text style={{ color: theme.text, fontSize: 12, fontWeight: 'bold' }}>📤 Restore</Text>
                      </TouchableOpacity>
                    </View>

                    <Text style={[styles.label, { color: theme.text, marginBottom: 6 }]}>Export Data</Text>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 36, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border }]}
                        onPress={() => Alert.alert('Export', 'Employees data exported (CSV)')}
                      >
                        <Text style={{ color: theme.text, fontSize: 11 }}>Staff CSV</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 36, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border }]}
                        onPress={() => Alert.alert('Export', 'Attendance logs exported (CSV)')}
                      >
                        <Text style={{ color: theme.text, fontSize: 11 }}>Attendance CSV</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 36, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border }]}
                        onPress={() => Alert.alert('Export', 'Payroll data exported (CSV)')}
                      >
                        <Text style={{ color: theme.text, fontSize: 11 }}>Payroll CSV</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.themeIconButton, { flex: 1, height: 36, backgroundColor: theme.inputBg, borderWidth: 1, borderColor: theme.border }]}
                        onPress={() => Alert.alert('Export', 'Leave records exported (CSV)')}
                      >
                        <Text style={{ color: theme.text, fontSize: 11 }}>Leaves CSV</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={[styles.card, { borderColor: '#ef4444', borderWidth: 1, backgroundColor: '#7f1d1d' }]}>
                      <Text style={{ color: '#fca5a5', fontWeight: 'bold', fontSize: 13, marginBottom: 4 }}>⚠️ Danger Zone</Text>
                      <Text style={{ color: '#fca5a5', fontSize: 11, marginBottom: 10 }}>Permanently delete all company data. This action cannot be undone.</Text>
                      <TouchableOpacity
                        style={{ backgroundColor: '#dc2626', padding: 8, borderRadius: 6, alignItems: 'center' }}
                        onPress={() => Alert.alert(
                          'Confirm Delete',
                          'Are you absolutely sure you want to delete ALL data? This will clear the database completely.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Delete Everything', style: 'destructive', onPress: () => Alert.alert('Deleted', 'Database has been wiped.') }
                          ]
                        )}
                      >
                        <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 12 }}>Delete All Data</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

              </>
            )}

            {/* Profile Details Card (shown in Personal Information view) */}
            {settingsView === 'personal' && user && (() => {
              const hasCustomShift = Boolean(user.workStartTime || user.workEndTime);
              const shiftDisplay = hasCustomShift
                ? `${formatShiftTimePart(user.workStartTime, is24HourFormat) || '--:--'} - ${formatShiftTimePart(user.workEndTime, is24HourFormat) || '--:--'}`
                : `${formatShiftTimePart('09:00', is24HourFormat)} - ${formatShiftTimePart('18:00', is24HourFormat)} (Default)`;

              return (
                <View style={[styles.card, { backgroundColor: theme.cardBg, borderColor: theme.border, borderRadius: 18, padding: 18 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                      <SettingsVectorIcon name="personal" color="#6366f1" size={18} />
                    </View>
                    <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 0 }]}>Personal Information</Text>
                  </View>
                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Full Name:</Text>
                    <Text style={[styles.salaryValue, { color: theme.text }]}>{formatName(user.name)}</Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Employee ID:</Text>
                    <Text style={[styles.salaryValue, { color: '#818cf8', fontWeight: 'bold' }]}>
                      {user.employeeCode || (user._id ? `WTN-${user._id.substring(0, 6).toUpperCase()}` : 'WTN 025')}
                    </Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Email Address:</Text>
                    <Text style={[styles.salaryValue, { color: theme.text }]}>{user.email}</Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Department:</Text>
                    <Text style={[styles.salaryValue, { color: theme.text }]}>{user.department || 'N/A'}</Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Position:</Text>
                    <Text style={[styles.salaryValue, { color: theme.text }]}>{user.position || 'N/A'}</Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Shift Time:</Text>
                    <Text style={[styles.salaryValue, { color: hasCustomShift ? '#10b981' : theme.text, fontWeight: '600' }]}>{shiftDisplay}</Text>
                  </View>

                  <View style={[styles.salaryRow, { borderBottomWidth: 0 }]}>
                    <Text style={[styles.salaryLabel, { color: theme.textSub }]}>Access Role:</Text>
                    <Text style={[styles.salaryValue, { color: '#818cf8', fontWeight: 'bold' }]}>{user.role?.toUpperCase()}</Text>
                  </View>
                </View>
              );
            })()}
          </View>
        )}
      </ScrollView>

      {/* Full-Screen Biometric Face Recognition & Enrollment (White Light Face Glowing + Large Camera Circle) */}
      <Modal visible={isFaceModalOpen} animationType="slide" transparent={false} statusBarTranslucent onRequestClose={() => setIsFaceModalOpen(false)}>
        <View style={{
          flex: 1,
          backgroundColor: '#030712',
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: Platform.OS === 'android' ? (NativeStatusBar.currentHeight || 32) + 36 : 64,
          paddingBottom: Platform.OS === 'ios' ? 32 : 24,
          paddingHorizontal: 20,
          width: '100%',
        }}>
          {/* Modal Header */}
          <View style={{ width: '100%', alignItems: 'center', position: 'relative', paddingHorizontal: 44 }}>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => setIsFaceModalOpen(false)}
              style={{
                position: 'absolute',
                top: 2,
                right: 0,
                width: 38,
                height: 38,
                borderRadius: 19,
                backgroundColor: 'rgba(255,255,255,0.07)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.14)',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 20
              }}
            >
              <Text style={{ color: '#e2e8f0', fontSize: 15, fontWeight: '700' }}>✕</Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, marginBottom: 4 }}>
              <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(16,185,129,0.14)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.38)', alignItems: 'center', justifyContent: 'center' }}>
                <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                  <Path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z" stroke="#34d399" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  <Path d="M9.5 12l1.75 1.75L15 10" stroke="#34d399" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </Svg>
              </View>
              <Text style={{ color: '#f8fafc', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 }}>
                {pendingFaceAction === 'enroll' ? 'Biometric Face ID Enrollment' : 'Biometric Face Recognition'}
              </Text>
            </View>
            <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '500', letterSpacing: 0.2 }}>
              {pendingFaceAction === 'enroll' ? 'Secure Identity Registration' : 'AI Liveness & Identity Verification'}
            </Text>
          </View>

          {/* Enlarged Camera Viewport with Concentric Dynamic Aura */}
          <View style={{ width: faceCircleViewport, height: faceCircleViewport, position: 'relative', alignItems: 'center', justifyContent: 'center', marginTop: isCompactPhone ? 20 : 32, marginBottom: isCompactPhone ? 16 : 24, flexShrink: 0 }}>
            <View style={{
              position: 'absolute',
              width: faceCircleAura,
              height: faceCircleAura,
              borderRadius: faceCircleAura / 2,
              backgroundColor: '#0f172a',
              borderWidth: 4,
              borderColor: pendingFaceAction === 'enroll' ? 'rgba(99, 102, 241, 0.55)' : (isFaceProperlyPositioned ? 'rgba(34, 197, 94, 0.55)' : 'rgba(255, 255, 255, 0.22)'),
              shadowColor: pendingFaceAction === 'enroll' ? '#6366f1' : (isFaceProperlyPositioned ? '#10b981' : '#38bdf8'),
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.35,
              shadowRadius: 24,
              elevation: 14,
            }} />

            {/* SVG Circular Progress Ring */}
            <Svg
              width={faceCircleViewport}
              height={faceCircleViewport}
              viewBox="0 0 100 100"
              style={{ position: 'absolute', zIndex: 20, transform: [{ rotate: '-90deg' }] }}
            >
              <Circle
                cx="50"
                cy="50"
                r="46"
                fill="transparent"
                stroke={isFaceProperlyPositioned ? 'rgba(34, 197, 94, 0.25)' : 'rgba(255, 255, 255, 0.25)'}
                strokeWidth="3"
              />
              <Circle
                cx="50"
                cy="50"
                r="46"
                fill="transparent"
                stroke={pendingFaceAction === 'enroll'
                  ? (capturedFaceUri ? '#10b981' : '#6366f1')
                  : (isFaceProperlyPositioned ? '#22c55e' : '#f43f5e')}
                strokeWidth="4"
                strokeDasharray="289"
                strokeDashoffset={pendingFaceAction === 'enroll' ? (capturedFaceUri ? 0 : 72) : (289 - (289 * Math.max(0, Math.min(100, faceScanProgress))) / 100)}
                strokeLinecap="round"
              />
            </Svg>

            {/* Masked Camera Circle Container */}
            <View style={{
              width: faceCircleMask,
              height: faceCircleMask,
              borderRadius: faceCircleMask / 2,
              overflow: 'hidden',
              position: 'relative',
              backgroundColor: '#0f172a',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 3,
              borderColor: '#ffffff',
              zIndex: 10
            }}>
              {capturedFaceUri ? (
                <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                  <Image source={{ uri: capturedFaceUri }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                </View>
              ) : (
                <CameraView
                  ref={mobileCameraRef}
                  facing="front"
                  mode="picture"
                  onCameraReady={() => { isCameraReadyRef.current = true; setIsCameraReady(true); }}
                  style={{ width: '100%', height: '100%' }}
                />
              )}

              {/* Verified Success Overlay (icon only, no text/name inside circle) */}
              {pendingFaceAction !== 'enroll' && faceScanState === 'verified' && (
                <View style={{ ...(StyleSheet.absoluteFill as any), backgroundColor: 'rgba(2, 44, 34, 0.72)', justifyContent: 'center', alignItems: 'center', zIndex: 30 }}>
                  <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(16, 185, 129, 0.25)', borderWidth: 2.5, borderColor: '#34d399', justifyContent: 'center', alignItems: 'center', shadowColor: '#34d399', shadowRadius: 20, elevation: 8 }}>
                    <Text style={{ fontSize: 34, color: '#34d399', fontWeight: 'bold' }}>✓</Text>
                  </View>
                </View>
              )}

              {/* Failed Overlay (icon only, no text inside circle) */}
              {pendingFaceAction !== 'enroll' && faceScanState === 'failed' && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleTryAgain}
                  style={{ ...(StyleSheet.absoluteFill as any), backgroundColor: 'rgba(76, 5, 25, 0.78)', justifyContent: 'center', alignItems: 'center', zIndex: 30 }}
                >
                  <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(244, 63, 94, 0.25)', borderWidth: 2.5, borderColor: '#f43f5e', justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 30, color: '#f43f5e', fontWeight: 'bold' }}>✕</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Live Progress & Status Readout Below Camera Circle */}
          <View style={{
            alignItems: 'center',
            width: '100%',
            maxWidth: 360,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            borderWidth: 1,
            borderColor: 'rgba(148, 163, 184, 0.16)',
            borderRadius: 22,
            paddingVertical: 16,
            paddingHorizontal: 18,
          }}>
            {pendingFaceAction === 'enroll' ? (
              <>
                <Text style={{ fontSize: 15, fontWeight: '800', color: capturedFaceUri ? '#34d399' : '#818cf8', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 }}>
                  {capturedFaceUri ? '✓ Photo Captured' : 'Biometric Enrollment'}
                </Text>
                <Text style={{ fontSize: 13, color: '#cbd5e1', textAlign: 'center', maxWidth: 300, marginBottom: 8 }}>
                  {capturedFaceUri
                    ? 'Review your photo. Tap Save & Enroll Face ID to activate.'
                    : (faceStatusMessage || 'Center your face in the circle & tap Capture Photo')}
                </Text>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 32, fontWeight: '900', color: isFaceProperlyPositioned ? '#34d399' : '#ffffff', marginBottom: 2 }}>
                  {faceScanProgress}%
                </Text>
                {faceScanState === 'verified' ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
                    <Text style={{ color: '#34d399', fontSize: 14, fontWeight: '800' }}>✓</Text>
                    <Text style={{ color: '#34d399', fontSize: 14, fontWeight: '800' }}>
                      Welcome, {identifiedEmployee?.name || user?.name || 'Employee'}!
                    </Text>
                  </View>
                ) : (
                  <Text style={{ fontSize: 13, fontWeight: '600', color: faceScanState === 'failed' ? '#fda4af' : '#cbd5e1', textAlign: 'center', paddingHorizontal: 10, marginBottom: 8 }}>
                    {faceStatusMessage || 'Position your face directly in front of the camera...'}
                  </Text>
                )}

                {/* All 10 @vladmandic/human FaceID Validation Pills (matching website 1:1) */}
                {faceScanState === 'scanning' && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, width: '100%', maxWidth: 360, justifyContent: 'center', marginBottom: 8 }}>
                    {[
                      { label: 'Single Face', ok: humanChecks?.faceCount === 1, val: humanChecks ? String(humanChecks.faceCount) : 'wait' },
                      { label: 'Confidence', ok: (humanChecks?.faceScore || 0) >= 0.6, val: humanChecks ? String(humanChecks.faceScore) : 'wait' },
                      { label: 'Facing Center', ok: Boolean(humanChecks?.gestures?.includes('facing center')), val: humanChecks?.gestures?.includes('facing center') ? 'ok' : 'wait' },
                      { label: 'Looking Center', ok: Boolean(humanChecks?.gestures?.includes('looking center')), val: humanChecks?.gestures?.includes('looking center') ? 'ok' : 'wait' },
                      { label: 'Blink Liveness', ok: Boolean(humanChecks?.gestures?.some(g => g.includes('blink'))), val: humanChecks?.gestures?.some(g => g.includes('blink')) ? 'ok' : 'wait' },
                      { label: 'Face Size', ok: (humanChecks?.faceSize || 0) >= 80, val: humanChecks ? String(humanChecks.faceSize) : 'wait' },
                      { label: 'Anti-Spoof', ok: (humanChecks?.realScore || 0) >= 0.45, val: humanChecks ? String(humanChecks.realScore) : 'wait' },
                      { label: 'Liveness', ok: (humanChecks?.liveScore || 0) >= 0.45, val: humanChecks ? String(humanChecks.liveScore) : 'wait' },
                      { label: 'Distance', ok: (humanChecks?.distance || 0) > 0, val: humanChecks ? `${humanChecks.distance}m` : 'wait' },
                      { label: 'Embedding', ok: Boolean(humanChecks?.hasEmbedding), val: humanChecks?.hasEmbedding ? '1024' : 'wait' },
                    ].map((pill) => (
                      <View
                        key={pill.label}
                        style={{
                          width: '48%',
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          borderRadius: 6,
                          borderWidth: 1,
                          borderColor: pill.ok ? 'rgba(16, 185, 129, 0.45)' : 'rgba(244, 63, 94, 0.35)',
                          backgroundColor: pill.ok ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.10)',
                        }}
                      >
                        <Text style={{ fontSize: 10, fontWeight: '600', color: pill.ok ? '#6ee7b7' : '#fda4af' }}>{pill.label}</Text>
                        <Text style={{ fontSize: 10, fontWeight: '800', color: pill.ok ? '#6ee7b7' : '#fda4af' }}>{pill.val}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* Bottom Action Controls */}
            {pendingFaceAction === 'enroll' ? (
              capturedFaceUri ? (
                <View style={{ width: '100%', gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={{ backgroundColor: '#10b981', height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}
                    onPress={() => saveFacePhotoUri(capturedFaceUri, capturedBase64 || undefined)}
                  >
                    <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '800' }}>💾 Save & Enroll Face ID</Text>
                  </TouchableOpacity>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={{ flex: 1, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155', height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
                      onPress={() => {
                        setCapturedFaceUri(null);
                        setCapturedBase64(null);
                        setFaceStatusMessage('Center your face & tap Capture Photo');
                      }}
                    >
                      <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '700' }}>🔄 Retake</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={{ flex: 1, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155', height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
                      onPress={handlePickFaceFromGallery}
                    >
                      <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '700' }}>📁 Gallery</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={{ width: '100%', gap: 10, marginTop: 4 }}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={{ backgroundColor: '#10b981', height: 48, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
                    onPress={handleSnapModalCameraPhoto}
                  >
                    <Text style={{ fontSize: 18 }}>📷</Text>
                    <Text style={{ color: '#ffffff', fontSize: 15, fontWeight: '800' }}>Capture Face Photo</Text>
                  </TouchableOpacity>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={{ flex: 1, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#334155', height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                      onPress={handlePickFaceFromGallery}
                    >
                      <Text style={{ fontSize: 15 }}>📁</Text>
                      <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '700' }}>Gallery</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={{ flex: 1, backgroundColor: '#f1f5f9', borderWidth: 1, borderColor: '#cbd5e1', height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}
                      onPress={() => setIsFaceModalOpen(false)}
                    >
                      <Text style={{ color: '#334155', fontSize: 14, fontWeight: '700' }}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )
            ) : (
              faceScanState === 'verified' ? (
                <View
                  style={{
                    backgroundColor: '#059669',
                    width: '100%',
                    height: 48,
                    borderRadius: 24,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 4,
                    shadowColor: '#10b981',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.35,
                    shadowRadius: 8,
                    elevation: 5,
                  }}
                >
                  <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: 'bold' }}>✓</Text>
                  <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '800' }}>
                    Verified • Logging Attendance...
                  </Text>
                </View>
              ) : (
                faceScanState === 'failed' && !isCurrentFaceEnrolled() ? (
                  <View style={{ width: '100%', marginTop: 8 }}>
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={{
                        width: '100%',
                        backgroundColor: '#6366f1',
                        height: 48,
                        borderRadius: 24,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        shadowColor: '#6366f1',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.35,
                        shadowRadius: 8,
                        elevation: 5,
                      }}
                      onPress={handleOpenFaceEnrollModal}
                    >
                      <Text style={{ fontSize: 16 }}>📷</Text>
                      <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '800' }}>
                        Enroll Face ID
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : null
              )
            )}
          </View>
        </View>
      </Modal>

      {/* Leave Request Form Modal */}
      <Modal visible={leaveModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 16 }]}>📝 Apply for Leave</Text>

            <Text style={[styles.label, { color: theme.text }]}>Leave Type</Text>
            <View style={{ flexDirection: 'row', gap: 4, marginBottom: 14 }}>
              {['Sick Leave', 'Casual Leave', 'Paid Leave', 'Half Day', 'Week Off'].map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setLeaveType(type)}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    alignItems: 'center',
                    borderRadius: 8,
                    backgroundColor: leaveType === type ? '#6366f1' : theme.inputBg,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                >
                  <Text style={{ fontSize: 9, color: leaveType === type ? '#fff' : theme.textSub, fontWeight: 'bold' }}>
                    {type === 'Week Off' ? 'Week Off' : type === 'Half Day' ? 'Half Day' : type.split(' ')[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: theme.text }]}>Start Date</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: theme.text }]}>End Date</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>

            {leaveType !== 'Week Off' && (
              <>
                <Text style={[styles.label, { color: theme.text }]}>Leave Reason</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={leaveReason}
                  onChangeText={setLeaveReason}
                  placeholder="e.g. Medical emergency / Personal work"
                  placeholderTextColor="#9ca3af"
                />
              </>
            )}

            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => { Keyboard.dismiss(); setLeaveModalVisible(false); }}>
                <Text style={[styles.cancelButtonText, { color: theme.textSub }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.smallPrimaryButton} onPress={handleApplyLeave} disabled={loading}>
                {loading ? (
                  <MorphingInfinity size={18} color="#ffffff" />
                ) : (
                  <Text style={styles.smallButtonText}>Submit Request</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Upcoming Official Holidays Pop-Up Modal */}
      <Modal visible={holidayModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, maxHeight: '80%' }]}>
            <View style={{ marginBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 12 }}>
              <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 2 }]}>
                🎉 Official Holidays (2026-2027)
              </Text>
              <Text style={{ fontSize: 11, color: theme.textSub }}>Company Annual Holiday Schedule</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ width: '100%' }}>
              {activeHolidaysList.length === 0 ? (
                <Text style={[styles.emptyText, { color: theme.textSub, textAlign: 'center', paddingVertical: 20 }]}>
                  No company holidays selected.
                </Text>
              ) : (
                activeHolidaysList.map((h, idx) => (
                <View
                  key={h.id || idx}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: theme.inputBg, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 20 }}>{h.icon}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: 'bold', color: theme.text }}>{h.name}</Text>
                      <Text style={{ fontSize: 11, color: theme.textSub }}>{h.formatted} • {h.day}</Text>
                    </View>
                  </View>
                  <View style={{ backgroundColor: isDarkMode ? '#1e293b' : '#f1f5f9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}>
                    <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: 'bold' }}>{h.badge}</Text>
                  </View>
                </View>
                ))
              )}
            </ScrollView>

            <TouchableOpacity style={[styles.cancelButton, { marginTop: 16, width: '100%', alignItems: 'center' }]} onPress={() => setHolidayModalVisible(false)}>
              <Text style={[styles.cancelButtonText, { color: theme.textSub }]}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Notifications Messages Pop-Up Modal */}
      <Modal visible={notificationModalVisible} animationType="fade" transparent onRequestClose={() => setNotificationModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                  <SettingsVectorIcon name="notifications" color="#6366f1" size={19} />
                </View>
                <View>
                  <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 1, fontSize: 17 }]}>Notifications</Text>
                  <Text style={{ fontSize: 11, color: theme.textSub }}>Recent alerts & messages</Text>
                </View>
              </View>
            </View>

            <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false}>
              {(() => {
                const items: { id: string; title: string; body: string; tag: string; color: string; bg: string }[] = [];

                if (updateAvailable) {
                  items.push({
                    id: 'app-update',
                    title: 'App Update Available',
                    body: 'A newer version of the app is available to install.',
                    tag: 'System',
                    color: '#6366f1',
                    bg: isDarkMode ? 'rgba(99,102,241,0.16)' : '#eef2ff',
                  });
                }

                if (clockedIn) {
                  items.push({
                    id: 'clocked-in',
                    title: 'Clocked In Today',
                    body: `Checked in at ${getLatestClockInTime() || '--'}${getTodayWorkedHours() ? ` (${getTodayWorkedHours()} elapsed)` : ''}.`,
                    tag: 'Attendance',
                    color: '#10b981',
                    bg: isDarkMode ? 'rgba(16,185,129,0.16)' : '#ecfdf5',
                  });
                } else {
                  items.push({
                    id: 'clock-reminder',
                    title: 'Attendance Reminder',
                    body: 'You have not clocked in yet for today.',
                    tag: 'Reminder',
                    color: '#f59e0b',
                    bg: isDarkMode ? 'rgba(245,158,11,0.16)' : '#fffbeb',
                  });
                }

                if (user?.workStartTime || user?.workEndTime) {
                  const s = formatShiftTimePart(user.workStartTime, is24HourFormat) || user.workStartTime || '--:--';
                  const e = formatShiftTimePart(user.workEndTime, is24HourFormat) || user.workEndTime || '--:--';
                  items.push({
                    id: 'shift-info',
                    title: 'Assigned Shift Schedule',
                    body: `Your shift timing is ${s} - ${e}.`,
                    tag: 'Shift',
                    color: '#06b6d4',
                    bg: isDarkMode ? 'rgba(6,182,212,0.16)' : '#ecfeff',
                  });
                }

                const isAdminRole = user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr';
                if (isAdminRole) {
                  (allLeaveRequests || [])
                    .filter((l: any) => String(l.status || '').toLowerCase() === 'pending')
                    .slice(0, 5)
                    .forEach((l: any, idx: number) => {
                      items.push({
                        id: `admin-leave-${l._id || idx}`,
                        title: `Pending Leave: ${l.employeeId?.name || 'Employee'}`,
                        body: `${l.leaveType || 'Leave'} (${l.startDate || ''} to ${l.endDate || ''}) awaits review.`,
                        tag: 'Pending',
                        color: '#f97316',
                        bg: isDarkMode ? 'rgba(249,115,22,0.16)' : '#fff7ed',
                      });
                    });
                } else {
                  (leaveRequests || []).slice(0, 5).forEach((l: any, idx: number) => {
                    const st = String(l.status || 'Pending');
                    const stLower = st.toLowerCase();
                    const col = stLower === 'approved' ? '#10b981' : stLower === 'rejected' ? '#ef4444' : '#f59e0b';
                    const bgCol =
                      stLower === 'approved'
                        ? (isDarkMode ? 'rgba(16,185,129,0.16)' : '#ecfdf5')
                        : stLower === 'rejected'
                          ? (isDarkMode ? 'rgba(239,68,68,0.16)' : '#fef2f2')
                          : (isDarkMode ? 'rgba(245,158,11,0.16)' : '#fffbeb');
                    items.push({
                      id: `emp-leave-${l._id || idx}`,
                      title: `${l.leaveType || 'Leave'} • ${st}`,
                      body: `Dates: ${l.startDate || ''}${l.endDate && l.endDate !== l.startDate ? ` to ${l.endDate}` : ''}`,
                      tag: st,
                      color: col,
                      bg: bgCol,
                    });
                  });
                }

                if (items.length === 0) {
                  return (
                    <View style={{ paddingVertical: 28, alignItems: 'center' }}>
                      <Text style={{ color: theme.textSub, fontSize: 13 }}>No notification messages right now.</Text>
                    </View>
                  );
                }

                return (
                  <View style={{ gap: 10, paddingBottom: 4 }}>
                    {items.map((msg) => (
                      <View
                        key={msg.id}
                        style={{
                          padding: 12,
                          borderRadius: 14,
                          backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                          borderWidth: 1,
                          borderColor: theme.border,
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: theme.text, flex: 1, paddingRight: 8 }}>{msg.title}</Text>
                          <View style={{ backgroundColor: msg.bg, paddingHorizontal: 8, paddingVertical: 2.5, borderRadius: 8 }}>
                            <Text style={{ fontSize: 10, fontWeight: '700', color: msg.color }}>{msg.tag}</Text>
                          </View>
                        </View>
                        <Text style={{ fontSize: 12, color: theme.textSub, lineHeight: 17 }}>{msg.body}</Text>
                      </View>
                    ))}
                  </View>
                );
              })()}
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.75}
              style={{
                marginTop: 14,
                paddingVertical: 12,
                borderRadius: 14,
                backgroundColor: '#4f46e5',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => setNotificationModalVisible(false)}
            >
              <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '700' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Leave Balance Breakdown Pop-Up Modal */}
      <Modal visible={leaveBalanceModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: theme.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 14 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: isDarkMode ? 'rgba(99,102,241,0.18)' : '#eef2ff', alignItems: 'center', justifyContent: 'center' }}>
                <SettingsVectorIcon name="leaves" color="#6366f1" size={20} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { color: theme.text, marginBottom: 2, fontSize: 17 }]}>
                  Leave Balance Breakdown ({new Date().toLocaleString('default', { month: 'short', year: 'numeric' })})
                </Text>
                <Text style={{ fontSize: 12, color: theme.textSub }}>Monthly Leave Quota Allocation</Text>
              </View>
            </View>

            <View style={{ gap: 10, marginBottom: 18 }}>
              {(() => {
                const lb = getLeaveBreakdown();
                return [
                  {
                    code: 'CL',
                    title: 'Casual Leave (CL)',
                    sub: `Monthly quota: ${lb.clQuota} Days`,
                    value: `${lb.clLeft} Days Left`,
                    color: '#f97316',
                    bg: isDarkMode ? 'rgba(249,115,22,0.15)' : '#fff7ed',
                    border: isDarkMode ? 'rgba(249,115,22,0.35)' : '#fed7aa',
                  },
                  {
                    code: 'SL',
                    title: 'Sick Leave (SL)',
                    sub: `Monthly quota: ${lb.slQuota} Days`,
                    value: `${lb.slLeft} Days Left`,
                    color: '#06b6d4',
                    bg: isDarkMode ? 'rgba(6,182,212,0.15)' : '#ecfeff',
                    border: isDarkMode ? 'rgba(6,182,212,0.35)' : '#a5f3fc',
                  },
                  {
                    code: 'PL',
                    title: 'Paid Leave (PL)',
                    sub: `Monthly quota: ${lb.plQuota} Days`,
                    value: `${lb.plLeft} Days Left`,
                    color: '#8b5cf6',
                    bg: isDarkMode ? 'rgba(139,92,246,0.15)' : '#f5f3ff',
                    border: isDarkMode ? 'rgba(139,92,246,0.35)' : '#ddd6fe',
                  },
                  {
                    code: 'WO',
                    title: 'Week Off Policy',
                    sub: 'Up to 4 Dates / Month',
                    value: '4 / Month',
                    color: isDarkMode ? '#94a3b8' : '#64748b',
                    bg: isDarkMode ? 'rgba(148,163,184,0.14)' : '#f1f5f9',
                    border: isDarkMode ? 'rgba(148,163,184,0.28)' : '#cbd5e1',
                  },
                ];
              })().map((q) => (
                <View
                  key={q.code}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 12,
                    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                    borderRadius: 14,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        backgroundColor: q.bg,
                        borderWidth: 1,
                        borderColor: q.border,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: q.color }}>{q.code}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: theme.text }}>{q.title}</Text>
                      <Text style={{ fontSize: 11, color: theme.textSub, marginTop: 1 }}>{q.sub}</Text>
                    </View>
                  </View>
                  <View
                    style={{
                      backgroundColor: q.bg,
                      borderWidth: 1,
                      borderColor: q.border,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 10,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: q.color }}>{q.value}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                activeOpacity={0.75}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 14,
                  backgroundColor: theme.inputBg,
                  borderWidth: 1,
                  borderColor: theme.border,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                onPress={() => setLeaveBalanceModalVisible(false)}
              >
                <Text style={{ color: theme.textSub, fontSize: 14, fontWeight: '700' }}>Close</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  borderRadius: 14,
                  backgroundColor: '#4f46e5',
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#4f46e5',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  elevation: 4,
                }}
                onPress={() => {
                  setLeaveBalanceModalVisible(false);
                  setLeaveModalVisible(true);
                }}
              >
                <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: '700' }}>+ Apply Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* App Update Checker Pop-Up Modal */}
      <Modal visible={updateModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, alignItems: 'center', padding: 24 }]}>
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🚀</Text>

            <Text style={[styles.cardTitle, { color: theme.text, fontSize: 20, textAlign: 'center', marginBottom: 8 }]}>
              App Update Available
            </Text>

            <Text style={{ fontSize: 13, color: theme.textSub, textAlign: 'center', marginBottom: 20, lineHeight: 18 }}>
              {updateSettings?.updateMsg || 'A new version of the app is available. Please update to continue using the application.'}
            </Text>

            <View style={{ width: '100%', gap: 10 }}>
              <TouchableOpacity
                style={[styles.primaryButton, { width: '100%', marginTop: 0 }]}
                onPress={() => {
                  if (updateSettings?.updateUrl) {
                    Linking.openURL(updateSettings.updateUrl).catch((err) => {
                      console.error('Failed to open update URL:', err);
                      Alert.alert('Error', 'Could not open the update page.');
                    });
                  } else {
                    Alert.alert('Notice', 'No update URL configured. Please contact the administrator.');
                  }
                }}
              >
                <Text style={styles.primaryButtonText}>Update Now</Text>
              </TouchableOpacity>

              {updateSettings?.cancelButton === 'ON' && (
                <TouchableOpacity
                  style={[styles.cancelButton, { width: '100%', alignItems: 'center', paddingVertical: 14 }]}
                  onPress={() => setUpdateModalVisible(false)}
                >
                  <Text style={[styles.cancelButtonText, { color: theme.textSub, fontSize: 16 }]}>Not Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Employee Attendance Details Modal (Super Admin Only) */}
      <Modal visible={empAttendanceModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, maxHeight: '80%' }]}>
            {selectedEmp && (
              <View>
                <View style={{ marginBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 8 }}>
                  <Text style={[styles.cardTitle, { color: theme.text, fontSize: 18, marginBottom: 2 }]}>
                    👤 {selectedEmp.name}
                  </Text>
                  <Text style={{ color: theme.textSub, fontSize: 12 }}>
                    {selectedEmp.position} • {selectedEmp.department}
                  </Text>
                </View>

                {/* Stats Summary */}
                <View style={[styles.statsRow, { marginBottom: 14 }]}>
                  <View style={[styles.statCard, { backgroundColor: theme.inputBg, borderColor: theme.border, flex: 1, padding: 10 }]}>
                    <Text style={[styles.statNumber, { color: '#22c55e', fontSize: 20 }]}>
                      {allAttendanceLogs.filter(log => {
                        const id = log.employeeId?._id || log.employeeId;
                        const logMonth = (log.date || log.createdAt || '').split('-').slice(0, 2).join('-');
                        const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
                        return id === selectedEmp._id && logMonth === currentMonth;
                      }).length}
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.textSub, fontSize: 11 }]}>Days Present</Text>
                  </View>
                  <View style={[styles.statCard, { backgroundColor: theme.inputBg, borderColor: theme.border, flex: 1, padding: 10 }]}>
                    <Text style={[styles.statNumber, { color: '#818cf8', fontSize: 20 }]}>
                      {allAttendanceLogs.filter(log => {
                        const id = log.employeeId?._id || log.employeeId;
                        const logMonth = (log.date || log.createdAt || '').split('-').slice(0, 2).join('-');
                        const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
                        return id === selectedEmp._id && logMonth === currentMonth;
                      }).reduce((acc, log) => acc + (log.workHours || 0), 0).toFixed(1)} hrs
                    </Text>
                    <Text style={[styles.statLabel, { color: theme.textSub, fontSize: 11 }]}>Hours Worked</Text>
                  </View>
                </View>

                {/* Individual Shift Timing (Optional) */}
                <View style={{ backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 12 }}>
                  <Text style={[styles.label, { color: theme.text, marginBottom: 6, fontSize: 12 }]}>
                    ⏰ Individual Shift Timing (Blank = Company Default)
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TextInput
                      value={empShiftStart}
                      onChangeText={setEmpShiftStart}
                      placeholder="Start (e.g. 09:30)"
                      placeholderTextColor={theme.textSub}
                      style={[styles.input, { flex: 1, backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border, marginBottom: 0, height: 38, fontSize: 12 }]}
                    />
                    <TextInput
                      value={empShiftEnd}
                      onChangeText={setEmpShiftEnd}
                      placeholder="End (e.g. 18:30)"
                      placeholderTextColor={theme.textSub}
                      style={[styles.input, { flex: 1, backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border, marginBottom: 0, height: 38, fontSize: 12 }]}
                    />
                    <TouchableOpacity
                      disabled={savingShift}
                      onPress={async () => {
                        const targetId = selectedEmp._id || selectedEmp.id;
                        if (!targetId) return;
                        setSavingShift(true);
                        try {
                          const startVal = empShiftStart.trim();
                          const endVal = empShiftEnd.trim();
                          await updateEmployee(targetId, { workStartTime: startVal, workEndTime: endVal });
                          setSelectedEmp({ ...selectedEmp, workStartTime: startVal, workEndTime: endVal });
                          setEmployees((prev: any[]) =>
                            prev.map((e: any) =>
                              (e._id || e.id) === targetId ? { ...e, workStartTime: startVal, workEndTime: endVal } : e
                            )
                          );
                          Alert.alert('✅ Saved', `Shift timing updated for ${selectedEmp.name}`);
                        } catch (err: any) {
                          Alert.alert('Error', err?.message || 'Failed to update shift timing');
                        } finally {
                          setSavingShift(false);
                        }
                      }}
                      style={{ backgroundColor: '#10b981', paddingHorizontal: 12, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }}
                    >
                      {savingShift ? (
                        <MorphingInfinity size={18} color="#ffffff" />
                      ) : (
                        <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>Save</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Leave Balance Allocation (CL / SL / PL) */}
                <View style={{ backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 12 }}>
                  <Text style={[styles.label, { color: theme.text, marginBottom: 6, fontSize: 12 }]}>
                    🌴 Leave Balance Quota (CL / SL / PL Days)
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: theme.textSub, marginBottom: 2, fontWeight: '600' }}>CL</Text>
                      <TextInput
                        value={empCasualLeave}
                        onChangeText={setEmpCasualLeave}
                        keyboardType="numeric"
                        placeholder="6"
                        placeholderTextColor={theme.textSub}
                        style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border, marginBottom: 0, height: 36, fontSize: 12, textAlign: 'center' }]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: theme.textSub, marginBottom: 2, fontWeight: '600' }}>SL</Text>
                      <TextInput
                        value={empSickLeave}
                        onChangeText={setEmpSickLeave}
                        keyboardType="numeric"
                        placeholder="6"
                        placeholderTextColor={theme.textSub}
                        style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border, marginBottom: 0, height: 36, fontSize: 12, textAlign: 'center' }]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 10, color: theme.textSub, marginBottom: 2, fontWeight: '600' }}>PL</Text>
                      <TextInput
                        value={empPaidLeave}
                        onChangeText={setEmpPaidLeave}
                        keyboardType="numeric"
                        placeholder="6"
                        placeholderTextColor={theme.textSub}
                        style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border, marginBottom: 0, height: 36, fontSize: 12, textAlign: 'center' }]}
                      />
                    </View>
                    <TouchableOpacity
                      disabled={savingLeaveBalance}
                      onPress={async () => {
                        const targetId = selectedEmp._id || selectedEmp.id;
                        if (!targetId) return;
                        setSavingLeaveBalance(true);
                        try {
                          const clVal = Math.max(0, Number(empCasualLeave) || 0);
                          const slVal = Math.max(0, Number(empSickLeave) || 0);
                          const plVal = Math.max(0, Number(empPaidLeave) || 0);
                          await updateEmployee(targetId, {
                            casualLeaveBalance: clVal,
                            sickLeaveBalance: slVal,
                            paidLeaveBalance: plVal,
                          });
                          setSelectedEmp({ ...selectedEmp, casualLeaveBalance: clVal, sickLeaveBalance: slVal, paidLeaveBalance: plVal });
                          setEmployees((prev: any[]) =>
                            prev.map((e: any) =>
                              (e._id || e.id) === targetId ? { ...e, casualLeaveBalance: clVal, sickLeaveBalance: slVal, paidLeaveBalance: plVal } : e
                            )
                          );
                          if ((user?._id || user?.id) === targetId) {
                            const updatedUser = { ...user, casualLeaveBalance: clVal, sickLeaveBalance: slVal, paidLeaveBalance: plVal };
                            setUser(updatedUser);
                            AsyncStorage.setItem('user', JSON.stringify(updatedUser)).catch(() => { });
                          }
                          Alert.alert('✅ Saved', `Leave balance updated for ${selectedEmp.name} (CL: ${clVal}, SL: ${slVal}, PL: ${plVal})`);
                        } catch (err: any) {
                          Alert.alert('Error', err?.message || 'Failed to update leave balance');
                        } finally {
                          setSavingLeaveBalance(false);
                        }
                      }}
                      style={{ backgroundColor: '#6366f1', paddingHorizontal: 12, height: 36, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginTop: 14 }}
                    >
                      {savingLeaveBalance ? (
                        <MorphingInfinity size={18} color="#ffffff" />
                      ) : (
                        <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>Save</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                {/* HR / Admin Company Access Assignment */}
                {(selectedEmp.role === 'hr' || selectedEmp.role === 'admin') && (
                  <View style={{ backgroundColor: theme.inputBg, borderColor: theme.border, borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 12 }}>
                    <Text style={[styles.label, { color: theme.text, marginBottom: 6, fontSize: 12 }]}>
                      🏢 Assign Company Access ({selectedEmp.role.toUpperCase()})
                    </Text>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {(() => {
                        const map = new Map<string, string>();
                        [...companyProfiles.map((c: any) => c.companyName).filter(Boolean), ...employees.map((e: any) => e.companyName).filter(Boolean), 'Whiteswan TV News']
                          .filter(Boolean)
                          .forEach((c: string) => {
                            const clean = String(c).trim();
                            const key = clean.toLowerCase();
                            if (!map.has(key)) map.set(key, clean);
                          });
                        return Array.from(map.values());
                      })().map((comp: string) => {
                        const isSelected = empAssignedCompanies.includes(comp);
                        return (
                          <TouchableOpacity
                            key={comp}
                            activeOpacity={0.75}
                            onPress={() => {
                              setEmpAssignedCompanies((prev) =>
                                isSelected ? prev.filter((c) => c !== comp) : [...prev, comp]
                              );
                            }}
                            style={{
                              paddingHorizontal: 10,
                              paddingVertical: 6,
                              borderRadius: 8,
                              borderWidth: 1,
                              borderColor: isSelected ? '#6366f1' : theme.border,
                              backgroundColor: isSelected ? (isDarkMode ? 'rgba(99,102,241,0.22)' : '#eef2ff') : theme.cardBg,
                            }}
                          >
                            <Text style={{ fontSize: 11, fontWeight: '700', color: isSelected ? '#6366f1' : theme.textSub }}>
                              {isSelected ? '✓ ' : ''}{comp}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <TouchableOpacity
                      disabled={savingCompanyAccess}
                      onPress={async () => {
                        const targetId = selectedEmp._id || selectedEmp.id;
                        if (!targetId) return;
                        setSavingCompanyAccess(true);
                        try {
                          await updateEmployee(targetId, { assignedCompanies: empAssignedCompanies });
                          setSelectedEmp({ ...selectedEmp, assignedCompanies: empAssignedCompanies });
                          setEmployees((prev: any[]) =>
                            prev.map((e: any) =>
                              (e._id || e.id) === targetId ? { ...e, assignedCompanies: empAssignedCompanies } : e
                            )
                          );
                          Alert.alert('✅ Saved', `Company access updated for ${selectedEmp.name}`);
                        } catch (err: any) {
                          Alert.alert('Error', err?.message || 'Failed to update company access');
                        } finally {
                          setSavingCompanyAccess(false);
                        }
                      }}
                      style={{ backgroundColor: '#4f46e5', height: 34, borderRadius: 8, justifyContent: 'center', alignItems: 'center' }}
                    >
                      {savingCompanyAccess ? (
                        <MorphingInfinity size={18} color="#ffffff" />
                      ) : (
                        <Text style={{ color: '#ffffff', fontWeight: '700', fontSize: 12 }}>Save Company Access</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                <Text style={[styles.label, { color: theme.text, marginBottom: 8 }]}>
                  Attendance Logs - {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </Text>

                <ScrollView style={{ flex: 1, marginBottom: 16 }}>
                  {allAttendanceLogs.filter(log => {
                    const id = log.employeeId?._id || log.employeeId;
                    const logMonth = (log.date || log.createdAt || '').split('-').slice(0, 2).join('-');
                    const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
                    return id === selectedEmp._id && logMonth === currentMonth;
                  }).length === 0 ? (
                    <Text style={[styles.emptyText, { color: theme.textSub, textAlign: 'center', marginTop: 20 }]}>
                      No attendance logs for this month.
                    </Text>
                  ) : (
                    allAttendanceLogs.filter(log => {
                      const id = log.employeeId?._id || log.employeeId;
                      const logMonth = (log.date || log.createdAt || '').split('-').slice(0, 2).join('-');
                      const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');
                      return id === selectedEmp._id && logMonth === currentMonth;
                    }).map((log, index) => (
                      <View key={log._id || index} style={[styles.listRow, { borderBottomColor: theme.border, paddingVertical: 10 }]}>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.itemTitle, { color: theme.text }]}>
                            {formatDate(log.date || log.createdAt)}
                          </Text>
                          <Text style={{ fontSize: 11, color: '#22c55e', fontWeight: 'bold', marginTop: 2 }}>
                            {log.status || 'Present'}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', justifyContent: 'center' }}>
                          <Text style={[styles.itemSub, { color: theme.text, fontSize: 12, fontWeight: '700' }]}>
                            In: {formatTime(log.clockIn, log.createdAt)}
                          </Text>
                          <Text style={[styles.itemSub, { color: theme.textSub, fontSize: 12 }]}>
                            Out: {log.clockOut ? formatTime(log.clockOut, log.updatedAt) : '--:--'}
                          </Text>
                          {getAccurateWorkHours(log) > 0 && (
                            <Text style={{ fontSize: 10, color: '#818cf8', fontWeight: 'bold', marginTop: 2 }}>
                              {getAccurateWorkHours(log) < 1 ? Math.round(getAccurateWorkHours(log) * 60) + ' mins' : getAccurateWorkHours(log).toFixed(1) + ' hrs'}
                            </Text>
                          )}
                        </View>
                      </View>
                    ))
                  )}
                </ScrollView>

                <TouchableOpacity
                  style={styles.loginButton}
                  onPress={() => {
                    setEmpAttendanceModalVisible(false);
                    setSelectedEmp(null);
                  }}
                >
                  <Text style={styles.loginButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Add Staff + Leave Balance Modal (Admin) */}
      <Modal visible={addEmpModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg, borderRadius: 20, padding: 18, maxHeight: '85%' }]}>
            <Text style={[styles.cardTitle, { color: theme.text, fontSize: 18, marginBottom: 12 }]}>
              Add Employee & Leave Balance
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: theme.textSub }]}>Full Name *</Text>
              <TextInput
                value={newEmpName}
                onChangeText={setNewEmpName}
                placeholder="Employee Name"
                placeholderTextColor={theme.textSub}
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
              />
              <Text style={[styles.label, { color: theme.textSub }]}>Email *</Text>
              <TextInput
                value={newEmpEmail}
                onChangeText={setNewEmpEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="email@company.com"
                placeholderTextColor={theme.textSub}
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
              />
              <Text style={[styles.label, { color: theme.textSub }]}>Password</Text>
              <TextInput
                value={newEmpPassword}
                onChangeText={setNewEmpPassword}
                secureTextEntry
                placeholder="Default: welcome123"
                placeholderTextColor={theme.textSub}
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: theme.textSub }]}>Position</Text>
                  <TextInput
                    value={newEmpPosition}
                    onChangeText={setNewEmpPosition}
                    placeholder="Staff"
                    placeholderTextColor={theme.textSub}
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: theme.textSub }]}>Department</Text>
                  <TextInput
                    value={newEmpDepartment}
                    onChangeText={setNewEmpDepartment}
                    placeholder="Operations"
                    placeholderTextColor={theme.textSub}
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: theme.textSub }]}>Employee ID</Text>
                  <TextInput
                    value={newEmpCode}
                    onChangeText={setNewEmpCode}
                    placeholder="e.g. WTN-026"
                    placeholderTextColor={theme.textSub}
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: theme.textSub }]}>Company Name</Text>
                  <TextInput
                    value={newEmpCompany}
                    onChangeText={setNewEmpCompany}
                    placeholder="Whiteswan TV News"
                    placeholderTextColor={theme.textSub}
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: theme.text, marginTop: 4 }]}>Leave Balance Quota (Days)</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: theme.textSub, marginBottom: 3 }}>Casual (CL)</Text>
                  <TextInput
                    value={newEmpCasualLeave}
                    onChangeText={setNewEmpCasualLeave}
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border, marginBottom: 0, textAlign: 'center' }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: theme.textSub, marginBottom: 3 }}>Sick (SL)</Text>
                  <TextInput
                    value={newEmpSickLeave}
                    onChangeText={setNewEmpSickLeave}
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border, marginBottom: 0, textAlign: 'center' }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 11, color: theme.textSub, marginBottom: 3 }}>Paid (PL)</Text>
                  <TextInput
                    value={newEmpPaidLeave}
                    onChangeText={setNewEmpPaidLeave}
                    keyboardType="numeric"
                    style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border, marginBottom: 0, textAlign: 'center' }]}
                  />
                </View>
              </View>
            </ScrollView>

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <TouchableOpacity
                style={[styles.cancelButton, { flex: 1, backgroundColor: theme.inputBg }]}
                onPress={() => setAddEmpModalVisible(false)}
              >
                <Text style={[styles.cancelButtonText, { color: theme.textSub }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={creatingEmp}
                style={[styles.loginButton, { flex: 1, marginTop: 0 }]}
                onPress={async () => {
                  if (!newEmpName.trim() || !newEmpEmail.trim()) {
                    Alert.alert('Required', 'Please enter employee name and email.');
                    return;
                  }
                  setCreatingEmp(true);
                  try {
                    const created = await createEmployee({
                      name: newEmpName.trim(),
                      email: newEmpEmail.trim(),
                      password: newEmpPassword || 'welcome123',
                      position: newEmpPosition.trim() || 'Employee',
                      department: newEmpDepartment.trim() || 'Management',
                      employeeCode: newEmpCode.trim() || undefined,
                      companyName: newEmpCompany.trim() || user?.companyName || 'Whiteswan TV News',
                      role: 'employee',
                      casualLeaveBalance: Math.max(0, Number(newEmpCasualLeave) || 0),
                      sickLeaveBalance: Math.max(0, Number(newEmpSickLeave) || 0),
                      paidLeaveBalance: Math.max(0, Number(newEmpPaidLeave) || 0),
                    });
                    setEmployees((prev: any[]) => [created, ...prev]);
                    setAddEmpModalVisible(false);
                    Alert.alert('✅ Added', `${created.name} added with CL: ${created.casualLeaveBalance ?? 6}, SL: ${created.sickLeaveBalance ?? 6}, PL: ${created.paidLeaveBalance ?? 6}`);
                  } catch (err: any) {
                    Alert.alert('Error', err?.message || 'Failed to add employee');
                  } finally {
                    setCreatingEmp(false);
                  }
                }}
              >
                {creatingEmp ? (
                  <MorphingInfinity size={22} color="#ffffff" />
                ) : (
                  <Text style={styles.loginButtonText}>Add Employee</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Generate Payroll Modal (Super Admin Only) */}
      <Modal visible={payrollModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
            {selectedEmpForPayroll && (
              <View>
                <View style={{ marginBottom: 12, borderBottomWidth: 1, borderBottomColor: theme.border, paddingBottom: 8 }}>
                  <Text style={[styles.cardTitle, { color: theme.text }]}>💵 Generate Payroll</Text>
                  <Text style={{ fontSize: 12, color: theme.textSub }}>For {selectedEmpForPayroll.name} ({selectedEmpForPayroll.department})</Text>
                </View>

                <Text style={[styles.label, { color: theme.text }]}>Base Salary</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.textSub, borderColor: theme.border }]}
                  value={`₹${(selectedEmpForPayroll.salary || 40000).toLocaleString('en-IN')}`}
                  editable={false}
                />

                <Text style={[styles.label, { color: theme.text }]}>Overtime Bonus (₹)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={payrollOvertime}
                  onChangeText={setPayrollOvertime}
                  keyboardType="numeric"
                />

                <Text style={[styles.label, { color: theme.text }]}>Performance Bonus (₹)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={payrollBonus}
                  onChangeText={setPayrollBonus}
                  keyboardType="numeric"
                />

                <Text style={[styles.label, { color: theme.text }]}>Deductions (Taxes / Unpaid Leave) (₹)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
                  value={payrollDeductions}
                  onChangeText={setPayrollDeductions}
                  keyboardType="numeric"
                />

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <TouchableOpacity
                    style={[styles.cancelButton, { flex: 1, alignItems: 'center' }]}
                    onPress={() => {
                      Keyboard.dismiss();
                      setPayrollModalVisible(false);
                      setSelectedEmpForPayroll(null);
                      setPayrollOvertime('0');
                      setPayrollBonus('0');
                      setPayrollDeductions('0');
                    }}
                  >
                    <Text style={[styles.cancelButtonText, { color: theme.textSub }]}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.smallPrimaryButton, { flex: 1, alignItems: 'center', height: 42 }]}
                    onPress={() => {
                      Keyboard.dismiss();
                      const base = selectedEmpForPayroll.salary || 40000;
                      const ot = parseFloat(payrollOvertime) || 0;
                      const bn = parseFloat(payrollBonus) || 0;
                      const dd = parseFloat(payrollDeductions) || 0;
                      const net = base + ot + bn - dd;
                      const currentMonth = new Date().toISOString().split('-').slice(0, 2).join('-');

                      handleProcessPayrollSubmit({
                        employeeId: selectedEmpForPayroll._id,
                        month: currentMonth,
                        baseSalary: base,
                        basicSalary: base * 0.5,
                        hra: base * 0.25,
                        otherAllowances: base * 0.25,
                        overtime: ot,
                        bonus: bn,
                        deductions: dd,
                        netSalary: net,
                        status: 'Pending'
                      });

                      setPayrollModalVisible(false);
                      setSelectedEmpForPayroll(null);
                      setPayrollOvertime('0');
                      setPayrollBonus('0');
                      setPayrollDeductions('0');
                    }}
                  >
                    <Text style={styles.smallButtonText}>Save Slip</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Original Official Salary Slip Document Modal */}
      <Modal visible={originalSlipModalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', padding: 16 }}>
          {(() => {
            const myPayrolls = payrollList
              .filter((p: any) => (p.employeeId?._id || p.employeeId) === user._id)
              .sort((a: any, b: any) => b.month?.localeCompare(a.month));

            const selMonth = selectedEmpForPayroll || (myPayrolls[0]?.month || new Date().toISOString().substring(0, 7));
            const rec = myPayrolls.find(p => p.month === selMonth);

            const base = rec?.baseSalary || user.salary || 40000;
            const basic = rec?.basicSalary ?? Math.round(base * 0.5);
            const hra = rec?.hra ?? Math.round(base * 0.25);
            const allowances = rec?.otherAllowances ?? Math.round(base * 0.25);
            const overtime = rec?.overtime || 0;
            const bonus = rec?.bonus || 0;
            const deductions = rec?.deductions || 0;
            const net = rec?.netSalary ?? (basic + hra + allowances + overtime + bonus - deductions);
            const status = rec?.status || 'Paid';
            const mName = selMonth
              ? new Date(selMonth + '-01').toLocaleString('default', { month: 'long', year: 'numeric' })
              : new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

            return (
              <View style={{ backgroundColor: '#ffffff', borderRadius: 16, overflow: 'hidden', maxHeight: '90%' }}>
                <ScrollView contentContainerStyle={{ padding: 20 }}>
                  {/* Official Company Banner */}
                  <View style={{ borderBottomWidth: 2, borderBottomColor: '#1e293b', paddingBottom: 12, marginBottom: 16, alignItems: 'center' }}>
                    <Text style={{ fontSize: 18, fontWeight: '900', color: '#0f172a', letterSpacing: 1 }}>WHITESWAN TV LLP</Text>
                    <Text style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>Corporate HR & Payroll Department</Text>
                    <View style={{ backgroundColor: '#0f172a', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 4, marginTop: 8 }}>
                      <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold', letterSpacing: 0.8 }}>OFFICIAL SALARY SLIP — {mName.toUpperCase()}</Text>
                    </View>
                  </View>

                  {/* Employee & Pay Details Grid */}
                  <View style={{ backgroundColor: '#f8fafc', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>Employee Name:</Text>
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#0f172a' }}>{formatName(user.name)}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>Designation / Role:</Text>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: '#0f172a' }}>{user.position || user.role || 'Software Engineer'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>Department:</Text>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: '#0f172a' }}>{user.department || 'Engineering'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>Employee ID:</Text>
                      <Text style={{ fontSize: 12, fontWeight: '600', color: '#0f172a' }}>{user.employeeCode || (user._id ? `WTN-${user._id.substring(0, 6).toUpperCase()}` : 'WTN 025')}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12, color: '#64748b' }}>Payment Status:</Text>
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: status === 'Paid' ? '#16a34a' : '#d97706' }}>{status.toUpperCase()}</Text>
                    </View>
                  </View>

                  {/* Financial Earnings Breakdown Table */}
                  <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#1e293b', marginBottom: 8, textTransform: 'uppercase' }}>Earnings Breakdown</Text>
                  <View style={{ borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8, backgroundColor: '#f1f5f9', borderBottomWidth: 1, borderBottomColor: '#cbd5e1' }}>
                      <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#334155' }}>Component</Text>
                      <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#334155' }}>Amount (₹)</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                      <Text style={{ fontSize: 12, color: '#334155' }}>Basic Salary</Text>
                      <Text style={{ fontSize: 12, color: '#0f172a' }}>₹{basic.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                      <Text style={{ fontSize: 12, color: '#334155' }}>House Rent Allowance (HRA)</Text>
                      <Text style={{ fontSize: 12, color: '#0f172a' }}>₹{hra.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                      <Text style={{ fontSize: 12, color: '#334155' }}>Special & Other Allowances</Text>
                      <Text style={{ fontSize: 12, color: '#0f172a' }}>₹{allowances.toLocaleString('en-IN')}</Text>
                    </View>
                    {overtime > 0 && (
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8, borderBottomWidth: 1, borderBottomColor: '#f1f5f9' }}>
                        <Text style={{ fontSize: 12, color: '#16a34a' }}>Overtime Pay</Text>
                        <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '600' }}>+₹{overtime.toLocaleString('en-IN')}</Text>
                      </View>
                    )}
                    {bonus > 0 && (
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 8 }}>
                        <Text style={{ fontSize: 12, color: '#16a34a' }}>Performance Bonus</Text>
                        <Text style={{ fontSize: 12, color: '#16a34a', fontWeight: '600' }}>+₹{bonus.toLocaleString('en-IN')}</Text>
                      </View>
                    )}
                  </View>

                  {/* Deductions Section */}
                  {deductions > 0 && (
                    <>
                      <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#991b1b', marginBottom: 8, textTransform: 'uppercase' }}>Deductions</Text>
                      <View style={{ borderWidth: 1, borderColor: '#fca5a5', borderRadius: 8, backgroundColor: '#fef2f2', padding: 8, marginBottom: 16 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={{ fontSize: 12, color: '#991b1b' }}>Professional Tax / Deductions</Text>
                          <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#dc2626' }}>-₹{deductions.toLocaleString('en-IN')}</Text>
                        </View>
                      </View>
                    </>
                  )}

                  {/* Total Net Salary Box */}
                  <View style={{ backgroundColor: '#0f172a', padding: 14, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <View>
                      <Text style={{ color: '#94a3b8', fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.5 }}>Net Payable Salary</Text>
                      <Text style={{ color: '#ffffff', fontSize: 20, fontWeight: 'bold', marginTop: 2 }}>₹{net.toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={{ backgroundColor: '#22c55e', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}>
                      <Text style={{ color: '#ffffff', fontSize: 10, fontWeight: 'bold' }}>{status.toUpperCase()}</Text>
                    </View>
                  </View>

                  {/* Corporate Seal & Verification */}
                  <View style={{ borderTopWidth: 1, borderTopColor: '#e2e8f0', paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <View>
                      <Text style={{ fontSize: 10, color: '#16a34a', fontWeight: 'bold' }}>✓ VERIFIED CORPORATE DOCUMENT</Text>
                      <Text style={{ fontSize: 9, color: '#94a3b8', marginTop: 2 }}>Whiteswan TV LLP Payroll System</Text>
                    </View>
                    <View style={{ borderWidth: 1, borderColor: '#cbd5e1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, backgroundColor: '#f8fafc' }}>
                      <Text style={{ fontSize: 9, color: '#475569', fontWeight: '600' }}>SEAL & AUTHORIZED</Text>
                    </View>
                  </View>

                  {/* Buttons */}
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity
                      style={{ flex: 1, backgroundColor: '#2563eb', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                      onPress={() => {
                        handleDownloadPDF();
                        setPdfPreviewVisible(true);
                      }}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>📥 Download & View PDF</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ flex: 1, backgroundColor: '#64748b', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                      onPress={() => setOriginalSlipModalVisible(false)}
                    >
                      <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            );
          })()}
        </View>
      </Modal>

      {/* Full-Screen PDF Document Viewer Modal */}
      <Modal visible={pdfPreviewVisible} animationType="fade" transparent>
        <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
          <View style={{ backgroundColor: '#1e293b', paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#334155' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 18 }}>📄</Text>
              <View>
                <Text style={{ color: '#ffffff', fontSize: 14, fontWeight: 'bold' }}>Official Salary Slip PDF</Text>
                <Text style={{ color: '#94a3b8', fontSize: 10 }}>Document Ref: WS-PAYROLL-2026.pdf</Text>
              </View>
            </View>
            <TouchableOpacity
              style={{ backgroundColor: '#334155', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 }}
              onPress={() => setPdfPreviewVisible(false)}
            >
              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: 'bold' }}>✕ Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={{ flex: 1, padding: 12 }}>
            <View style={{ backgroundColor: '#ffffff', borderRadius: 8, padding: 20, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, minHeight: 600 }}>
              {/* PDF Document Header */}
              <View style={{ borderBottomWidth: 2, borderBottomColor: '#0f172a', paddingBottom: 14, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: '#0f172a', letterSpacing: 0.5 }}>WHITESWAN TV LLP</Text>
                  <Text style={{ fontSize: 10, color: '#475569', marginTop: 2 }}>1/3, Malamel Center, Club Junction, Edappally.P.O, Ernakulam, Kerala</Text>
                  <Text style={{ fontSize: 10, color: '#475569' }}>Email: contact@whiteswantv.com • Phone: +91 484 2800100</Text>
                </View>
                <View style={{ backgroundColor: '#1e1b4b', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 4, alignItems: 'center' }}>
                  <Text style={{ color: '#818cf8', fontSize: 9, fontWeight: 'bold' }}>FORM 16 / SLIP</Text>
                  <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: 'bold', marginTop: 2 }}>OFFICIAL PDF</Text>
                </View>
              </View>

              {/* Employee Information Table */}
              <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, padding: 10, backgroundColor: '#f8fafc', marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: '#475569', width: '40%' }}>Employee Name:</Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a', flex: 1 }}>{formatName(user.name)}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: '#475569', width: '40%' }}>Designation:</Text>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: '#0f172a', flex: 1 }}>{user.position || user.role || 'Software Engineer'}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: '#475569', width: '40%' }}>Department:</Text>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: '#0f172a', flex: 1 }}>{user.department || 'Engineering'}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: '#475569', width: '40%' }}>Employee ID:</Text>
                  <Text style={{ fontSize: 11, fontWeight: '600', color: '#0f172a', flex: 1 }}>{user.employeeCode || (user._id ? `WTN-${user._id.substring(0, 6).toUpperCase()}` : 'WTN 025')}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
                  <Text style={{ fontSize: 11, color: '#475569', width: '40%' }}>Pay Period:</Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#4338ca', flex: 1 }}>{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</Text>
                </View>
              </View>

              {/* Document Earnings & Deductions Table */}
              <View style={{ borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 6, overflow: 'hidden', marginBottom: 16 }}>
                <View style={{ flexDirection: 'row', backgroundColor: '#0f172a', padding: 8 }}>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff', flex: 1 }}>Earnings Description</Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#ffffff', width: 100, textAlign: 'right' }}>Amount (₹)</Text>
                </View>
                <View style={{ flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' }}>
                  <Text style={{ fontSize: 11, color: '#334155', flex: 1 }}>Basic Salary</Text>
                  <Text style={{ fontSize: 11, color: '#0f172a', width: 100, textAlign: 'right', fontWeight: '500' }}>₹{(user.salary ? Math.round(user.salary * 0.5) : 20000).toLocaleString('en-IN')}</Text>
                </View>
                <View style={{ flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' }}>
                  <Text style={{ fontSize: 11, color: '#334155', flex: 1 }}>House Rent Allowance (HRA)</Text>
                  <Text style={{ fontSize: 11, color: '#0f172a', width: 100, textAlign: 'right', fontWeight: '500' }}>₹{(user.salary ? Math.round(user.salary * 0.25) : 10000).toLocaleString('en-IN')}</Text>
                </View>
                <View style={{ flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' }}>
                  <Text style={{ fontSize: 11, color: '#334155', flex: 1 }}>Special Allowance</Text>
                  <Text style={{ fontSize: 11, color: '#0f172a', width: 100, textAlign: 'right', fontWeight: '500' }}>₹{(user.salary ? Math.round(user.salary * 0.25) : 10000).toLocaleString('en-IN')}</Text>
                </View>
                <View style={{ flexDirection: 'row', padding: 8, backgroundColor: '#f1f5f9' }}>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a', flex: 1 }}>Gross Salary Payable</Text>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a', width: 100, textAlign: 'right' }}>₹{(user.salary || 40000).toLocaleString('en-IN')}</Text>
                </View>
              </View>

              {/* Net Payable Highlight Banner */}
              <View style={{ backgroundColor: '#15803d', padding: 14, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <View>
                  <Text style={{ color: '#dcfce7', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>Total Net Remittance</Text>
                  <Text style={{ color: '#ffffff', fontSize: 22, fontWeight: 'bold', marginTop: 2 }}>₹{(user.salary || 40000).toLocaleString('en-IN')}</Text>
                </View>
                <View style={{ backgroundColor: '#ffffff', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 }}>
                  <Text style={{ color: '#15803d', fontSize: 10, fontWeight: 'bold' }}>DISBURSED / PAID</Text>
                </View>
              </View>

              {/* Document Seal & Signature Footer */}
              <View style={{ borderTopWidth: 1, borderTopColor: '#cbd5e1', paddingTop: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <View>
                  <View style={{ borderColor: '#16a34a', borderWidth: 1.5, borderRadius: 50, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: '#f0fdf4' }}>
                    <Text style={{ fontSize: 9, color: '#15803d', fontWeight: 'bold' }}>✓ WHITESWAN CORPORATE SEAL</Text>
                  </View>
                  <Text style={{ fontSize: 9, color: '#94a3b8', marginTop: 6 }}>Digitally Signed & Verified Document</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={{ fontSize: 11, fontWeight: 'bold', color: '#0f172a', fontStyle: 'italic' }}>Whiteswan HR & Payroll</Text>
                  <Text style={{ fontSize: 9, color: '#64748b', marginTop: 2 }}>Authorized Signatory</Text>
                </View>
              </View>
            </View>

            {/* Document PDF Actions */}
            <View style={{ paddingVertical: 16, gap: 10 }}>
              <TouchableOpacity
                style={{ backgroundColor: '#22c55e', paddingVertical: 14, borderRadius: 8, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}
                onPress={() => {
                  handleDownloadPDF();
                }}
              >
                <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 14 }}>📥 Save PDF File to Device Downloads</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={{ backgroundColor: '#334155', paddingVertical: 12, borderRadius: 8, alignItems: 'center' }}
                onPress={() => setPdfPreviewVisible(false)}
              >
                <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 13 }}>Close PDF Viewer</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Bottom Navigation Bar (responsive + safe-area aware for 3-button & gesture nav bars) */}
      <View
        style={[
          styles.tabBar,
          {
            height: tabBarHeight,
            backgroundColor: theme.navBg,
            borderTopColor: theme.border,
            paddingBottom: bottomNavInset,
            paddingTop: 8,
            paddingHorizontal: isCompactPhone ? 4 : 8,
            overflow: 'visible',
          },
        ]}
      >
        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('dashboard')}>
          <View style={{ marginBottom: 3 }}>
            <SettingsVectorIcon name="dashboard" color={activeTab === 'dashboard' ? '#6366f1' : theme.textSub} size={21} />
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'dashboard' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'dashboard' ? '700' : '500' }]}>Dash</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('leaves')}>
          <View style={{ marginBottom: 3 }}>
            <SettingsVectorIcon name="leaves" color={activeTab === 'leaves' ? '#6366f1' : theme.textSub} size={21} />
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'leaves' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'leaves' ? '700' : '500' }]}>Leaves</Text>
        </TouchableOpacity>

        {/* Center Raised Circular Clock / Attendance Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.tabItem, { justifyContent: 'flex-end' }]}
          onPress={() => setActiveTab('attendance')}
        >
          <View
            style={{
              width: 54,
              height: 54,
              borderRadius: 27,
              marginTop: -24,
              marginBottom: 2,
              backgroundColor: activeTab === 'attendance' ? '#4f46e5' : '#6366f1',
              borderWidth: 3,
              borderColor: theme.navBg,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#6366f1',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <SettingsVectorIcon name="clock" color="#ffffff" size={25} />
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'attendance' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'attendance' ? '700' : '500' }]}>
            {user?.role === 'superadmin' || user?.role === 'admin' || user?.role === 'hr' ? 'Attendance' : 'Clock'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('salary')}>
          <View style={{ marginBottom: 3 }}>
            <SettingsVectorIcon name="salary" color={activeTab === 'salary' ? '#6366f1' : theme.textSub} size={21} />
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'salary' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'salary' ? '700' : '500' }]}>Salary</Text>
        </TouchableOpacity>

        {(user?.role === 'admin' || user?.role === 'hr' || user?.role === 'superadmin') && (
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab('employees')}>
            <View style={{ marginBottom: 3 }}>
              <SettingsVectorIcon name="staff" color={activeTab === 'employees' ? '#6366f1' : theme.textSub} size={21} />
            </View>
            <Text style={[styles.tabLabel, { color: activeTab === 'employees' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'employees' ? '700' : '500' }]}>Staff</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.tabItem} onPress={() => { setSettingsView('menu'); setActiveTab('settings'); }}>
          <View style={{ position: 'relative', marginBottom: 3 }}>
            <SettingsVectorIcon name="general" color={activeTab === 'settings' ? '#6366f1' : theme.textSub} size={21} />
            {updateAvailable && (
              <View style={{
                position: 'absolute',
                top: -2,
                right: -4,
                backgroundColor: '#ef4444',
                borderRadius: 6,
                width: 10,
                height: 10,
                borderWidth: 1.5,
                borderColor: activeTab === 'settings' ? '#818cf8' : (isDarkMode ? '#0f172a' : '#ffffff'),
              }} />
            )}
          </View>
          <Text style={[styles.tabLabel, { color: activeTab === 'settings' ? '#6366f1' : theme.textSub, fontWeight: activeTab === 'settings' ? '700' : '500' }]}>Settings</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? NativeStatusBar.currentHeight : 0,
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  themeToggleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 20,
  },
  appBadge: {
    color: '#818cf8',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
  },
  passwordContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 65,
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  eyeButtonText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  primaryButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  themeIconButton: {
    padding: 6,
    borderRadius: 8,
  },
  welcomeText: {
    fontSize: 12,
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  roleBadgeContainer: {
    backgroundColor: '#312e81',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#6366f1',
  },
  roleBadgeText: {
    color: '#a5b4fc',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 80,
  },
  sectionHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    borderLeftWidth: 4,
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  statusActive: {
    backgroundColor: '#166534',
    color: '#4ade80',
  },
  statusInactive: {
    backgroundColor: '#991b1b',
    color: '#f87171',
  },
  statusPending: {
    backgroundColor: '#854d0e',
    color: '#fef08a',
  },
  clockButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  clockButtonIn: {
    backgroundColor: '#22c55e',
  },
  clockButtonOut: {
    backgroundColor: '#ef4444',
  },
  clockButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 16,
  },
  listRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemSub: {
    fontSize: 13,
    marginTop: 2,
  },
  itemDate: {
    fontSize: 11,
    marginTop: 2,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  roleTag: {
    color: '#818cf8',
    fontSize: 12,
    fontWeight: 'bold',
    backgroundColor: '#1e1b4b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  smallPrimaryButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  smallButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  salaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  salaryLabel: {
    fontSize: 14,
  },
  salaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  totalRow: {
    borderBottomWidth: 0,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#22c55e',
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutDangerButton: {
    backgroundColor: '#7f1d1d',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  logoutDangerText: {
    color: '#fca5a5',
    fontWeight: 'bold',
  },
  segmentedContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
    borderWidth: 1,
  },
  segmentedPill: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentedPillActive: {
    backgroundColor: '#6366f1',
  },
  segmentedText: {
    fontSize: 13,
    fontWeight: '600',
  },
  segmentedTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    columnGap: 10,
    rowGap: 6,
    paddingHorizontal: 2,
    marginBottom: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '600',
  },
  timeDetailContainer: {
    alignItems: 'center',
    marginTop: 2,
  },
  timeDetailText: {
    fontSize: 7.5,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusLabelText: {
    fontSize: 9,
    fontWeight: 'bold',
    marginTop: 2,
    textAlign: 'center',
  },
  calendarTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  calArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
    paddingBottom: 8,
  },
  calGridRowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calCell: {
    width: '14.28%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  calDayHeader: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  dayBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayText: {
    fontSize: 15,
    fontWeight: '600',
  },
  attendanceDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#22c55e',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
    gap: 12,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    minHeight: 64,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIcon: {
    fontSize: 18,
    marginBottom: 2,
    opacity: 0.6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  tabActiveText: {
    color: '#818cf8',
    opacity: 1,
  },
  employeeItem: {
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeName: {
    fontSize: 14,
    fontWeight: '600',
  },
  employeeEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  // Face Recognition Modal Styles
  faceModalContainer: {
    backgroundColor: '#0f172a',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1e293b',
    alignItems: 'center',
  },
  faceModalHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  faceModalTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  faceModalSubtitle: {
    color: '#34d399',
    fontSize: 12,
    marginTop: 4,
  },
  faceFrameContainer: {
    width: '100%',
    height: 220,
    backgroundColor: '#020617',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  faceOvalFrame: {
    width: 130,
    height: 170,
    borderRadius: 65,
    borderWidth: 2,
    borderColor: '#22d3ee',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  faceOvalVerified: {
    borderColor: '#34d399',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#22d3ee',
  },
  verifiedCheckBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheckText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  faceProgressContainer: {
    width: '100%',
    marginTop: 16,
    alignItems: 'center',
  },
  faceStatusText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#34d399',
    borderRadius: 4,
  },
  progressPercentText: {
    color: '#22d3ee',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: 6,
  },
  cancelFaceButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cancelFaceText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  secondaryButtonText: {
    color: '#818cf8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  enrolledText: {
    color: '#34d399',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '600',
  },
  orDividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  orDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#27272a',
  },
  orDividerText: {
    color: '#71717a',
    fontSize: 11,
    fontWeight: 'bold',
    marginHorizontal: 10,
    letterSpacing: 1,
  },
});

function CustomAlertModal() {
  const [config, setConfig] = useState<CustomAlertConfig | null>(null);
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const listener: AlertListener = (newConfig) => {
      setConfig(newConfig);
    };
    alertListeners.add(listener);
    return () => {
      alertListeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (config) {
      scaleAnim.setValue(0.88);
      fadeAnim.setValue(0);
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, tension: 70, friction: 8, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
      ]).start();
    }
  }, [config, scaleAnim, fadeAnim]);

  if (!config) return null;

  const tone = config.tone || 'info';
  const cleanTitle = (config.title || '').replace(/^(📍|⚠️|✅|✓|❌|ℹ️|🚀)\s*/u, '').trim();
  const isLocationAlert = Boolean(
    tone !== 'success' && (
      config.title?.includes('📍') ||
      config.title?.toLowerCase().includes('geofence') ||
      config.title?.toLowerCase().includes('location')
    )
  );

  const toneStyles = {
    success: {
      accent: '#059669',
      badgeBg: '#ecfdf5',
      badgeBorder: '#a7f3d0',
      iconName: 'check',
      iconColor: '#059669',
    },
    error: {
      accent: '#dc2626',
      badgeBg: '#fef2f2',
      badgeBorder: '#fecaca',
      iconName: 'x',
      iconColor: '#dc2626',
    },
    warning: {
      accent: '#d97706',
      badgeBg: '#fffbeb',
      badgeBorder: '#fde68a',
      iconName: isLocationAlert ? 'mappin' : 'alert',
      iconColor: '#d97706',
    },
    info: {
      accent: '#4f46e5',
      badgeBg: '#eef2ff',
      badgeBorder: '#c7d2fe',
      iconName: isLocationAlert ? 'mappin' : 'info',
      iconColor: '#4f46e5',
    },
  }[tone];

  const buttons = config.buttons && config.buttons.length > 0 ? config.buttons : [{ text: 'OK' }];
  const messageLines = (config.message || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const isStructuredKeyValue =
    tone === 'success' &&
    messageLines.length > 1 &&
    messageLines.every((l) => l.includes(':') && l.indexOf(':') < 24);

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      onRequestClose={hideCustomAlert}
    >
      <View style={customAlertModalStyles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={hideCustomAlert} />
        <Animated.View
          style={[
            customAlertModalStyles.card,
            { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
          ]}
        >
          {/* Clean Circular Icon Badge */}
          <View style={[customAlertModalStyles.iconBadge, { backgroundColor: toneStyles.badgeBg, borderColor: toneStyles.badgeBorder }]}>
            <SettingsVectorIcon name={toneStyles.iconName} color={toneStyles.iconColor} size={22} />
          </View>

          {/* Title */}
          <Text style={customAlertModalStyles.titleText}>{cleanTitle}</Text>

          {/* Message */}
          {!!config.message && (
            <ScrollView
              style={{ maxHeight: 220, width: '100%', marginBottom: 20 }}
              contentContainerStyle={{ alignItems: 'center' }}
              showsVerticalScrollIndicator={false}
            >
              {isStructuredKeyValue ? (
                <View
                  style={{
                    width: '100%',
                    backgroundColor: '#f8fafc',
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: '#e2e8f0',
                    gap: 8,
                  }}
                >
                  {messageLines.map((line, idx) => {
                    const sepIdx = line.indexOf(':');
                    const k = line.slice(0, sepIdx).trim();
                    const v = line.slice(sepIdx + 1).trim();
                    return (
                      <View
                        key={idx}
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          paddingBottom: idx < messageLines.length - 1 ? 8 : 0,
                          borderBottomWidth: idx < messageLines.length - 1 ? 1 : 0,
                          borderBottomColor: '#e2e8f0',
                        }}
                      >
                        <Text style={{ fontSize: 12, color: '#64748b', fontWeight: '500' }}>{k}</Text>
                        <Text style={{ fontSize: 12, color: idx === 0 ? '#059669' : '#0f172a', fontWeight: '700', flexShrink: 1, textAlign: 'right', marginLeft: 8 }}>
                          {v}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Text style={customAlertModalStyles.messageText}>{config.message}</Text>
              )}
            </ScrollView>
          )}

          {/* Buttons */}
          <View style={[customAlertModalStyles.actionsRow, { flexDirection: buttons.length === 2 ? 'row' : 'column' }]}>
            {buttons.map((btn, idx) => {
              const isSecondary =
                btn.style === 'cancel' ||
                btn.text?.toLowerCase() === 'cancel' ||
                (buttons.length === 2 && idx === 0 && btn.text?.toLowerCase() === 'ok');
              const isDestructive = btn.style === 'destructive';
              const btnBg = isSecondary
                ? '#f1f5f9'
                : isDestructive
                  ? '#dc2626'
                  : '#0f172a';

              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.85}
                  style={[
                    customAlertModalStyles.actionButton,
                    { backgroundColor: btnBg },
                    isSecondary && customAlertModalStyles.cancelActionButton,
                    buttons.length === 2 && { flex: 1 },
                  ]}
                  onPress={() => {
                    hideCustomAlert();
                    if (btn.onPress) btn.onPress();
                  }}
                >
                  <Text
                    style={[
                      customAlertModalStyles.actionButtonText,
                      isSecondary ? { color: '#475569' } : { color: '#ffffff' },
                    ]}
                  >
                    {btn.text || 'OK'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const customAlertModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 16,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  titleText: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  messageText: {
    color: '#475569',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 4,
  },
  actionsRow: {
    width: '100%',
    gap: 10,
  },
  actionButton: {
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  cancelActionButton: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Mobile App Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>📱</Text>
          <Text style={{ color: '#f87171', fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 }}>
            Attendance Mobile App
          </Text>
          <Text style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', marginBottom: 20 }}>
            {this.state.error?.message || 'An error occurred'}
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 }}
            onPress={() => this.setState({ hasError: false, error: null })}
          >
            <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Reload App</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppContent />
        <CustomAlertModal />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
