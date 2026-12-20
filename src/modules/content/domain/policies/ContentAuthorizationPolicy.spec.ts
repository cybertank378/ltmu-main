import { describe, expect, it } from "vitest";
import { ContentAuthorizationPolicy } from "@/modules/content/domain/policies/ContentAuthorizationPolicy";

describe("ContentAuthorizationPolicy", () => {
  it("should allow SUPER_ADMIN and EDITOR full CRUD and restore permissions", () => {
    // Arrange
    const policy = new ContentAuthorizationPolicy();
    const editor = { userId: "editor-1", role: "ADMIN_LTMNU" };

    // Act & Assert
    expect(policy.canCreate(editor)).toBe(true);
    expect(policy.canPublish(editor)).toBe(true);
    expect(policy.canUpdate(editor, "other-user")).toBe(true);
    expect(policy.canDelete(editor)).toBe(true);
    expect(policy.canRestore(editor)).toBe(true);
  });

  it("should deny non-official roles all write/publish/delete/restore permissions", () => {
    // Arrange
    const policy = new ContentAuthorizationPolicy();
    const guest = { userId: "guest-1", role: "PUBLIC" };

    // Act & Assert
    expect(policy.canCreate(guest)).toBe(false);
    expect(policy.canPublish(guest)).toBe(false);
    expect(policy.canUpdate(guest, "guest-1")).toBe(false);
    expect(policy.canDelete(guest)).toBe(false);
    expect(policy.canRestore(guest)).toBe(false);
  });
});
