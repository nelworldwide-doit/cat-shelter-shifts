import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { CATS, INITIAL_SHIFTS, TYPE_LABEL, URGENT_DAYS, VOLUNTEERS } from './src/data';

const COLORS = {
  bg: '#F6F4F1',
  card: '#FFFFFF',
  text: '#1F1F1F',
  muted: '#5C5C5C',
  primary: '#1E5BB8',
  empty: '#B3261E',
  needs: '#9A5B00',
  full: '#1E7A3C',
  swap: '#6A3FB5',
  border: '#DDD8D0',
};

const personName = (id) => VOLUNTEERS.find((v) => v.id === id)?.name ?? id;

// Status of a shift, used for the colored badge and for the coordinator overview.
export function shiftStatus(shift) {
  if (shift.swapOffered) return { label: 'Swap offered', color: COLORS.swap };
  if (shift.people.length === 0) return { label: 'Empty', color: COLORS.empty };
  if (shift.people.length < shift.capacity) {
    return { label: `Needs ${shift.capacity - shift.people.length}`, color: COLORS.needs };
  }
  return { label: 'Full', color: COLORS.full };
}

// Can this volunteer sign up? Returns the reason when the answer is no.
export function signUpCheck(shift, user) {
  if (shift.people.includes(user.id)) return { ok: false, reason: 'You are already on this shift.' };
  if (shift.driverOnly && !user.driver) return { ok: false, reason: 'Only volunteer drivers can take vet trips.' };
  if (shift.medication && !user.medTrained) {
    return { ok: false, reason: 'This shift includes giving medication. You need medication training first. Ask the coordinator Leena to book your training.' };
  }
  if (shift.swapOffered) return { ok: true, takeOver: true };
  if (shift.people.length >= shift.capacity) return { ok: false, reason: 'This shift is already full.' };
  return { ok: true };
}

export default function App() {
  const [userId, setUserId] = useState('s');
  const [shifts, setShifts] = useState(INITIAL_SHIFTS);
  const [screen, setScreen] = useState('shifts'); // shifts | details | overview
  const [selectedId, setSelectedId] = useState(null);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [message, setMessage] = useState('');

  const user = VOLUNTEERS.find((v) => v.id === userId);
  const s = useMemo(() => makeStyles(largeText ? 1.3 : 1), [largeText]);
  const selected = shifts.find((x) => x.id === selectedId);

  const update = (id, change) => setShifts((all) => all.map((x) => (x.id === id ? { ...x, ...change(x) } : x)));

  const signUp = (shift) => {
    const check = signUpCheck(shift, user);
    if (!check.ok) return;
    if (check.takeOver) {
      update(shift.id, (x) => ({ people: x.people.filter((p) => p !== x.swapOffered).concat(user.id), swapOffered: null }));
      setMessage(`You took over the shift from ${personName(shift.swapOffered)}.`);
    } else {
      update(shift.id, (x) => ({ people: x.people.concat(user.id) }));
      setMessage('You are on the shift. Thank you!');
    }
  };
  const offerSwap = (shift) => {
    update(shift.id, () => ({ swapOffered: user.id }));
    setMessage('Swap offered. Others can now see it and take over.');
  };
  const cancelSwap = (shift) => {
    update(shift.id, () => ({ swapOffered: null }));
    setMessage('Swap cancelled. You are still on the shift.');
  };

  const openShift = (id) => {
    setSelectedId(id);
    setMessage('');
    setScreen('details');
  };
  const goTab = (tab) => {
    setScreen(tab);
    setMessage('');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.safe}>
        <StatusBar style="dark" />
        <View style={s.header}>
          <View style={{ flex: 1 }}>
            <Text style={s.appName}>Cat Shelter Shifts</Text>
            <Text style={s.hello}>
              {user.name} · {user.role}
            </Text>
          </View>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: largeText }}
            onPress={() => setLargeText(!largeText)}
            style={[s.textBtn, largeText && s.textBtnOn]}
          >
            <Text style={[s.textBtnLabel, largeText && { color: '#fff' }]}>Aa Large text</Text>
          </Pressable>
        </View>

        {screen === 'shifts' && (
          <ShiftsScreen
            s={s}
            shifts={shifts}
            user={user}
            userId={userId}
            setUserId={setUserId}
            onlyOpen={onlyOpen}
            setOnlyOpen={setOnlyOpen}
            openShift={openShift}
          />
        )}
        {screen === 'details' && selected && (
          <DetailsScreen
            s={s}
            shift={selected}
            user={user}
            message={message}
            back={() => goTab('shifts')}
            signUp={signUp}
            offerSwap={offerSwap}
            cancelSwap={cancelSwap}
          />
        )}
        {screen === 'overview' && (
          <OverviewScreen s={s} shifts={shifts} openShift={openShift} message={message} setMessage={setMessage} />
        )}

        <View style={s.tabBar}>
          <Tab s={s} label="Shifts" active={screen !== 'overview'} onPress={() => goTab('shifts')} />
          {user.id === 'c' && <Tab s={s} label="Overview" active={screen === 'overview'} onPress={() => goTab('overview')} />}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Tab({ s, label, active, onPress }) {
  return (
    <Pressable accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={onPress} style={[s.tab, active && s.tabActive]}>
      <Text style={[s.tabLabel, active && s.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

function Badge({ s, shift }) {
  const st = shiftStatus(shift);
  return (
    <View style={[s.badge, { backgroundColor: st.color }]}>
      <Text style={s.badgeText}>{st.label}</Text>
    </View>
  );
}

// Screen 1: the week's shifts. Every volunteer starts here.
function ShiftsScreen({ s, shifts, user, userId, setUserId, onlyOpen, setOnlyOpen, openShift }) {
  const visible = onlyOpen ? shifts.filter((x) => shiftStatus(x).label !== 'Full') : shifts;
  const days = [...new Set(visible.map((x) => x.day))];
  const mine = shifts.filter((x) => x.people.includes(user.id));

  return (
    <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
      <Text style={s.label}>Demo: choose who is using the app</Text>
      <View style={s.chips}>
        {VOLUNTEERS.map((v) => (
          <Pressable key={v.id} onPress={() => setUserId(v.id)} style={[s.chip, userId === v.id && s.chipOn]} accessibilityRole="button">
            <Text style={[s.chipText, userId === v.id && { color: '#fff' }]}>{v.name}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.myBox}>
        <Text style={s.myTitle}>My shifts this week: {mine.length}</Text>
        {mine.map((x) => (
          <Text key={x.id} style={s.myLine}>
            {x.day}, {x.time} – {TYPE_LABEL[x.type]}
            {x.swapOffered === user.id ? ' (swap offered)' : ''}
          </Text>
        ))}
      </View>

      <Pressable onPress={() => setOnlyOpen(!onlyOpen)} style={s.filter} accessibilityRole="switch" accessibilityState={{ checked: onlyOpen }}>
        <View style={[s.box, onlyOpen && s.boxOn]}>{onlyOpen && <Text style={s.tick}>✓</Text>}</View>
        <Text style={s.filterText}>Show only shifts that need people</Text>
      </Pressable>

      {days.map((day) => (
        <View key={day}>
          <Text style={s.day}>{day}</Text>
          {visible
            .filter((x) => x.day === day)
            .map((x) => (
              <Pressable key={x.id} onPress={() => openShift(x.id)} style={s.card} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle}>{TYPE_LABEL[x.type]}</Text>
                  <Text style={s.cardSub}>
                    {x.time} · {x.people.length}/{x.capacity} people
                    {x.people.includes(user.id) ? ' · You' : ''}
                  </Text>
                </View>
                <Badge s={s} shift={x} />
              </Pressable>
            ))}
        </View>
      ))}
    </ScrollView>
  );
}

// Screen 2: one shift with everything needed for it.
function DetailsScreen({ s, shift, user, message, back, signUp, offerSwap, cancelSwap }) {
  const check = signUpCheck(shift, user);
  const onShift = shift.people.includes(user.id);
  const myswap = shift.swapOffered === user.id;

  return (
    <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
      <Pressable onPress={back} style={s.back} accessibilityRole="button">
        <Text style={s.backText}>‹ Back to shifts</Text>
      </Pressable>
      <Text style={s.title}>{TYPE_LABEL[shift.type]}</Text>
      <View style={s.row}>
        <Text style={s.big}>
          {shift.day} · {shift.time}
        </Text>
        <Badge s={s} shift={shift} />
      </View>

      <Text style={s.section}>Who is coming</Text>
      <Text style={s.p}>
        {shift.people.length === 0 ? 'Nobody yet.' : shift.people.map(personName).join(', ')} ({shift.people.length}/{shift.capacity})
      </Text>
      {shift.swapOffered && <Text style={[s.p, { color: COLORS.swap }]}>{personName(shift.swapOffered)} cannot come and offers a swap.</Text>}

      {shift.vet && (
        <View style={s.vet}>
          <Text style={s.section}>Vet trip details</Text>
          <Text style={s.p}>Cat: {shift.vet.cat}</Text>
          <Text style={s.p}>Carrier: {shift.vet.carrier}</Text>
          <Text style={s.p}>Clinic: {shift.vet.clinic}</Text>
          <Text style={s.p}>Address: {shift.vet.address}</Text>
          <Text style={s.p}>Phone: {shift.vet.phone}</Text>
        </View>
      )}

      <Text style={s.section}>Cat notes for this shift</Text>
      {shift.cats.map((c) => (
        <View key={c} style={s.note}>
          <Text style={s.noteCat}>{CATS[c].name}</Text>
          <Text style={s.p}>{CATS[c].note}</Text>
        </View>
      ))}
      {shift.medication && <Text style={s.p}>This shift includes giving medication.</Text>}

      <View style={{ marginTop: 16 }}>
        {check.ok && (
          <Pressable onPress={() => signUp(shift)} style={s.primary} accessibilityRole="button">
            <Text style={s.primaryText}>{check.takeOver ? 'Take over this shift' : 'Sign up for this shift'}</Text>
          </Pressable>
        )}
        {!check.ok && !onShift && <Text style={s.reason}>{check.reason}</Text>}
        {onShift && !myswap && (
          <Pressable onPress={() => offerSwap(shift)} style={s.secondary} accessibilityRole="button">
            <Text style={s.secondaryText}>I can't come – offer a swap</Text>
          </Pressable>
        )}
        {myswap && (
          <Pressable onPress={() => cancelSwap(shift)} style={s.secondary} accessibilityRole="button">
            <Text style={s.secondaryText}>Cancel my swap offer</Text>
          </Pressable>
        )}
        {message !== '' && <Text style={s.message}>{message}</Text>}
      </View>
    </ScrollView>
  );
}

// Screen 3: the coordinator sees the problems first, sorted by urgency.
function OverviewScreen({ s, shifts, openShift, message, setMessage }) {
  const problems = shifts.filter((x) => shiftStatus(x).label !== 'Full');
  const urgent = problems.filter((x) => URGENT_DAYS.includes(x.day));
  const later = problems.filter((x) => !URGENT_DAYS.includes(x.day));
  const count = (label) => shifts.filter((x) => shiftStatus(x).label.startsWith(label)).length;

  const Item = ({ x }) => (
    <Pressable onPress={() => openShift(x.id)} style={s.card} accessibilityRole="button">
      <View style={{ flex: 1 }}>
        <Text style={s.cardTitle}>
          {x.day} · {x.time}
        </Text>
        <Text style={s.cardSub}>{TYPE_LABEL[x.type]}</Text>
      </View>
      <Badge s={s} shift={x} />
    </Pressable>
  );

  return (
    <ScrollView style={s.body} contentContainerStyle={s.bodyContent}>
      <Text style={s.title}>This week</Text>
      <View style={s.stats}>
        <Stat s={s} n={count('Empty')} label="Empty" color={COLORS.empty} />
        <Stat s={s} n={count('Needs')} label="Need people" color={COLORS.needs} />
        <Stat s={s} n={count('Swap')} label="Swaps" color={COLORS.swap} />
      </View>

      <Text style={s.section}>Urgent: within 48 hours</Text>
      {urgent.length === 0 ? <Text style={s.p}>Nothing urgent.</Text> : urgent.map((x) => <Item key={x.id} x={x} />)}
      <Pressable
        onPress={() => setMessage('Reminder sent to the free and trained volunteers for the urgent shifts.')}
        style={s.primary}
        accessibilityRole="button"
      >
        <Text style={s.primaryText}>Remind free volunteers</Text>
      </Pressable>
      {message !== '' && <Text style={s.message}>{message}</Text>}

      <Text style={s.section}>Later this week</Text>
      {later.map((x) => (
        <Item key={x.id} x={x} />
      ))}
    </ScrollView>
  );
}

function Stat({ s, n, label, color }) {
  return (
    <View style={[s.stat, { borderColor: color }]}>
      <Text style={[s.statN, { color }]}>{n}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function makeStyles(k) {
  const f = (n) => Math.round(n * k);
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: COLORS.bg },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.card, borderBottomWidth: 1, borderColor: COLORS.border },
    appName: { fontSize: f(20), fontWeight: '700', color: COLORS.text },
    hello: { fontSize: f(14), color: COLORS.muted, marginTop: 2 },
    textBtn: { borderWidth: 1, borderColor: COLORS.primary, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, minHeight: 44, justifyContent: 'center' },
    textBtnOn: { backgroundColor: COLORS.primary },
    textBtnLabel: { color: COLORS.primary, fontSize: f(13), fontWeight: '600' },
    body: { flex: 1 },
    bodyContent: { padding: 16, paddingBottom: 32 },
    label: { fontSize: f(13), color: COLORS.muted, marginBottom: 6 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
    chip: { borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.card, borderRadius: 22, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', marginRight: 6, marginBottom: 6 },
    chipOn: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    chipText: { fontSize: f(14), color: COLORS.text },
    myBox: { backgroundColor: '#E8F0FB', borderRadius: 10, padding: 12, marginBottom: 12 },
    myTitle: { fontSize: f(16), fontWeight: '700', color: COLORS.text, marginBottom: 4 },
    myLine: { fontSize: f(14), color: COLORS.text, marginTop: 2 },
    filter: { flexDirection: 'row', alignItems: 'center', minHeight: 44, marginBottom: 4 },
    box: { width: f(24), height: f(24), borderWidth: 2, borderColor: COLORS.primary, borderRadius: 4, marginRight: 10, alignItems: 'center', justifyContent: 'center' },
    boxOn: { backgroundColor: COLORS.primary },
    tick: { color: '#fff', fontWeight: '700', fontSize: f(14) },
    filterText: { fontSize: f(15), color: COLORS.text },
    day: { fontSize: f(15), fontWeight: '700', color: COLORS.muted, marginTop: 14, marginBottom: 6 },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 8, minHeight: 64 },
    cardTitle: { fontSize: f(16), fontWeight: '600', color: COLORS.text },
    cardSub: { fontSize: f(14), color: COLORS.muted, marginTop: 2 },
    badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 8 },
    badgeText: { color: '#fff', fontSize: f(13), fontWeight: '700' },
    back: { minHeight: 44, justifyContent: 'center' },
    backText: { fontSize: f(16), color: COLORS.primary, fontWeight: '600' },
    title: { fontSize: f(22), fontWeight: '700', color: COLORS.text, marginBottom: 6 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
    big: { fontSize: f(17), color: COLORS.text },
    section: { fontSize: f(16), fontWeight: '700', color: COLORS.text, marginTop: 18, marginBottom: 6 },
    p: { fontSize: f(15), color: COLORS.text, lineHeight: f(22) },
    vet: { backgroundColor: '#FFF6E5', borderRadius: 10, padding: 12, marginTop: 12 },
    note: { backgroundColor: COLORS.card, borderLeftWidth: 4, borderColor: COLORS.needs, borderRadius: 6, padding: 10, marginBottom: 6 },
    noteCat: { fontSize: f(15), fontWeight: '700', color: COLORS.text },
    primary: { backgroundColor: COLORS.primary, borderRadius: 10, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
    primaryText: { color: '#fff', fontSize: f(17), fontWeight: '700' },
    secondary: { borderWidth: 2, borderColor: COLORS.primary, borderRadius: 10, minHeight: 52, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
    secondaryText: { color: COLORS.primary, fontSize: f(16), fontWeight: '700' },
    reason: { fontSize: f(15), color: COLORS.empty, backgroundColor: '#FCEBEA', padding: 12, borderRadius: 8 },
    message: { fontSize: f(15), color: COLORS.full, marginTop: 12, fontWeight: '600' },
    stats: { flexDirection: 'row', marginVertical: 8 },
    stat: { flex: 1, borderWidth: 2, borderRadius: 10, padding: 10, marginRight: 8, backgroundColor: COLORS.card, alignItems: 'center' },
    statN: { fontSize: f(26), fontWeight: '800' },
    statLabel: { fontSize: f(13), color: COLORS.muted },
    tabBar: { flexDirection: 'row', borderTopWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.card },
    tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center' },
    tabActive: { borderTopWidth: 3, borderColor: COLORS.primary },
    tabLabel: { fontSize: f(15), color: COLORS.muted, fontWeight: '600' },
    tabLabelActive: { color: COLORS.primary },
  });
}
