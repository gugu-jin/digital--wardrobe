import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Screen = "home" | "closet" | "tryon" | "orders" | "locations" | "profile";

type WardrobeItem = {
  id: string;
  name: string;
  category: string;
  color: string;
  brand: string;
  wear: number;
  price: number;
  tone: "sand" | "dark" | "sage" | "brown" | "cream";
  glyph: string;
  location: string;
};

const COLORS = {
  ink: "#342A1F",
  muted: "#8C7A5C",
  paper: "#FFFDF5",
  cream: "#FFF8DD",
  butter: "#F5D67D",
  butterSoft: "#FFF0BD",
  line: "#E9D8A5",
  terracotta: "#B97445",
  sage: "#718667",
  greenSoft: "#E4EEDB",
};

const ITEMS: WardrobeItem[] = [
  { id: "1", name: "奶油白针织衫", category: "上衣", color: "奶油白", brand: "MORNING", wear: 12, price: 329, tone: "sand", glyph: "◒", location: "卧室 · 衣柜A · 左侧" },
  { id: "2", name: "深灰直筒西裤", category: "裤装", color: "深灰", brand: "NORTH 9", wear: 21, price: 459, tone: "dark", glyph: "▥", location: "卧室 · 衣柜A · 下层" },
  { id: "3", name: "焦糖色短款外套", category: "外套", color: "焦糖色", brand: "STUDIO 23", wear: 8, price: 699, tone: "brown", glyph: "◇", location: "卧室 · 衣柜A · 右侧" },
  { id: "4", name: "复古棕乐福鞋", category: "鞋子", color: "深棕", brand: "LENTO", wear: 17, price: 529, tone: "brown", glyph: "⌁", location: "玄关 · 鞋柜上层" },
  { id: "5", name: "森林绿半裙", category: "裙装", color: "森林绿", brand: "MOSS", wear: 5, price: 299, tone: "sage", glyph: "◡", location: "卧室 · 衣柜B · 中层" },
  { id: "6", name: "奶油色托特包", category: "包包", color: "奶油色", brand: "TOTE LAB", wear: 25, price: 389, tone: "cream", glyph: "▱", location: "玄关 · 包包挂架" },
];

const ORDERS = [
  { title: "法式亚麻混纺衬衫", shop: "白昼衣橱旗舰店", price: 268, meta: "雾蓝 · S · 2026.11.08", glyph: "◒" },
  { title: "柔软羊毛围巾", shop: "MOSS ACCESSORY", price: 159, meta: "燕麦色 · 均码 · 2026.10.19", glyph: "⌁" },
];

const NAV_ITEMS: { key: Screen; label: string; icon: string }[] = [
  { key: "home", label: "今日", icon: "⌂" },
  { key: "closet", label: "衣橱", icon: "▦" },
  { key: "tryon", label: "试穿", icon: "◌" },
  { key: "profile", label: "我的", icon: "○" },
];

function money(value: number) {
  return "¥" + value.toLocaleString("zh-CN");
}

function Button({
  children,
  onPress,
  secondary = false,
  full = false,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  secondary?: boolean;
  full?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.button, secondary && styles.buttonSecondary, full && styles.buttonFull]}>
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{children}</Text>
    </Pressable>
  );
}

function SectionTitle({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {action ? <Pressable onPress={onAction}><Text style={styles.textAction}>{action}  →</Text></Pressable> : null}
    </View>
  );
}

const ART_STYLE_KEYS = { sand: "artsand", dark: "artdark", sage: "artsage", brown: "artbrown", cream: "artcream" } as const;

function Art({ item, large = false }: { item?: WardrobeItem; large?: boolean }) {
  const tone = item?.tone || "sand";
  return (
    <View style={[styles.art, styles[ART_STYLE_KEYS[tone]], large && styles.artLarge]}>
      <Text style={[styles.artGlyph, large && styles.artGlyphLarge]}>{item?.glyph || "◌"}</Text>
    </View>
  );
}

function Home({ navigate }: { navigate: (screen: Screen) => void }) {
  const today = new Date();
  const weekday = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][today.getDay()];
  const total = ITEMS.reduce((sum, item) => sum + item.price, 0);
  const worn = ITEMS.reduce((sum, item) => sum + item.wear, 0);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.greeting}>
        <View>
          <Text style={styles.eyebrow}>{weekday} · {today.getMonth() + 1}.{today.getDate()}</Text>
          <Text style={styles.greetingTitle}>早上好，Yuki <Text style={styles.star}>✦</Text></Text>
          <Text style={styles.mutedText}>今天也穿得像你自己。</Text>
        </View>
        <Pressable onPress={() => navigate("profile")} style={styles.avatar}><Text style={styles.avatarText}>Y</Text></Pressable>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <Text style={styles.eyebrow}>TODAY'S LOOK</Text>
          <Text style={styles.heroTitle}>温柔通勤，留一点余地给自己。</Text>
          <Text style={styles.heroText}>奶油白针织衫、深灰直筒西裤和复古棕乐福鞋。轻盈、舒服，也很像你。</Text>
          <Button onPress={() => navigate("tryon")}>开始试穿  →</Button>
        </View>
        <View style={styles.heroFigure}>
          <View style={styles.figureHead} />
          <View style={styles.figureBody} />
          <View style={styles.figureLegLeft} />
          <View style={styles.figureLegRight} />
          <View style={styles.weatherBadge}><Text style={styles.weatherDegree}>22°</Text><Text style={styles.weatherText}>上海 · 晴</Text></View>
        </View>
      </View>

      <View style={styles.quickGrid}>
        <Pressable onPress={() => navigate("tryon")} style={styles.quickCard}><Text style={styles.quickIcon}>◌</Text><Text style={styles.quickTitle}>虚拟试穿</Text><Text style={styles.quickHint}>看看今天怎么搭</Text></Pressable>
        <Pressable onPress={() => navigate("closet")} style={styles.quickCard}><Text style={styles.quickIcon}>＋</Text><Text style={styles.quickTitle}>添加衣物</Text><Text style={styles.quickHint}>记录一件新单品</Text></Pressable>
        <Pressable onPress={() => navigate("orders")} style={styles.quickCard}><Text style={styles.quickIcon}>↗</Text><Text style={styles.quickTitle}>导入订单</Text><Text style={styles.quickHint}>找回购买记录</Text></Pressable>
      </View>

      <SectionTitle eyebrow="WARDROBE PULSE" title="衣橱状态" action="查看全部" onAction={() => navigate("closet")} />
      <View style={styles.statsRow}>
        <View style={styles.statCard}><Text style={styles.statValue}>{ITEMS.length}</Text><Text style={styles.statLabel}>件单品</Text><Text style={styles.statHint}>已整理至 5 个位置</Text></View>
        <View style={styles.statCard}><Text style={styles.statValue}>{money(total)}</Text><Text style={styles.statLabel}>衣橱总价值</Text><Text style={styles.statHint}>来自购买记录</Text></View>
        <View style={styles.statCard}><Text style={styles.statValue}>{worn}</Text><Text style={styles.statLabel}>累计穿着</Text><Text style={styles.statHint}>每一次都值得记录</Text></View>
      </View>

      <View style={styles.panel}>
        <SectionTitle eyebrow="RECENTLY ADDED" title="最近加入" action="查看" onAction={() => navigate("closet")} />
        {ITEMS.slice(0, 3).map((item) => (
          <Pressable key={item.id} style={styles.recentRow} onPress={() => navigate("closet")}>
            <Art item={item} />
            <View style={styles.recentInfo}><Text style={styles.recentName}>{item.name}</Text><Text style={styles.recentMeta}>{item.brand} · 穿过 {item.wear} 次</Text></View>
            <Text style={styles.rowArrow}>›</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.panel}>
        <SectionTitle eyebrow="REAL WORLD MAP" title="收纳分布" action="管理" onAction={() => navigate("locations")} />
        {["衣柜A · 左侧", "衣柜A · 下层", "玄关 · 鞋柜上层"].map((place, index) => (
          <View style={styles.locationRow} key={place}><View style={styles.locationDot} /><View style={styles.locationInfo}><Text style={styles.recentName}>{place}</Text><Text style={styles.recentMeta}>{index + 2} 件单品</Text></View><Text style={styles.locationCount}>{index + 2}</Text></View>
        ))}
      </View>
    </ScrollView>
  );
}

function Closet({ navigate }: { navigate: (screen: Screen) => void }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");
  const categories = ["全部", "上衣", "裤装", "外套", "裙装", "鞋子", "包包", "配饰"];
  const filtered = useMemo(() => ITEMS.filter((item) => (category === "全部" || item.category === category) && (item.name + item.brand + item.color + item.location).includes(query)), [category, query]);
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.eyebrow}>MY CLOSET</Text><Text style={styles.pageTitle}>我的衣橱</Text><Text style={styles.mutedText}>每一件衣服都有来处，也应该有清楚的位置。</Text></View>
      <TextInput value={query} onChangeText={setQuery} placeholder="搜索单品、品牌或颜色" placeholderTextColor={COLORS.muted} style={styles.searchInput} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>{categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipActive]}><Text style={[styles.chipText, category === item && styles.chipTextActive]}>{item}</Text></Pressable>)}</ScrollView>
      <View style={styles.closetHeader}><Text style={styles.sectionTitle}>{filtered.length} 件单品</Text><Button secondary onPress={() => navigate("tryon")}>去试穿</Button></View>
      <View style={styles.grid}>{filtered.map((item) => <Pressable key={item.id} style={styles.itemCard} onPress={() => navigate("tryon")}><View style={styles.itemVisual}><Art item={item} large /><Text style={styles.itemBadge}>{item.category}</Text></View><Text style={styles.itemName}>{item.name}</Text><Text style={styles.itemMeta}>{item.color} · {item.brand}</Text><Text style={styles.itemLocation} numberOfLines={1}>⌂ {item.location}</Text><View style={styles.itemFoot}><Text style={styles.itemWear}>穿过 {item.wear} 次</Text><Text style={styles.itemPrice}>{money(item.price)}</Text></View></Pressable>)}</View>
    </ScrollView>
  );
}

function TryOn() {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.eyebrow}>TRY-ON LAB</Text><Text style={styles.pageTitle}>试穿实验室</Text><Text style={styles.mutedText}>把自己放进衣服里，先确认感觉，再决定要不要购买。</Text></View>
      <View style={styles.tryStage}><View style={styles.stageTop}><Text style={styles.stageTitle}>我的模特</Text><Text style={styles.stagePill}>视觉参考</Text></View><View style={styles.tryFigure}><View style={styles.figureHead} /><View style={styles.figureBody} /><View style={styles.tryGarment} /><View style={styles.figureLegLeft} /><View style={styles.figureLegRight} /></View><Text style={styles.stageCaption}>上传全身照后，结果会更贴近你</Text></View>
      <Pressable style={styles.stepCard} accessibilityRole="button" onPress={() => Alert.alert("照片选择暂未接入", "当前版本先展示试穿流程，下一阶段会接入手机相册和相机。")}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>1</Text></View><View style={styles.stepCopy}><Text style={styles.stepTitle}>上传你的照片</Text><Text style={styles.stepHint}>建议使用正面全身照</Text></View><Text style={styles.stepAction}>上传</Text></Pressable>
      <Pressable style={styles.stepCard} accessibilityRole="button" onPress={() => Alert.alert("衣物选择暂未接入", "当前版本先展示试穿流程，下一阶段会接入衣橱选择和商品图片导入。")}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>2</Text></View><View style={styles.stepCopy}><Text style={styles.stepTitle}>选择一件衣服</Text><Text style={styles.stepHint}>从衣橱或商品截图中选择</Text></View><Text style={styles.stepAction}>选择</Text></Pressable>
      <Button full onPress={() => Alert.alert("AI 试穿暂未接入", "当前页面使用本地视觉预览。连接 GPU 服务后才能生成真实结果。")}>生成试穿结果  →</Button>
      <Text style={styles.disclaimer}>真实 AI 试穿需要配置模型服务。当前页面使用本地视觉预览。</Text>
    </ScrollView>
  );
}

function Orders({ navigate }: { navigate: (screen: Screen) => void }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.eyebrow}>PURCHASE LEDGER</Text><Text style={styles.pageTitle}>订单导入</Text><Text style={styles.mutedText}>把买过的衣服找回来，商品信息会自动补充到衣橱。</Text></View>
      <View style={styles.connector}><Text style={styles.eyebrow}>PLATFORM CONNECTOR</Text><Text style={styles.connectorTitle}>连接你的购物记录</Text><Text style={styles.connectorText}>授权后，订单会先进入待确认列表，再由你选择哪些商品加入衣橱。</Text><Button onPress={() => Alert.alert("淘宝授权暂未接入", "当前版本仅展示订单导入流程，不会读取你的真实订单。")}>连接淘宝账号</Button></View>
      <SectionTitle eyebrow="WAITING FOR REVIEW" title="待确认订单" action="导入模拟订单" onAction={() => Alert.alert("模拟订单", "原生端暂时使用示例订单。")} />
      {ORDERS.map((order) => <View style={styles.orderRow} key={order.title}><View style={styles.orderArt}><Text style={styles.orderGlyph}>{order.glyph}</Text></View><View style={styles.orderInfo}><Text style={styles.itemName}>{order.title}</Text><Text style={styles.itemMeta}>{order.shop}</Text><Text style={styles.itemMeta}>{order.meta}</Text></View><Text style={styles.itemPrice}>{money(order.price)}</Text></View>)}
      <Button secondary full onPress={() => navigate("closet")}>确认后查看衣橱</Button>
    </ScrollView>
  );
}

function Locations() {
  const locations = Array.from(new Set(ITEMS.map((item) => item.location))).map((location) => {
    const matchingItems = ITEMS.filter((item) => item.location === location);
    const categories = Array.from(new Set(matchingItems.map((item) => item.category))).join("、");
    return { title: location, category: categories, count: matchingItems.length };
  });
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.eyebrow}>REAL WORLD MAP</Text><Text style={styles.pageTitle}>收纳位置</Text><Text style={styles.mutedText}>知道每一件物品在哪里，衣服才会真正被穿起来。</Text></View>
      <View style={styles.locationHero}><Text style={styles.locationHeroNumber}>{locations.length}</Text><Text style={styles.locationHeroTitle}>个收纳位置</Text><Text style={styles.locationHeroText}>{locations.length ? "所有衣物都已经有自己的位置" : "先为衣物添加一个收纳位置"}</Text></View>
      {locations.map(({ title, category, count }) => <View style={styles.locationCard} key={title}><View style={styles.locationIcon}><Text>⌂</Text></View><View style={styles.locationInfo}><Text style={styles.itemName}>{title}</Text><Text style={styles.itemMeta}>{category} · {count} 件</Text></View><Text style={styles.rowArrow}>›</Text></View>)}
    </ScrollView>
  );
}

function Profile({ navigate }: { navigate: (screen: Screen) => void }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.eyebrow}>MY MODEL</Text><Text style={styles.pageTitle}>我的模特</Text><Text style={styles.mutedText}>照片和身体数据只用于生成更贴近自己的穿搭参考。</Text></View>
      <View style={styles.profileHero}><View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>Y</Text></View><Text style={styles.profileName}>Yuki</Text><Text style={styles.profileMeta}>上海 · 轻松通勤</Text><Button secondary onPress={() => navigate("tryon")}>查看试穿实验室</Button></View>
      <View style={styles.formCard}><Text style={styles.sectionTitle}>模特资料</Text><Text style={styles.formLabel}>身高</Text><Text style={styles.formValue}>168 cm</Text><Text style={styles.formLabel}>常用尺码</Text><Text style={styles.formValue}>S / 160-165</Text><Text style={styles.formLabel}>个人风格</Text><Text style={styles.formValue}>轻松通勤</Text></View>
      <View style={styles.privacyNote}><Text style={styles.privacyTitle}>你的数据属于你</Text><Text style={styles.privacyText}>照片和身体数据目前只保存在本地。云端版本会加入加密、导出和删除能力。</Text></View>
    </ScrollView>
  );
}

function BottomTabs({ screen, navigate }: { screen: Screen; navigate: (screen: Screen) => void }) {
  return <View style={styles.tabs}>{NAV_ITEMS.map((item) => <Pressable key={item.key} onPress={() => navigate(item.key)} style={[styles.tab, screen === item.key && styles.tabActive]}><Text style={[styles.tabIcon, screen === item.key && styles.tabIconActive]}>{item.icon}</Text><Text style={[styles.tabLabel, screen === item.key && styles.tabLabelActive]}>{item.label}</Text></Pressable>)}</View>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const navigate = (next: Screen) => setScreen(next);
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.cream} />
      <View style={styles.app}>
        {screen === "home" && <Home navigate={navigate} />}
        {screen === "closet" && <Closet navigate={navigate} />}
        {screen === "tryon" && <TryOn />}
        {screen === "orders" && <Orders navigate={navigate} />}
        {screen === "locations" && <Locations />}
        {screen === "profile" && <Profile navigate={navigate} />}
      </View>
      <BottomTabs screen={screen} navigate={navigate} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  app: { flex: 1, backgroundColor: COLORS.cream },
  scrollContent: { padding: 16, paddingBottom: 120 },
  greeting: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  greetingTitle: { color: COLORS.ink, fontSize: 27, fontWeight: "700", letterSpacing: -0.7, marginTop: 7 },
  star: { color: COLORS.terracotta },
  mutedText: { color: COLORS.muted, fontSize: 12, lineHeight: 19, marginTop: 5 },
  eyebrow: { color: "#A27836", fontSize: 9, fontWeight: "800", letterSpacing: 1.6 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.butterSoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: COLORS.terracotta, fontSize: 18, fontWeight: "700" },
  pageHeader: { marginBottom: 20 },
  pageTitle: { color: COLORS.ink, fontSize: 32, fontWeight: "700", letterSpacing: -1, marginTop: 7 },
  hero: { minHeight: 390, overflow: "hidden", borderRadius: 26, backgroundColor: "#F7D77E", flexDirection: "row", marginBottom: 12 },
  heroCopy: { width: "63%", padding: 22, zIndex: 2 },
  heroTitle: { color: COLORS.ink, fontSize: 28, lineHeight: 34, fontWeight: "700", letterSpacing: -1, marginTop: 12 },
  heroText: { color: "#765F3C", fontSize: 12, lineHeight: 19, marginVertical: 14 },
  heroFigure: { position: "absolute", right: 0, bottom: 0, width: "45%", height: "80%" },
  figureHead: { position: "absolute", top: 0, left: 42, width: 54, height: 54, borderRadius: 27, backgroundColor: "#D8A27D", borderWidth: 7, borderColor: "#49392F" },
  figureBody: { position: "absolute", top: 48, left: 22, width: 100, height: 150, borderRadius: 42, backgroundColor: "#E8C777" },
  figureLegLeft: { position: "absolute", top: 185, left: 35, width: 34, height: 110, borderRadius: 18, backgroundColor: "#5B4935", transform: [{ rotate: "4deg" }] },
  figureLegRight: { position: "absolute", top: 185, left: 73, width: 34, height: 110, borderRadius: 18, backgroundColor: "#5B4935", transform: [{ rotate: "-4deg" }] },
  weatherBadge: { position: "absolute", right: 12, bottom: 15, padding: 9, borderRadius: 13, backgroundColor: "rgba(255,253,244,.78)" },
  weatherDegree: { color: COLORS.ink, fontSize: 17, fontWeight: "700" },
  weatherText: { color: COLORS.muted, fontSize: 9, marginTop: 2 },
  button: { minHeight: 44, paddingHorizontal: 16, borderRadius: 14, backgroundColor: COLORS.ink, alignItems: "center", justifyContent: "center", alignSelf: "flex-start" },
  buttonFull: { alignSelf: "stretch", marginTop: 12 },
  buttonSecondary: { backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line },
  buttonText: { color: COLORS.paper, fontSize: 12, fontWeight: "700" },
  buttonTextSecondary: { color: COLORS.ink },
  quickGrid: { flexDirection: "row", gap: 8, marginBottom: 26 },
  quickCard: { flex: 1, minHeight: 122, padding: 11, backgroundColor: COLORS.paper, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line },
  quickIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.butterSoft, color: COLORS.terracotta, textAlign: "center", textAlignVertical: "center", fontSize: 19, marginBottom: 10 },
  quickTitle: { color: COLORS.ink, fontSize: 11, fontWeight: "700" },
  quickHint: { color: COLORS.muted, fontSize: 8, lineHeight: 13, marginTop: 5 },
  sectionTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 },
  sectionTitle: { color: COLORS.ink, fontSize: 20, fontWeight: "700", letterSpacing: -0.5, marginTop: 4 },
  textAction: { color: COLORS.terracotta, fontSize: 10, paddingBottom: 2 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  statCard: { flex: 1, padding: 12, backgroundColor: COLORS.paper, borderRadius: 15, borderWidth: 1, borderColor: COLORS.line },
  statValue: { color: COLORS.ink, fontSize: 20, fontWeight: "700" },
  statLabel: { color: "#645238", fontSize: 10, marginTop: 5 },
  statHint: { color: COLORS.muted, fontSize: 8, lineHeight: 12, marginTop: 7 },
  panel: { padding: 16, marginBottom: 10, backgroundColor: COLORS.paper, borderRadius: 19, borderWidth: 1, borderColor: COLORS.line },
  recentRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 7 },
  recentInfo: { flex: 1 },
  recentName: { color: COLORS.ink, fontSize: 11, fontWeight: "700" },
  recentMeta: { color: COLORS.muted, fontSize: 9, marginTop: 3 },
  rowArrow: { color: "#C2A773", fontSize: 22 },
  art: { width: 44, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.butterSoft },
  artLarge: { width: 116, height: 144, borderRadius: 25 },
  artGlyph: { color: COLORS.terracotta, fontSize: 25 },
  artGlyphLarge: { fontSize: 53 },
  artsand: { backgroundColor: "#FFF0C6" },
  artdark: { backgroundColor: "#E4E1D4" },
  artsage: { backgroundColor: "#E2ECDD" },
  artbrown: { backgroundColor: "#ECD8BE" },
  artcream: { backgroundColor: "#FFF4D0" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1E7C9" },
  locationDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#D6A545" },
  locationInfo: { flex: 1 },
  locationCount: { color: COLORS.terracotta, fontSize: 12, fontWeight: "700" },
  searchInput: { height: 45, paddingHorizontal: 14, marginBottom: 10, color: COLORS.ink, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 13 },
  chipRow: { gap: 7, paddingBottom: 18 },
  chip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 99, backgroundColor: "#FFF4D0" },
  chipActive: { backgroundColor: COLORS.ink },
  chipText: { color: COLORS.muted, fontSize: 10 },
  chipTextActive: { color: COLORS.paper, fontWeight: "700" },
  closetHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  itemCard: { width: "48.5%", paddingBottom: 12, backgroundColor: COLORS.paper, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line, overflow: "hidden" },
  itemVisual: { height: 170, alignItems: "center", justifyContent: "center", backgroundColor: "#FFF4D0", position: "relative" },
  itemBadge: { position: "absolute", top: 10, left: 10, paddingHorizontal: 7, paddingVertical: 4, color: COLORS.terracotta, backgroundColor: "rgba(255,253,244,.85)", borderRadius: 99, fontSize: 8 },
  itemName: { color: COLORS.ink, fontSize: 11, fontWeight: "700" },
  itemMeta: { color: COLORS.muted, fontSize: 9, marginTop: 4 },
  itemLocation: { color: COLORS.muted, fontSize: 8, marginTop: 5 },
  itemFoot: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 },
  itemWear: { color: COLORS.sage, fontSize: 9 },
  itemPrice: { color: COLORS.terracotta, fontSize: 11, fontWeight: "700" },
  tryStage: { minHeight: 390, padding: 16, marginBottom: 12, overflow: "hidden", borderRadius: 23, backgroundColor: "#F1DDA5" },
  stageTop: { flexDirection: "row", justifyContent: "space-between" },
  stageTitle: { color: COLORS.ink, fontSize: 13, fontWeight: "700" },
  stagePill: { color: COLORS.terracotta, backgroundColor: "#FFF2C5", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99, fontSize: 9 },
  tryFigure: { position: "relative", alignSelf: "center", width: 170, height: 285, marginTop: 22 },
  tryGarment: { position: "absolute", top: 56, left: 29, width: 111, height: 137, borderRadius: 39, backgroundColor: "#CFA766" },
  stageCaption: { color: COLORS.muted, textAlign: "center", fontSize: 10, marginTop: 10 },
  stepCard: { flexDirection: "row", alignItems: "center", gap: 11, padding: 14, marginBottom: 9, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 16 },
  stepNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.butterSoft, alignItems: "center", justifyContent: "center" },
  stepNumberText: { color: COLORS.terracotta, fontWeight: "700" },
  stepCopy: { flex: 1 },
  stepTitle: { color: COLORS.ink, fontSize: 12, fontWeight: "700" },
  stepHint: { color: COLORS.muted, fontSize: 9, marginTop: 3 },
  stepAction: { color: COLORS.terracotta, fontSize: 10, fontWeight: "700" },
  disclaimer: { color: COLORS.muted, fontSize: 9, lineHeight: 14, textAlign: "center", marginTop: 14 },
  connector: { padding: 18, marginBottom: 22, borderRadius: 21, backgroundColor: COLORS.ink },
  connectorTitle: { color: COLORS.paper, fontSize: 22, fontWeight: "700", marginVertical: 10 },
  connectorText: { color: "#D8CDBB", fontSize: 11, lineHeight: 17, marginBottom: 16 },
  orderRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  orderArt: { width: 57, height: 66, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: COLORS.butterSoft },
  orderGlyph: { color: COLORS.terracotta, fontSize: 29 },
  orderInfo: { flex: 1 },
  locationHero: { padding: 20, marginBottom: 12, borderRadius: 21, backgroundColor: "#F4D27C" },
  locationHeroNumber: { color: COLORS.ink, fontSize: 39, fontWeight: "700" },
  locationHeroTitle: { color: COLORS.ink, fontSize: 15, fontWeight: "700", marginTop: 4 },
  locationHeroText: { color: "#765F3C", fontSize: 10, marginTop: 6 },
  locationCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 15, marginBottom: 9, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 17 },
  locationIcon: { width: 37, height: 37, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: COLORS.butterSoft },
  profileHero: { alignItems: "center", padding: 24, marginBottom: 12, borderRadius: 23, backgroundColor: "#F5E1A9" },
  profileAvatar: { width: 82, height: 82, borderRadius: 41, alignItems: "center", justifyContent: "center", backgroundColor: "#FFEFC0" },
  profileAvatarText: { color: COLORS.terracotta, fontSize: 31, fontWeight: "700" },
  profileName: { color: COLORS.ink, fontSize: 22, fontWeight: "700", marginTop: 12 },
  profileMeta: { color: COLORS.muted, fontSize: 11, marginTop: 4, marginBottom: 16 },
  formCard: { padding: 18, marginBottom: 10, backgroundColor: COLORS.paper, borderWidth: 1, borderColor: COLORS.line, borderRadius: 19 },
  formLabel: { color: COLORS.muted, fontSize: 10, marginTop: 16 },
  formValue: { color: COLORS.ink, fontSize: 13, fontWeight: "600", marginTop: 5 },
  privacyNote: { padding: 16, borderRadius: 17, backgroundColor: COLORS.greenSoft },
  privacyTitle: { color: COLORS.sage, fontSize: 12, fontWeight: "700" },
  privacyText: { color: "#6D7D69", fontSize: 10, lineHeight: 16, marginTop: 5 },
  tabs: { flexDirection: "row", height: 80, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 8, backgroundColor: "rgba(255,253,245,.97)", borderTopWidth: 1, borderTopColor: COLORS.line },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 14 },
  tabActive: { backgroundColor: COLORS.butterSoft },
  tabIcon: { color: "#AE9B7A", fontSize: 19 },
  tabIconActive: { color: COLORS.terracotta },
  tabLabel: { color: "#AE9B7A", fontSize: 9, marginTop: 3 },
  tabLabelActive: { color: COLORS.ink, fontWeight: "700" },
});
