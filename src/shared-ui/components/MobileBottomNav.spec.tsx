// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BarChart3, Home, Map as MapIcon, Settings, Users } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MobileBottomNav,
  type MobileBottomNavItem,
} from "@/shared-ui/components/MobileBottomNav";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const SIX_ITEMS: readonly MobileBottomNavItem[] = [
  {
    id: "home",
    label: "Dashboard Utama",
    shortLabel: "Beranda",
    icon: Home,
    active: true,
  },
  { id: "stats", label: "Statistik", shortLabel: "Statistik", icon: BarChart3 },
  { id: "map", label: "Peta Masjid", shortLabel: "Peta", icon: MapIcon },
  { id: "users", label: "Pengguna", shortLabel: "Pengguna", icon: Users },
  {
    id: "settings",
    label: "Pengaturan",
    shortLabel: "Setelan",
    icon: Settings,
  },
  {
    id: "extra",
    label: "Menu Tambahan",
    shortLabel: "Tambahan",
    icon: Settings,
  },
];

describe("MobileBottomNav", () => {
  it("merender mode icon-text, overflow menu More, dan menutup menu dengan Escape & pointerdown luar", () => {
    // Arrange
    const onSelect = vi.fn();
    render(
      <div>
        <button type="button">Area Luar</button>
        <MobileBottomNav
          items={SIX_ITEMS}
          onSelect={onSelect}
          displayMode="icon-text"
        />
      </div>,
    );

    // Act & Assert
    expect(screen.getByText("Beranda")).toBeTruthy();
    expect(screen.getByText("More")).toBeTruthy();
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Menu lainnya" }));
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Pengaturan" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Menu lainnya" }));
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.pointerDown(screen.getByRole("button", { name: "Area Luar" }));
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Menu lainnya" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Menu Tambahan" }));
    expect(onSelect).toHaveBeenCalledWith(SIX_ITEMS[5]);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
