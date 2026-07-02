import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RtcSurfaceView } from 'react-native-agora';
import { colors, spacing, borderRadius, typography } from '../../../shared/styles/theme';

interface DebateVideoLayoutProps {
  remoteUid: number | null;
  isLocalSideA: boolean;
}

export function DebateVideoLayout({
  remoteUid,
  isLocalSideA,
}: DebateVideoLayoutProps) {
  return (
    <View style={styles.container}>
      {/* Side A Video */}
      <View style={styles.videoPane}>
        <View style={styles.sideLabel}>
          <Text style={[styles.sideLabelText, { color: colors.sideA }]}>
            Side A
          </Text>
        </View>
        {isLocalSideA ? (
          <RtcSurfaceView
            style={styles.videoView}
            canvas={{ uid: 0 }}
          />
        ) : remoteUid ? (
          <RtcSurfaceView
            style={styles.videoView}
            canvas={{ uid: remoteUid }}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Waiting...</Text>
          </View>
        )}
      </View>

      {/* Side B Video */}
      <View style={styles.videoPane}>
        <View style={styles.sideLabel}>
          <Text style={[styles.sideLabelText, { color: colors.sideB }]}>
            Side B
          </Text>
        </View>
        {!isLocalSideA ? (
          <RtcSurfaceView
            style={styles.videoView}
            canvas={{ uid: 0 }}
          />
        ) : remoteUid ? (
          <RtcSurfaceView
            style={styles.videoView}
            canvas={{ uid: remoteUid }}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>Waiting...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flex: 1,
    gap: 2,
  },
  videoPane: {
    flex: 1,
    backgroundColor: colors.black,
    position: 'relative',
  },
  videoView: {
    flex: 1,
  },
  sideLabel: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: borderRadius.sm,
  },
  sideLabelText: {
    ...typography.caption,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 1,
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  placeholderText: {
    ...typography.bodySmall,
  },
});
