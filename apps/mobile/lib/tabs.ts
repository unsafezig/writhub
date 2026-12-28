import type { AndroidSymbol, SFSymbol } from "expo-symbols";

// The one list of tabs both layouts map over, so Quick view and the phones cannot drift apart.
export const tabs: {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
}[] = [
  { name: "index", title: "Desk", sf: { default: "books.vertical", selected: "books.vertical.fill" }, md: "book" },
  { name: "discover", title: "Discover", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search" },
  { name: "requests", title: "Requests", sf: { default: "tray", selected: "tray.fill" }, md: "inbox" },
  { name: "inbox", title: "Notices", sf: { default: "bell", selected: "bell.fill" }, md: "notifications" },
  { name: "account", title: "Account", sf: { default: "person.circle", selected: "person.circle.fill" }, md: "account_circle" },
];
