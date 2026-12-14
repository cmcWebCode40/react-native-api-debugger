import React, { useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  LogBox,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ListRenderItem,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { ThemeMode } from '../../constants/colors';
import { getThemeColors } from '../../constants/colors';

// Large JSON arrays are rendered inside a virtualized list that lives within the
// request-detail ScrollView. React Native warns about same-orientation nesting
// even though windowing still works here because the inner list has a bounded
// height, so we silence just that one message.
if (__DEV__) {
  LogBox.ignoreLogs(['VirtualizedLists should never be nested']);
}

interface JsonViewerProps {
  data: string | object | null;
  theme?: ThemeMode;
  initialExpanded?: boolean;
  maxInitialDepth?: number;
  style?: StyleProp<ViewStyle>;
  /**
   * Arrays with more items than this are rendered in a virtualized,
   * infinite-scrolling list instead of all at once. No data is hidden - every
   * item becomes reachable as the user scrolls. Defaults to 100.
   */
  virtualizeThreshold?: number;
  /** Height of the virtualized array viewport, in px. Defaults to 360. */
  virtualizedHeight?: number;
  /** Number of items appended per infinite-scroll batch. Defaults to 50. */
  virtualizedBatchSize?: number;
}

interface JsonNodeProps {
  keyName?: string;
  value: unknown;
  depth: number;
  theme: ThemeMode;
  maxInitialDepth: number;
  isLast: boolean;
  virtualizeThreshold: number;
  virtualizedHeight: number;
  virtualizedBatchSize: number;
}

const syntaxColors = {
  light: {
    key: '#881391',
    string: '#1A1AA6',
    number: '#098658',
    boolean: '#0000FF',
    null: '#808080',
    bracket: '#333333',
    punctuation: '#666666',
  },
  dark: {
    key: '#9CDCFE',
    string: '#CE9178',
    number: '#B5CEA8',
    boolean: '#569CD6',
    null: '#808080',
    bracket: '#D4D4D4',
    punctuation: '#AAAAAA',
  },
};

const JsonNode: React.FC<JsonNodeProps> = ({
  keyName,
  value,
  depth,
  theme,
  maxInitialDepth,
  isLast,
  virtualizeThreshold,
  virtualizedHeight,
  virtualizedBatchSize,
}) => {
  const [isExpanded, setIsExpanded] = useState(depth < maxInitialDepth);
  const themeColors = getThemeColors(theme);
  const syntaxTheme = syntaxColors[theme];
  const indent = depth * 16;

  const toggleExpand = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  const renderValue = useCallback(
    (val: unknown): React.ReactNode => {
      if (val === null) {
        return <Text style={{ color: syntaxTheme.null }}>null</Text>;
      }

      if (val === undefined) {
        return <Text style={{ color: syntaxTheme.null }}>undefined</Text>;
      }

      switch (typeof val) {
        case 'string':
          return (
            <Text style={{ color: syntaxTheme.string }} numberOfLines={3}>
              "{val}"
            </Text>
          );
        case 'number':
          return <Text style={{ color: syntaxTheme.number }}>{val}</Text>;
        case 'boolean':
          return (
            <Text style={{ color: syntaxTheme.boolean }}>
              {val ? 'true' : 'false'}
            </Text>
          );
        default:
          return <Text style={{ color: themeColors.text }}>{String(val)}</Text>;
      }
    },
    [syntaxTheme, themeColors]
  );

  const comma = isLast ? '' : ',';

  if (value === null || value === undefined) {
    return (
      <View style={[styles.row, { marginLeft: indent }]}>
        {keyName !== undefined && (
          <>
            <Text style={{ color: syntaxTheme.key }}>"{keyName}"</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>: </Text>
          </>
        )}
        {renderValue(value)}
        <Text style={{ color: syntaxTheme.punctuation }}>{comma}</Text>
      </View>
    );
  }

  if (typeof value !== 'object') {
    return (
      <View style={[styles.row, { marginLeft: indent }]}>
        {keyName !== undefined && (
          <>
            <Text style={{ color: syntaxTheme.key }}>"{keyName}"</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>: </Text>
          </>
        )}
        {renderValue(value)}
        <Text style={{ color: syntaxTheme.punctuation }}>{comma}</Text>
      </View>
    );
  }

  const isArray = Array.isArray(value);
  const arrayItems = isArray ? (value as unknown[]) : null;
  const objectEntries = isArray
    ? null
    : Object.entries(value as Record<string, unknown>);
  const childCount = arrayItems
    ? arrayItems.length
    : (objectEntries?.length ?? 0);
  const openBracket = isArray ? '[' : '{';
  const closeBracket = isArray ? ']' : '}';

  if (childCount === 0) {
    return (
      <View style={[styles.row, { marginLeft: indent }]}>
        {keyName !== undefined && (
          <>
            <Text style={{ color: syntaxTheme.key }}>"{keyName}"</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>: </Text>
          </>
        )}
        <Text style={{ color: syntaxTheme.bracket }}>
          {openBracket}
          {closeBracket}
        </Text>
        <Text style={{ color: syntaxTheme.punctuation }}>{comma}</Text>
      </View>
    );
  }

  const useVirtualized =
    arrayItems !== null && arrayItems.length > virtualizeThreshold;

  return (
    <View>
      <TouchableOpacity
        style={[styles.row, { marginLeft: indent }]}
        onPress={toggleExpand}
        activeOpacity={0.7}
      >
        <Text style={[styles.expandIcon, { color: themeColors.textSecondary }]}>
          {isExpanded ? '▼' : '▶'}
        </Text>
        {keyName !== undefined && (
          <>
            <Text style={{ color: syntaxTheme.key }}>"{keyName}"</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>: </Text>
          </>
        )}
        <Text style={{ color: syntaxTheme.bracket }}>{openBracket}</Text>
        {!isExpanded && (
          <>
            <Text style={{ color: themeColors.textMuted }}>
              {' '}
              {childCount} {isArray ? 'items' : 'keys'}{' '}
            </Text>
            <Text style={{ color: syntaxTheme.bracket }}>{closeBracket}</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>{comma}</Text>
          </>
        )}
      </TouchableOpacity>

      {isExpanded && (
        <>
          {useVirtualized && arrayItems ? (
            <VirtualizedJsonArray
              items={arrayItems}
              depth={depth + 1}
              theme={theme}
              maxInitialDepth={maxInitialDepth}
              height={virtualizedHeight}
              batchSize={virtualizedBatchSize}
              virtualizeThreshold={virtualizeThreshold}
            />
          ) : arrayItems ? (
            arrayItems.map((val, index) => (
              <JsonNode
                key={index}
                value={val}
                depth={depth + 1}
                theme={theme}
                maxInitialDepth={maxInitialDepth}
                isLast={index === arrayItems.length - 1}
                virtualizeThreshold={virtualizeThreshold}
                virtualizedHeight={virtualizedHeight}
                virtualizedBatchSize={virtualizedBatchSize}
              />
            ))
          ) : (
            (objectEntries ?? []).map(([key, val], index) => (
              <JsonNode
                key={String(key)}
                keyName={String(key)}
                value={val}
                depth={depth + 1}
                theme={theme}
                maxInitialDepth={maxInitialDepth}
                isLast={index === (objectEntries?.length ?? 0) - 1}
                virtualizeThreshold={virtualizeThreshold}
                virtualizedHeight={virtualizedHeight}
                virtualizedBatchSize={virtualizedBatchSize}
              />
            ))
          )}
          <View style={[styles.row, { marginLeft: indent }]}>
            <Text style={{ color: syntaxTheme.bracket }}>{closeBracket}</Text>
            <Text style={{ color: syntaxTheme.punctuation }}>{comma}</Text>
          </View>
        </>
      )}
    </View>
  );
};

interface VirtualizedJsonArrayProps {
  items: unknown[];
  depth: number;
  theme: ThemeMode;
  maxInitialDepth: number;
  height: number;
  batchSize: number;
  virtualizeThreshold: number;
}

/**
 * Virtualized renderer for very large arrays. Items render on demand as the
 * user scrolls, so every item stays reachable without mounting the whole tree
 * at once. A footer offers a one-tap "load all" escape hatch for when a user
 * genuinely wants the entire array in one continuous scroll.
 *
 * Note: rows can be any height (a scalar is one line, a nested object is not),
 * so a fixed `getItemLayout` is deliberately avoided - it would desynchronise
 * the scroll offset. Row count is kept constant work via `windowSize` culling.
 */
const VirtualizedJsonArray: React.FC<VirtualizedJsonArrayProps> = ({
  items,
  depth,
  theme,
  maxInitialDepth,
  height,
  batchSize,
  virtualizeThreshold,
}) => {
  const themeColors = getThemeColors(theme);
  const [visibleCount, setVisibleCount] = useState(() =>
    Math.min(items.length, Math.max(batchSize, 1))
  );

  const data = useMemo(
    () => items.slice(0, visibleCount),
    [items, visibleCount]
  );

  const renderItem: ListRenderItem<unknown> = useCallback(
    ({ item, index }) => (
      <JsonNode
        value={item}
        depth={depth}
        theme={theme}
        maxInitialDepth={maxInitialDepth}
        isLast={index === items.length - 1}
        virtualizeThreshold={virtualizeThreshold}
        virtualizedHeight={height}
        virtualizedBatchSize={batchSize}
      />
    ),
    [
      depth,
      theme,
      maxInitialDepth,
      items.length,
      virtualizeThreshold,
      height,
      batchSize,
    ]
  );

  const handleEndReached = useCallback(() => {
    setVisibleCount((current) => Math.min(items.length, current + batchSize));
  }, [items.length, batchSize]);

  const handleLoadAll = useCallback(() => {
    setVisibleCount(items.length);
  }, [items.length]);

  const listFooter = useMemo(
    () =>
      visibleCount < items.length ? (
        <View style={styles.virtualFooter}>
          <Text
            style={[styles.virtualFooterText, { color: themeColors.textMuted }]}
          >
            {`Showing ${visibleCount.toLocaleString()} of ${items.length.toLocaleString()} items`}
          </Text>
          <TouchableOpacity onPress={handleLoadAll} activeOpacity={0.7}>
            <Text
              style={[
                styles.virtualFooterAction,
                { color: themeColors.primary },
              ]}
            >
              Load all
            </Text>
          </TouchableOpacity>
        </View>
      ) : undefined,
    [
      visibleCount,
      items.length,
      themeColors.textMuted,
      themeColors.primary,
      handleLoadAll,
    ]
  );

  return (
    <View style={[styles.virtualContainer, { height }]}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(_item, index) => String(index)}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.4}
        ListFooterComponent={listFooter}
        nestedScrollEnabled={true}
        showsVerticalScrollIndicator={true}
        initialNumToRender={batchSize}
        maxToRenderPerBatch={batchSize}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        // Intra-list scroll recurses with an unchanged viewport height so the
        // scroll offset is never recomputed against a stale measurement.
        maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
      />
    </View>
  );
};

export const JsonViewer: React.FC<JsonViewerProps> = ({
  data,
  theme = 'light',
  initialExpanded = true,
  maxInitialDepth = 2,
  style,
  virtualizeThreshold = 100,
  virtualizedHeight = 360,
  virtualizedBatchSize = 50,
}) => {
  const themeColors = getThemeColors(theme);

  const parsedData = useMemo(() => {
    if (data === null || data === undefined) {
      return null;
    }
    if (typeof data === 'object') {
      return data;
    }
    if (typeof data === 'string') {
      try {
        return JSON.parse(data);
      } catch {
        return data;
      }
    }
    return data;
  }, [data]);

  if (parsedData === null || parsedData === undefined) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: themeColors.codeBackground },
          style,
        ]}
      >
        <Text style={{ color: themeColors.textMuted }}>No data</Text>
      </View>
    );
  }

  if (typeof parsedData === 'string') {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: themeColors.codeBackground },
          style,
        ]}
      >
        <Text style={[styles.rawText, { color: themeColors.text }]}>
          {parsedData}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: themeColors.codeBackground },
        style,
      ]}
    >
      <JsonNode
        value={parsedData}
        depth={0}
        theme={theme}
        maxInitialDepth={initialExpanded ? maxInitialDepth : 0}
        isLast={true}
        virtualizeThreshold={virtualizeThreshold}
        virtualizedHeight={virtualizedHeight}
        virtualizedBatchSize={virtualizedBatchSize}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    paddingVertical: 2,
  },
  expandIcon: {
    width: 16,
    fontSize: 10,
    marginRight: 4,
  },
  rawText: {
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 18,
  },
  virtualContainer: {
    borderWidth: 1,
    borderColor: 'rgba(127,127,127,0.25)',
  },
  virtualFooter: {
    paddingVertical: 8,
    alignItems: 'center',
    gap: 4,
  },
  virtualFooterText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  virtualFooterAction: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    paddingVertical: 2,
  },
});
