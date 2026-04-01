import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useEffect, useState } from 'react';

const API_URL = 'https://srest.com/accounts.json';

const C = {
  teal:       '#008c85',
  lightTeal:  '#e4efee',
  darkText:   '#0c332f',
  link:       '#8c6300',
  bg:         '#fbfbf6',
  rowAlt:     '#f0f7f6',
  border:     '#c0d0ce',
  headerGray: '#d0d8d8',
};

// ── Helpers ─────────────────────────────────────────────────────────

// API has a bug: one record has key "minimum " (trailing space) instead of "minimum"
// This normalises all keys by trimming whitespace, then deduplicates
function cleanKeys(obj) {
  const out = {};
  for (const k of Object.keys(obj)) {
    out[k.trim()] = obj[k];
  }
  return out;
}

// Turn raw API array into clean array with consistent keys
function cleanData(raw) {
  return raw.map(cleanKeys);
}

// Get column keys from first item (preserving API field order)
function getColumns(data) {
  if (!data.length) return [];
  return Object.keys(data[0]);
}

// Human-readable column header from key e.g. "interestRate" → "Interest Rate"
function toLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

// Format cell values: numbers → add % for interest, £ for minimum
function formatValue(key, value) {
  if (value === null || value === undefined) return '—';
  if (key === 'interest') return `${Number(value).toFixed(2)}%`;
  if (key === 'minimum')  return `£${value}`;
  return String(value);
}

// ── Responsive hook ─────────────────────────────────────────────────
function useWidth() {
  const [width, setWidth] = useState(Dimensions.get('window').width);
  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setWidth(window.width));
    return () => sub?.remove();
  }, []);
  return width;
}

// ── Tablet: dynamic table ───────────────────────────────────────────
function TableView({ data, columns }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={table.wrap}>
        {/* Header row — built from API keys */}
        <View style={[table.row, table.headerRow]}>
          {columns.map((col) => (
            <Text key={col} style={[table.cell, table.headerCell]}>
              {toLabel(col)}
            </Text>
          ))}
        </View>

        {/* Data rows — all values come directly from API */}
        {data.map((item, i) => (
          <View key={i} style={[table.row, i % 2 === 1 && table.altRow]}>
            {columns.map((col) => (
              <Text key={col} style={table.cell}>
                {formatValue(col, item[col])}
              </Text>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const table = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row' },
  headerRow: { backgroundColor: C.teal },
  altRow:    { backgroundColor: C.rowAlt },
  cell: {
    width: 150,
    paddingVertical: 9,
    paddingHorizontal: 10,
    fontSize: 15,
    color: C.darkText,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  headerCell: {
    color: C.lightTeal,
    fontWeight: 'bold',
    fontSize: 14,
  },
});

// ── Phone: dynamic card carousel ────────────────────────────────────
function CardView({ data, columns }) {
  const [idx, setIdx] = useState(0);
  const total = data.length;
  const go = (n) => setIdx((n + total) % total);

  const item      = data[idx];
  // "product" is the name field — fall back to first column
  const nameKey   = columns.includes('product') ? 'product' : columns[0];
  const valueKeys = columns.filter((c) => c !== nameKey);

  const prevName = data[(idx - 1 + total) % total][nameKey];
  const nextName = data[(idx + 1) % total][nameKey];

  return (
    <View>
      {/* Card */}
      <View style={card.wrap}>
        {/* Gray header: product name */}
        <View style={card.nameRow}>
          <Text style={card.name}>{item[nameKey]}</Text>
        </View>

        {/* Interest rate gets a big prominent row */}
        {columns.includes('interest') && (
          <View style={card.rateRow}>
            <Text style={card.rate}>{formatValue('interest', item['interest'])}</Text>
          </View>
        )}

        {/* All remaining fields rendered as label: value rows */}
        {valueKeys
          .filter((k) => k !== 'interest')
          .map((key, i, arr) => (
            <View
              key={key}
              style={[card.row, i === arr.length - 1 && card.lastRow]}
            >
              <Text style={card.detail}>
                {toLabel(key)}: {formatValue(key, item[key])}
              </Text>
            </View>
          ))}
      </View>

      {/* Prev / Next navigation */}
      <View style={card.nav}>
        <TouchableOpacity onPress={() => go(idx - 1)}>
          <Text style={card.navLink}>{'< '}{prevName}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => go(idx + 1)}>
          <Text style={card.navLink}>{nextName}{' >'}</Text>
        </TouchableOpacity>
      </View>

      {/* Dot indicators */}
      <View style={card.dots}>
        {data.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => setIdx(i)}>
            <View style={[card.dot, i === idx && card.dotOn]} />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const card = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  nameRow: {
    backgroundColor: C.headerGray,
    paddingVertical: 11,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: C.darkText,
  },
  rateRow: {
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  rate: {
    fontSize: 22,
    fontWeight: 'bold',
    color: C.darkText,
  },
  row: {
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: C.border,
  },
  lastRow: { borderBottomWidth: 0 },
  detail: {
    fontSize: 15,
    color: C.darkText,
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  navLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: C.link,
    textDecorationLine: 'underline',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 14,
    gap: 8,
  },
  dot:   { width: 8, height: 8, borderRadius: 4, backgroundColor: C.border },
  dotOn: { backgroundColor: C.teal },
});

// ── Root ─────────────────────────────────────────────────────────────
const STATUSBAR_HEIGHT = Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) : 0;

export default function App() {
  const [data, setData]       = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const width    = useWidth();
  const isTablet = width >= 768;

  useEffect(() => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        return res.json();
      })
      .then((raw) => {
        const list = Array.isArray(raw) ? raw : (raw.accounts ?? []);
        const clean = cleanData(list);
        setData(clean);
        setColumns(getColumns(clean));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={root.safe}>
      <StatusBar style="light" backgroundColor={C.teal} />

      {/* Page header */}
      <View style={root.header}>
        <Text style={[root.title, isTablet ? root.titleTablet : root.titlePhone]}>
          Savings accounts
        </Text>
      </View>

      {/* Body */}
      <ScrollView style={root.scroll} contentContainerStyle={root.scrollInner}>

        {loading && (
          <ActivityIndicator size="large" color={C.teal} style={{ marginTop: 48 }} />
        )}

        {!!error && (
          <View style={root.errorBox}>
            <Text style={root.errorText}>Failed to load: {error}</Text>
          </View>
        )}

        {!loading && !error && data.length === 0 && (
          <Text style={root.empty}>No accounts found.</Text>
        )}

        {!loading && !error && data.length > 0 && (
          isTablet
            ? <TableView data={data} columns={columns} />
            : <CardView  data={data} columns={columns} />
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const root = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.teal,
    paddingTop: STATUSBAR_HEIGHT,
  },
  header: {
    backgroundColor: C.teal,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    fontWeight: 'bold',
    color: C.lightTeal,
  },
  titlePhone:  { fontSize: 36, lineHeight: 46 },
  titleTablet: { fontSize: 24, lineHeight: 36 },
  scroll:      { flex: 1, backgroundColor: C.bg },
  scrollInner: { padding: 16, paddingBottom: 40 },
  errorBox: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#fde8e8',
    borderRadius: 6,
  },
  errorText: { color: '#c00', fontSize: 15 },
  empty: {
    marginTop: 32,
    textAlign: 'center',
    color: C.darkText,
    fontSize: 16,
  },
});
