import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { StatusBar } from "expo-status-bar";

type Item = { id: number; name: string; category: string; place: string; date: string; description: string; status: "Found" | "Lost"; emoji: string };
const initial: Item[] = [
  { id: 1, name: "Black wireless headphones", category: "Electronics", place: "Library, 2nd floor", date: "12 Dec 2026", description: "Black over-ear headphones left on a study desk.", status: "Found", emoji: "🎧" },
  { id: 2, name: "Blue water bottle", category: "Personal items", place: "Main cafeteria", date: "11 Dec 2026", description: "Reusable blue bottle with a silver lid.", status: "Found", emoji: "🧴" },
  { id: 3, name: "Student ID card", category: "Documents", place: "Computer Lab 3", date: "10 Dec 2026", description: "Student ID card found outside the lab.", status: "Found", emoji: "🪪" },
  { id: 4, name: "Grey notebook", category: "Stationery", place: "Lecture Hall B", date: "09 Dec 2026", description: "Grey spiral notebook with lecture notes.", status: "Found", emoji: "📓" }
];
const purple = "#51418F";
const pale = "#F6F3FF";

export default function App() {
  const [page, setPage] = useState("Home");
  const [items, setItems] = useState(initial);
  const [reports, setReports] = useState<Item[]>([]);
  const [kind, setKind] = useState<"Found" | "Lost">("Found");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Item>(initial[0]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ name: "", place: "", date: "", description: "", email: "", category: "Personal items" });

  const visible = useMemo(() => items.filter(x =>
    x.status === kind &&
    (category === "All" || x.category === category) &&
    (x.name + x.place + x.description).toLowerCase().includes(search.toLowerCase())
  ), [items, kind, category, search]);

  const update = (key: keyof typeof form, value: string) => setForm(old => ({ ...old, [key]: value }));
  const field = (label: string, key: keyof typeof form, hint: string, multi = false) => (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput style={[s.input, multi && s.multiline]} placeholder={hint} placeholderTextColor="#9992AD"
        value={form[key]} onChangeText={v => update(key, v)} multiline={multi} />
    </View>
  );
  const button = (label: string, action: () => void, secondary = false) => (
    <Pressable onPress={action} style={[s.button, secondary && s.secondary]}><Text style={[s.buttonText, secondary && s.secondaryText]}>{label}</Text></Pressable>
  );
  const card = (item: Item) => (
    <Pressable key={item.id} style={s.card} onPress={() => { setSelected(item); setPage("Details"); }}>
      <Text style={s.emoji}>{item.emoji}</Text>
      <View style={{ flex: 1 }}><Text style={s.itemTitle}>{item.name}</Text><Text style={s.meta}>⌖ {item.place}</Text><Text style={s.meta}>◷ {item.date}</Text></View>
      <Text style={item.status === "Found" ? s.found : s.lost}>{item.status}</Text>
    </Pressable>
  );
  const submit = () => {
    if (!form.name.trim() || !form.place.trim() || !form.date.trim() || !form.description.trim() || !form.email.trim()) {
      Alert.alert("Missing information", "Please complete all required fields."); return;
    }
    const item: Item = { id: Date.now(), name: form.name, category: form.category, place: form.place, date: form.date, description: form.description, status: "Lost", emoji: "📦" };
    setItems(old => [item, ...old]); setReports(old => [item, ...old]);
    setForm({ name: "", place: "", date: "", description: "", email: "", category: "Personal items" });
    setPage("Submitted");
  };

  const header = (title: string, sub: string) => <View style={s.header}><Text style={s.heading}>{title}</Text><Text style={s.sub}>{sub}</Text></View>;
  const nav = <View style={s.nav}>{["Home", "Browse", "Reports", "Profile"].map(x => <Text key={x} onPress={() => setPage(x)} style={[s.navText, page === x && s.navCurrent]}>{x}</Text>)}</View>;

  let content;
  if (page === "Home") content = <>
    {header("Good day! 👋", "Let's help reunite people with their things.")}
    <View style={s.hero}><Text style={s.eyebrow}>LOST SOMETHING? FOUND SOMETHING?</Text><Text style={s.heroTitle}>A little help goes a long way.</Text><Text style={s.heroCopy}>Report, find and return items around campus with LostLoop.</Text>{button("+ I lost something", () => setPage("Report"))}{button("Find an item", () => { setKind("Found"); setPage("Browse"); }, true)}</View>
    <Text style={s.section}>Recently found</Text>{items.filter(x => x.status === "Found").slice(0, 3).map(card)}
  </>;
  else if (page === "Browse") content = <>
    {header("Browse items", "Search for something you have lost.")}
    <TextInput style={s.input} placeholder="Search items or locations..." value={search} onChangeText={setSearch} />
    <View style={s.row}>{(["Found", "Lost"] as const).map(x => <Text key={x} onPress={() => setKind(x)} style={[s.pill, kind === x && s.pillOn]}>{x} items</Text>)}</View>
    <Text style={s.label}>CATEGORY</Text><View style={s.row}>{["All", "Electronics", "Personal items", "Documents", "Stationery"].map(x => <Text key={x} onPress={() => setCategory(x)} style={[s.chip, category === x && s.pillOn]}>{x}</Text>)}</View>
    <Text style={s.section}>{visible.length} items</Text>{visible.length ? visible.map(card) : <Text style={s.empty}>No matching items. Try another search.</Text>}
  </>;
  else if (page === "Reports") content = <>{header("My reports", "Your submitted lost-item reports.")}{button("+ Create a report", () => setPage("Report"))}{reports.length ? reports.map(card) : <Text style={s.empty}>No reports yet. Your submissions will appear here.</Text>}</>;
  else if (page === "Profile") content = <>{header("Profile", "Your LostLoop demo account.")}<View style={s.profile}><Text style={s.emoji}>👤</Text><Text style={s.itemTitle}>LostLoop Student</Text><Text style={s.meta}>student@campus.edu</Text><Text style={s.meta}>Demo profile — authentication is not connected.</Text></View></>;
  else if (page === "Report") content = <>
    {header("Report a lost item", "Complete the details so others can help.")}{field("ITEM NAME *", "name", "e.g. Black wallet")}
    <Text style={s.label}>CATEGORY</Text><View style={s.row}>{["Personal items", "Electronics", "Documents", "Stationery"].map(x => <Text key={x} onPress={() => update("category", x)} style={[s.chip, form.category === x && s.pillOn]}>{x}</Text>)}</View>
    {field("LAST SEEN LOCATION *", "place", "Where did you last see it?")}{field("DATE LOST *", "date", "e.g. 12 Dec 2026")}{field("DESCRIPTION *", "description", "Colour, brand or identifying details...", true)}{field("CONTACT EMAIL *", "email", "you@example.com")}
    {button("Submit report →", submit)}<Text style={s.note}>Do not include passwords or sensitive identification information.</Text>
  </>;
  else if (page === "Details") content = <>{header("Item details", "Review the listing.")}<View style={s.profile}><Text style={{ fontSize: 58 }}>{selected.emoji}</Text><Text style={s.heading}>{selected.name}</Text><Text style={s.meta}>{selected.category} · {selected.status}</Text></View><Text style={s.section}>Location</Text><Text style={s.body}>{selected.place}</Text><Text style={s.section}>Date</Text><Text style={s.body}>{selected.date}</Text><Text style={s.section}>Description</Text><Text style={s.body}>{selected.description}</Text>{button("Contact the " + (selected.status === "Found" ? "finder" : "owner") + " →", () => setPage("Contact"))}</>;
  else if (page === "Contact") content = <>{header("Contact", "Send a message about this item.")}<Text style={s.itemTitle}>{selected.name}</Text><TextInput style={[s.input, s.multiline]} placeholder="Hi, I think this might be my item..." value={message} onChangeText={setMessage} multiline />{button("Send request →", () => { if (!message.trim()) Alert.alert("Write a message", "Please enter a message first."); else setPage("Request sent"); })}<Text style={s.note}>Demo only: no real message is sent.</Text></>;
  else if (page === "Submitted") content = <View style={s.success}><Text style={{ fontSize: 54 }}>🎉</Text><Text style={s.heading}>Report submitted!</Text><Text style={s.body}>Your report has been added to My Reports on this device.</Text>{button("View my reports", () => setPage("Reports"))}</View>;
  else content = <View style={s.success}><Text style={{ fontSize: 54 }}>💌</Text><Text style={s.heading}>Request ready!</Text><Text style={s.body}>Your message is recorded in this demo. Actual messaging is not connected.</Text>{button("Browse more items", () => setPage("Browse"))}</View>;

  return <View style={s.app}><StatusBar style="dark" /><ScrollView contentContainerStyle={s.content}>{content}</ScrollView>{["Home", "Browse", "Reports", "Profile"].includes(page) && nav}</View>;
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: pale, width: "100%", maxWidth: 760, alignSelf: "center" },
  content: { padding: 20, paddingBottom: 32 },
  header: { paddingTop: 22, paddingBottom: 18 },
  heading: { fontSize: 25, fontWeight: "800", color: "#292344" },
  sub: { fontSize: 12, color: "#817B98", marginTop: 5 },
  hero: { backgroundColor: "#40327E", borderRadius: 23, padding: 22, marginBottom: 24 },
  eyebrow: { color: "#D6D0FF", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  heroTitle: { color: "white", fontSize: 29, fontWeight: "800", marginTop: 13 },
  heroCopy: { color: "#E0DCFA", lineHeight: 20, marginVertical: 12 },
  button: { backgroundColor: purple, padding: 15, borderRadius: 13, alignItems: "center", marginTop: 10 },
  buttonText: { color: "white", fontWeight: "800" },
  secondary: { backgroundColor: "#EEEAFE" },
  secondaryText: { color: "#40327E" },
  section: { color: "#292344", fontSize: 17, fontWeight: "800", marginTop: 18, marginBottom: 12 },
  card: { backgroundColor: "white", borderRadius: 16, padding: 13, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10, borderWidth: 1, borderColor: "#E9E5F4" },
  emoji: { fontSize: 30, width: 48, textAlign: "center" },
  itemTitle: { color: "#292344", fontWeight: "800", fontSize: 14 },
  meta: { color: "#817B98", fontSize: 11, marginTop: 4 },
  found: { color: "#23856D", backgroundColor: "#E2F5EE", padding: 6, borderRadius: 8, fontSize: 10, overflow: "hidden" },
  lost: { color: "#C47B37", backgroundColor: "#FFF0E3", padding: 6, borderRadius: 8, fontSize: 10, overflow: "hidden" },
  nav: { flexDirection: "row", justifyContent: "space-around", padding: 16, backgroundColor: "white", borderTopWidth: 1, borderTopColor: "#E9E5F4" },
  navText: { color: "#9992AD", fontSize: 12, fontWeight: "700" },
  navCurrent: { color: purple },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: "#E9E5F4", borderRadius: 12, padding: 13, color: "#292344", marginVertical: 8 },
  multiline: { minHeight: 100, textAlignVertical: "top" },
  label: { color: "#817B98", fontSize: 10, fontWeight: "800", marginTop: 12, marginBottom: 5 },
  field: { marginBottom: 8 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginVertical: 8 },
  pill: { padding: 11, borderRadius: 11, backgroundColor: "#E9E5F4", color: "#817B98", overflow: "hidden", fontWeight: "700" },
  pillOn: { backgroundColor: "#40327E", color: "white" },
  chip: { padding: 8, borderRadius: 18, backgroundColor: "white", borderWidth: 1, borderColor: "#E9E5F4", color: "#817B98", overflow: "hidden", fontSize: 10 },
  empty: { textAlign: "center", color: "#817B98", padding: 28 },
  profile: { backgroundColor: "white", borderRadius: 18, padding: 25, alignItems: "center", marginTop: 10 },
  body: { color: "#514B65", fontSize: 13, lineHeight: 20 },
  note: { color: "#817B98", fontSize: 10, textAlign: "center", marginTop: 12 },
  success: { flex: 1, minHeight: 500, alignItems: "center", justifyContent: "center", gap: 14, padding: 20 }
});
