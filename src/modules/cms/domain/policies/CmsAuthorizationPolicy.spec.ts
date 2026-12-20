import { describe, expect, it } from "vitest";
import {
  CmsAuthorizationPolicy,
  mapPortalRoleToCmsRole,
} from "@/modules/cms/domain/policies/CmsAuthorizationPolicy";

describe("CmsAuthorizationPolicy", () => {
  it("should allow SUPER_ADMIN to manage global site settings and rollback revisions", () => {
    // Arrange
    const policy = new CmsAuthorizationPolicy();
    const superAdmin = { userId: "usr-sa", cmsRole: "SUPER_ADMIN" as const };

    // Act
    const settingsRes = policy.authorize(superAdmin, "cms:settings:manage");
    const rollbackRes = policy.authorize(superAdmin, "cms:revision:rollback");

    // Assert
    expect(settingsRes.isSuccess).toBe(true);
    expect(rollbackRes.isSuccess).toBe(true);
  });

  it("should allow EDITOR to publish pages but deny editing global site settings", () => {
    // Arrange
    const policy = new CmsAuthorizationPolicy();
    const editor = { userId: "usr-ed", cmsRole: "ADMIN_LTMNU" as const };

    // Act
    const publishRes = policy.authorize(editor, "cms:page:publish");
    const settingsRes = policy.authorize(editor, "cms:settings:manage");

    // Assert
    expect(publishRes.isSuccess).toBe(true);
    expect(settingsRes.isFailure).toBe(true);
    expect(settingsRes.getError().code).toBe("FORBIDDEN");
    expect(settingsRes.getError().statusCode).toBe(403);
  });

  it("should allow ADMIN_LTMNU to write and publish pages but deny rollback", () => {
    // Arrange
    const policy = new CmsAuthorizationPolicy();
    const admin = { userId: "usr-au", cmsRole: "ADMIN_LTMNU" as const };

    // Act
    const writeRes = policy.authorize(admin, "cms:page:write");
    const publishRes = policy.authorize(admin, "cms:page:publish");
    const rollbackRes = policy.authorize(admin, "cms:revision:rollback");

    // Assert
    expect(writeRes.isSuccess).toBe(true);
    expect(publishRes.isSuccess).toBe(true);
    expect(rollbackRes.isFailure).toBe(true);
    expect(rollbackRes.getError().statusCode).toBe(403);
  });

  it("should map Portal LTMNU SSO roles to CMS RBAC roles cleanly", () => {
    // Arrange
    const roles = ["SuperAdmin", "AdminLtmnu", "AdminLtmnu", "Public"] as const;

    // Act
    const mapped = roles.map((role) => mapPortalRoleToCmsRole(role));

    // Assert
    expect(mapped).toEqual(["SUPER_ADMIN", "ADMIN_LTMNU", "ADMIN_LTMNU", null]);
  });
});
