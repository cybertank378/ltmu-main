import { describe, expect, it } from "vitest";
import { ContentAuthorizationPolicy } from "@/modules/content/domain/policies/ContentAuthorizationPolicy";

describe("ContentAuthorizationPolicy", () => {
  it("should allow SUPER_ADMIN and EDITOR full CRUD and restore permissions", () => {
    // Arrange
    const policy = new ContentAuthorizationPolicy();
    const editor = { userId: "editor-1", role: "EDITOR" };

    // Act & Assert
    expect(policy.canCreate(editor)).toBe(true);
    expect(policy.canPublish(editor)).toBe(true);
    expect(policy.canUpdate(editor, "other-user")).toBe(true);
    expect(policy.canDelete(editor)).toBe(true);
    expect(policy.canRestore(editor)).toBe(true);
  });

  it("should restrict AUTHOR to updating only owned content without publish/delete/restore", () => {
    // Arrange
    const policy = new ContentAuthorizationPolicy();
    const author = { userId: "author-1", role: "AUTHOR" };

    // Act & Assert
    expect(policy.canCreate(author)).toBe(true);
    expect(policy.canPublish(author)).toBe(false);
    expect(policy.canUpdate(author, "author-1")).toBe(true);
    expect(policy.canUpdate(author, "author-2")).toBe(false);
    expect(policy.canDelete(author)).toBe(false);
    expect(policy.canRestore(author)).toBe(false);
  });
});
